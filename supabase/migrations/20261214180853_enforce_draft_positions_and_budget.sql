begin;

create or replace function public.draft_member_open_position_slots(
  p_room_id uuid,
  p_member_id uuid,
  p_position text
)
returns integer
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_formation text;
  v_capacity integer;
  v_owned integer;
begin
  select member.preferred_formation
  into v_formation
  from public.draft_room_members as member
  where member.id = p_member_id
    and member.room_id = p_room_id;

  if v_formation is null then
    return 0;
  end if;

  select count(*)::integer
  into v_capacity
  from generate_series(1, 5) as slot(lineup_order)
  where public.draft_expected_position(
    v_formation,
    slot.lineup_order::smallint
  ) = p_position;

  select count(*)::integer
  into v_owned
  from public.draft_room_players as room_player
  join public.draft_players as player
    on player.id = room_player.player_id
  where room_player.room_id = p_room_id
    and room_player.winner_member_id = p_member_id
    and room_player.auction_status = 'SOLD'
    and player.position = p_position;

  return greatest(
    v_capacity - v_owned,
    0
  );
end;
$$;

create or replace function public.draft_member_max_bid(
  p_room_id uuid,
  p_member_id uuid
)
returns integer
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_budget integer;
  v_team_size integer;
  v_owned integer;
  v_reserved_coins integer;
begin
  select
    member.remaining_budget,
    room.players_per_team
  into
    v_budget,
    v_team_size
  from public.draft_room_members as member
  join public.draft_rooms as room
    on room.id = member.room_id
  where member.id = p_member_id
    and member.room_id = p_room_id;

  if v_budget is null then
    return 0;
  end if;

  select count(*)::integer
  into v_owned
  from public.draft_room_players as room_player
  where room_player.room_id = p_room_id
    and room_player.winner_member_id = p_member_id
    and room_player.auction_status = 'SOLD';

  if v_owned >= v_team_size then
    return 0;
  end if;

  /*
   * Depois da compra atual, cada outra
   * vaga precisa conservar ao menos uma moeda.
   */
  v_reserved_coins := greatest(
    v_team_size - v_owned - 1,
    0
  );

  return greatest(
    v_budget - v_reserved_coins,
    0
  );
end;
$$;

create or replace function public.auto_place_draft_bot_player(
  p_room_id uuid,
  p_member_id uuid,
  p_player_id uuid
)
returns smallint
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_formation text;
  v_position text;
  v_lineup_order smallint;
begin
  select member.preferred_formation
  into v_formation
  from public.draft_room_members as member
  where member.id = p_member_id
    and member.room_id = p_room_id
    and member.is_bot = true;

  select player.position
  into v_position
  from public.draft_players as player
  where player.id = p_player_id;

  if v_formation is null
    or v_position is null
  then
    return null;
  end if;

  select slot.lineup_order::smallint
  into v_lineup_order
  from generate_series(1, 5) as slot(lineup_order)
  where public.draft_expected_position(
    v_formation,
    slot.lineup_order::smallint
  ) = v_position
    and not exists (
      select 1
      from public.draft_lineups as lineup
      where lineup.room_id = p_room_id
        and lineup.member_id = p_member_id
        and lineup.lineup_order =
          slot.lineup_order
    )
  order by slot.lineup_order
  limit 1;

  if v_lineup_order is null then
    return null;
  end if;

  insert into public.draft_lineups (
    room_id,
    member_id,
    player_id,
    lineup_role,
    lineup_order
  )
  values (
    p_room_id,
    p_member_id,
    p_player_id,
    'STARTER',
    v_lineup_order
  )
  on conflict (
    room_id,
    member_id,
    player_id
  )
  do update set
    lineup_role = 'STARTER',
    lineup_order = excluded.lineup_order,
    updated_at = now();

  return v_lineup_order;
end;
$$;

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
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid;
  v_room public.draft_rooms%rowtype;
  v_member public.draft_room_members%rowtype;
  v_lot public.draft_room_players%rowtype;

  v_player_position text;
  v_required_amount integer;
  v_open_slots integer;
  v_max_bid integer;
  v_new_auction_end timestamptz;
begin
  v_user_id := auth.uid();

  if v_user_id is null then
    raise exception
      'Você precisa estar autenticado.';
  end if;

  select room.*
  into v_room
  from public.draft_rooms as room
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
  from public.draft_room_members as member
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
  from public.draft_room_players as lot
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

  if v_lot.auction_ends_at is null
    or v_lot.auction_ends_at <= now()
  then
    raise exception
      'O tempo deste lote terminou.';
  end if;

  if v_lot.current_bidder_member_id =
    v_member.id
  then
    raise exception
      'Você já possui o maior lance.';
  end if;

  select player.position
  into v_player_position
  from public.draft_players as player
  where player.id = v_lot.player_id;

  if v_player_position is null then
    raise exception
      'A posição deste jogador não foi informada.';
  end if;

  v_open_slots :=
    public.draft_member_open_position_slots(
      p_room_id,
      v_member.id,
      v_player_position
    );

  if v_open_slots <= 0 then
    raise exception
      'Você não possui vaga disponível para esta posição.';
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

  v_max_bid :=
    public.draft_member_max_bid(
      p_room_id,
      v_member.id
    );

  if p_amount > v_max_bid then
    raise exception
      'Seu lance máximo neste lote é %. As outras moedas estão reservadas para completar o time.',
      v_max_bid;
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
set search_path = public, pg_temp
as $$
declare
  v_room public.draft_rooms%rowtype;
  v_lot public.draft_room_players%rowtype;
  v_pending_lot
    public.draft_room_players%rowtype;
  v_next_lot
    public.draft_room_players%rowtype;

  v_winner
    public.draft_room_members%rowtype;
  v_bot
    public.draft_room_members%rowtype;

  v_has_active boolean;
  v_player_position text;
  v_player_overall integer;

  v_required_amount integer;
  v_bot_limit integer;
  v_bot_max_bid integer;
  v_bot_bid integer;

  v_every_team_complete boolean;
  v_bot_lineup_order smallint;
begin
  if auth.uid() is null then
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
  from public.draft_rooms as room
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

  /*
   * Procura o lote atualmente aberto.
   */
  select lot.*
  into v_lot
  from public.draft_room_players as lot
  where lot.room_id = p_room_id
    and lot.auction_status = 'ACTIVE'
  order by lot.selection_order
  limit 1
  for update;

  v_has_active := found;

  /*
   * Se não existir lote ativo, verifica se
   * existe uma compra aguardando posicionamento.
   */
  if not v_has_active then
    select lot.*
    into v_pending_lot
    from public.draft_room_players as lot
    where lot.room_id = p_room_id
      and lot.auction_status = 'SOLD'
      and lot.winner_member_id is not null
      and not exists (
        select 1
        from public.draft_lineups
          as lineup
        where lineup.room_id = p_room_id
          and lineup.member_id =
            lot.winner_member_id
          and lineup.player_id =
            lot.player_id
      )
    order by
      lot.sold_at,
      lot.selection_order
    limit 1
    for update;

    if found then
      select member.*
      into v_winner
      from public.draft_room_members
        as member
      where member.id =
        v_pending_lot.winner_member_id
      for update;

      /*
       * Bots são posicionados automaticamente.
       */
      if v_winner.is_bot then
        v_bot_lineup_order :=
          public.auto_place_draft_bot_player(
            p_room_id,
            v_winner.id,
            v_pending_lot.player_id
          );

        if v_bot_lineup_order is null then
          raise exception
            'O bot vencedor não possui uma vaga compatível.';
        end if;
      else
        /*
         * Para humanos, o frontend mostrará
         * imediatamente o campinho.
         */
        return query
        select
          'AUCTION'::text,
          v_pending_lot.id,
          'AWAITING_PLACEMENT'::text,
          v_pending_lot.current_bid,
          v_pending_lot.winner_member_id,
          null::timestamptz;

        return;
      end if;
    end if;
  end if;

  if v_has_active then
    select
      player.position,
      coalesce(
        player.overall,
        70
      )
    into
      v_player_position,
      v_player_overall
    from public.draft_players as player
    where player.id =
      v_lot.player_id;

    /*
     * Lance automático dos bots.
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

      select bot.*
      into v_bot
      from public.draft_room_members as bot
      where bot.room_id = p_room_id
        and bot.is_bot = true
        and bot.id is distinct from
          v_lot.current_bidder_member_id
        and public.draft_member_open_position_slots(
          p_room_id,
          bot.id,
          v_player_position
        ) > 0
        and public.draft_member_max_bid(
          p_room_id,
          bot.id
        ) >= v_required_amount
      order by random()
      limit 1
      for update;

      if found then
        v_bot_max_bid :=
          public.draft_member_max_bid(
            p_room_id,
            v_bot.id
          );

        v_bot_limit :=
          least(
            v_bot_max_bid,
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
                when
                  auction_ends_at -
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

    /*
     * O lote ainda está contando.
     */
    if v_lot.auction_ends_at > now() then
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
     * Finaliza o lote.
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

      if
        public.draft_member_open_position_slots(
          p_room_id,
          v_winner.id,
          v_player_position
        ) > 0
        and v_lot.current_bid <=
          public.draft_member_max_bid(
            p_room_id,
            v_winner.id
          )
      then
        update public.draft_room_members
        set
          remaining_budget =
            remaining_budget -
            v_lot.current_bid
        where id = v_winner.id;

        update public.draft_room_players
        set
          auction_status = 'SOLD',
          winner_member_id =
            v_winner.id,
          sold_at = now()
        where id = v_lot.id
        returning *
        into v_lot;

        /*
         * Bot: posicionamento automático.
         */
        if v_winner.is_bot then
          v_bot_lineup_order :=
            public.auto_place_draft_bot_player(
              p_room_id,
              v_winner.id,
              v_lot.player_id
            );

          if v_bot_lineup_order is null then
            raise exception
              'O bot vencedor não possui uma vaga compatível.';
          end if;
        else
          /*
           * Humano: pausa e aguarda a escolha
           * da vaga no campinho.
           */
          return query
          select
            'AUCTION'::text,
            v_lot.id,
            'AWAITING_PLACEMENT'::text,
            v_lot.current_bid,
            v_lot.winner_member_id,
            null::timestamptz;

          return;
        end if;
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
  end if;

  /*
   * Verifica se todos completaram os times.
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

    /*
     * LINEUP passa a representar a preparação
     * pré-partida, não uma montagem obrigatória.
     */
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
   * Ativa o lote seguinte somente depois
   * do posicionamento do lote anterior.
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
on function public.draft_member_open_position_slots(
  uuid,
  uuid,
  text
)
from public;

revoke all
on function public.draft_member_max_bid(
  uuid,
  uuid
)
from public;

revoke all
on function public.auto_place_draft_bot_player(
  uuid,
  uuid,
  uuid
)
from public;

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