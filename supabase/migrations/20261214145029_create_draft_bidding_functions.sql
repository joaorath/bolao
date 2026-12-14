begin;

create or replace function public.place_draft_bid(
  p_room_id uuid,
  p_room_player_id uuid,
  p_amount integer
)
returns table (
  room_player_id uuid,
  current_bid integer,
  current_bidder_member_id uuid,
  auction_ends_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
  v_room public.draft_rooms%rowtype;
  v_member public.draft_room_members%rowtype;
  v_lot public.draft_room_players%rowtype;

  v_required_amount integer;
  v_owned_players integer;
  v_new_auction_end timestamptz;
begin
  v_user_id := auth.uid();

  if v_user_id is null then
    raise exception
      'Você precisa estar autenticado.';
  end if;

  select room.*
  into v_room
  from public.draft_rooms
    as room
  where room.id = p_room_id;

  if not found then
    raise exception
      'Sala não encontrada.';
  end if;

  if v_room.status <> 'AUCTION' then
    raise exception
      'O leilão desta sala não está ativo.';
  end if;

  select member.*
  into v_member
  from public.draft_room_members
    as member
  where member.room_id = p_room_id
    and member.user_id = v_user_id
    and member.is_bot = false
  for update;

  if not found then
    raise exception
      'Você não participa desta sala.';
  end if;

  select lot.*
  into v_lot
  from public.draft_room_players
    as lot
  where lot.id = p_room_player_id
    and lot.room_id = p_room_id
  for update;

  if not found then
    raise exception
      'Lote não encontrado.';
  end if;

  if v_lot.auction_status <> 'ACTIVE' then
    raise exception
      'Este lote não está mais recebendo lances.';
  end if;

  if
    v_lot.auction_ends_at is null
    or v_lot.auction_ends_at <= now()
  then
    raise exception
      'O tempo deste lote terminou.';
  end if;

  if
    v_lot.current_bidder_member_id =
    v_member.id
  then
    raise exception
      'Você já possui o maior lance.';
  end if;

  select count(*)::integer
  into v_owned_players
  from public.draft_room_players
    as owned_lot
  where owned_lot.room_id = p_room_id
    and owned_lot.winner_member_id =
      v_member.id
    and owned_lot.auction_status =
      'SOLD';

  if
    v_owned_players >=
    v_room.players_per_team
  then
    raise exception
      'Seu time já possui cinco jogadores.';
  end if;

  v_required_amount :=
    case
      when v_lot.current_bid is null
        then v_lot.minimum_bid
      else v_lot.current_bid + 1
    end;

  if p_amount < v_required_amount then
    raise exception
      'O lance mínimo atual é %.',
      v_required_amount;
  end if;

  if p_amount > v_member.remaining_budget then
    raise exception
      'Seu orçamento não é suficiente para este lance.';
  end if;

  v_new_auction_end :=
    case
      when
        v_lot.auction_ends_at -
        now() <= interval '3 seconds'
      then
        now() + interval '3 seconds'
      else
        v_lot.auction_ends_at
    end;

  insert into public.draft_bids (
    room_id,
    room_player_id,
    member_id,
    amount
  )
  values (
    p_room_id,
    p_room_player_id,
    v_member.id,
    p_amount
  );

  update public.draft_room_players
  set
    current_bid = p_amount,
    current_bidder_member_id =
      v_member.id,
    auction_ends_at =
      v_new_auction_end
  where id = p_room_player_id;

  return query
  select
    p_room_player_id,
    p_amount,
    v_member.id,
    v_new_auction_end;
end;
$$;

create or replace function public.process_draft_auction_tick(
  p_room_id uuid
)
returns table (
  room_status text,
  active_lot_id uuid,
  active_lot_status text,
  active_current_bid integer,
  active_bidder_member_id uuid,
  active_auction_ends_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
  v_room public.draft_rooms%rowtype;
  v_lot public.draft_room_players%rowtype;
  v_next_lot public.draft_room_players%rowtype;
  v_winner public.draft_room_members%rowtype;
  v_bot public.draft_room_members%rowtype;

  v_player_overall integer;
  v_required_amount integer;
  v_bot_limit integer;
  v_bot_bid integer;
  v_owned_players integer;
  v_every_team_complete boolean;
begin
  v_user_id := auth.uid();

  if v_user_id is null then
    raise exception
      'Você precisa estar autenticado.';
  end if;

  if not (
    public.is_draft_room_member(
      p_room_id
    )
    or public.is_draft_room_owner(
      p_room_id
    )
    or public.is_draft_admin()
  ) then
    raise exception
      'Você não participa desta sala.';
  end if;

  select room.*
  into v_room
  from public.draft_rooms
    as room
  where room.id = p_room_id
  for update;

  if not found then
    raise exception
      'Sala não encontrada.';
  end if;

  if v_room.status <> 'AUCTION' then
    return query
    select
      v_room.status,
      null::uuid,
      null::text,
      null::integer,
      null::uuid,
      null::timestamptz;

    return;
  end if;

  select lot.*
  into v_lot
  from public.draft_room_players
    as lot
  where lot.room_id = p_room_id
    and lot.auction_status = 'ACTIVE'
  order by lot.selection_order
  limit 1
  for update;

  if not found then
    update public.draft_rooms
    set status = 'LINEUP'
    where id = p_room_id;

    return query
    select
      'LINEUP'::text,
      null::uuid,
      null::text,
      null::integer,
      null::uuid,
      null::timestamptz;

    return;
  end if;

  /*
   * Os bots podem oferecer lances enquanto
   * o lote ainda estiver aberto.
   */
  if
    v_room.mode = 'BOT'
    and v_lot.auction_ends_at > now()
    and random() < 0.38
    and not exists (
      select 1
      from public.draft_bids
        as recent_bid
      where recent_bid.room_player_id =
          v_lot.id
        and recent_bid.created_at >
          now() - interval '2 seconds'
    )
  then
    v_required_amount :=
      case
        when v_lot.current_bid is null
          then v_lot.minimum_bid
        else v_lot.current_bid + 1
      end;

    select
      coalesce(
        player.overall,
        70
      )
    into v_player_overall
    from public.draft_players
      as player
    where player.id =
      v_lot.player_id;

    select bot.*
    into v_bot
    from public.draft_room_members
      as bot
    where bot.room_id = p_room_id
      and bot.is_bot = true
      and bot.id is distinct from
        v_lot.current_bidder_member_id
      and bot.remaining_budget >=
        v_required_amount
      and (
        select count(*)
        from public.draft_room_players
          as bot_player
        where bot_player.room_id =
            p_room_id
          and bot_player.winner_member_id =
            bot.id
          and bot_player.auction_status =
            'SOLD'
      ) < v_room.players_per_team
    order by random()
    limit 1
    for update;

    if found then
      v_bot_limit :=
        least(
          v_bot.remaining_budget,
          greatest(
            2,
            (
              (
                v_player_overall - 48
              ) / 2
            ) +
            floor(
              random() * 7
            )::integer
          )
        );

      if v_bot_limit >=
        v_required_amount
      then
        v_bot_bid :=
          least(
            v_bot_limit,
            v_required_amount +
              floor(
                random() * 3
              )::integer
          );

        insert into public.draft_bids (
          room_id,
          room_player_id,
          member_id,
          amount
        )
        values (
          p_room_id,
          v_lot.id,
          v_bot.id,
          v_bot_bid
        );

        update public.draft_room_players
        set
          current_bid =
            v_bot_bid,
          current_bidder_member_id =
            v_bot.id,
          auction_ends_at =
            case
              when auction_ends_at -
                now() <=
                interval '3 seconds'
              then
                now() +
                interval '3 seconds'
              else
                auction_ends_at
            end
        where id = v_lot.id
        returning *
        into v_lot;
      end if;
    end if;
  end if;

  if
    v_lot.auction_ends_at >
    now()
  then
    return query
    select
      'AUCTION'::text,
      v_lot.id,
      v_lot.auction_status,
      v_lot.current_bid,
      v_lot.current_bidder_member_id,
      v_lot.auction_ends_at;

    return;
  end if;

  /*
   * Finaliza o lote atual.
   */
  if
    v_lot.current_bidder_member_id
      is not null
    and v_lot.current_bid
      is not null
  then
    select member.*
    into v_winner
    from public.draft_room_members
      as member
    where member.id =
      v_lot.current_bidder_member_id
    for update;

    select count(*)::integer
    into v_owned_players
    from public.draft_room_players
      as owned_lot
    where owned_lot.room_id =
        p_room_id
      and owned_lot.winner_member_id =
        v_winner.id
      and owned_lot.auction_status =
        'SOLD';

    if
      v_winner.remaining_budget >=
        v_lot.current_bid
      and v_owned_players <
        v_room.players_per_team
    then
      update public.draft_room_members
      set remaining_budget =
        remaining_budget -
        v_lot.current_bid
      where id = v_winner.id;

      update public.draft_room_players
      set
        auction_status = 'SOLD',
        winner_member_id =
          v_winner.id,
        sold_at = now()
      where id = v_lot.id;
    else
      update public.draft_room_players
      set
        auction_status = 'UNSOLD',
        current_bidder_member_id =
          null,
        winner_member_id = null,
        sold_at = now()
      where id = v_lot.id;
    end if;
  else
    update public.draft_room_players
    set
      auction_status = 'UNSOLD',
      sold_at = now()
    where id = v_lot.id;
  end if;

  /*
   * Verifica se todos já possuem cinco atletas.
   */
  select bool_and(
    (
      select count(*)
      from public.draft_room_players
        as won_lot
      where won_lot.room_id =
          p_room_id
        and won_lot.winner_member_id =
          member.id
        and won_lot.auction_status =
          'SOLD'
    ) >= v_room.players_per_team
  )
  into v_every_team_complete
  from public.draft_room_members
    as member
  where member.room_id = p_room_id;

  if coalesce(
    v_every_team_complete,
    false
  ) then
    update public.draft_room_players
    set
      auction_status = 'UNSOLD',
      sold_at = now()
    where room_id = p_room_id
      and auction_status =
        'AVAILABLE';

    update public.draft_rooms
    set status = 'LINEUP'
    where id = p_room_id;

    return query
    select
      'LINEUP'::text,
      null::uuid,
      null::text,
      null::integer,
      null::uuid,
      null::timestamptz;

    return;
  end if;

  /*
   * Ativa o lote seguinte.
   */
  select next_lot.*
  into v_next_lot
  from public.draft_room_players
    as next_lot
  where next_lot.room_id =
      p_room_id
    and next_lot.auction_status =
      'AVAILABLE'
  order by next_lot.selection_order
  limit 1
  for update;

  if not found then
    update public.draft_rooms
    set status = 'LINEUP'
    where id = p_room_id;

    return query
    select
      'LINEUP'::text,
      null::uuid,
      null::text,
      null::integer,
      null::uuid,
      null::timestamptz;

    return;
  end if;

  update public.draft_room_players
  set
    auction_status = 'ACTIVE',
    auction_started_at = now(),
    auction_ends_at =
      now() +
      make_interval(
        secs =>
          v_room.bid_timer_seconds
      )
  where id = v_next_lot.id
  returning *
  into v_next_lot;

  return query
  select
    'AUCTION'::text,
    v_next_lot.id,
    v_next_lot.auction_status,
    v_next_lot.current_bid,
    v_next_lot.current_bidder_member_id,
    v_next_lot.auction_ends_at;
end;
$$;

revoke all
on function public.place_draft_bid(
  uuid,
  uuid,
  integer
)
from public;

revoke all
on function public.process_draft_auction_tick(
  uuid
)
from public;

grant execute
on function public.place_draft_bid(
  uuid,
  uuid,
  integer
)
to authenticated;

grant execute
on function public.process_draft_auction_tick(
  uuid
)
to authenticated;

commit;