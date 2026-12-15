begin;

create or replace function public.draft_server_time()
returns timestamptz
language sql
security invoker
set search_path = public
as $$
  select clock_timestamp();
$$;

create or replace function public.fill_draft_room_with_bots(
  p_room_id uuid
)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid;
  v_room public.draft_rooms%rowtype;
  v_member_count integer;
  v_added_count integer := 0;
  v_next_seat smallint;
  v_team_id text;
  v_team_name text;
  v_team_abbreviation text;
  v_bot_formation text;
  v_bot_name text;
begin
  v_user_id := auth.uid();

  if v_user_id is null then
    raise exception
      'Você precisa estar autenticado.';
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

  if
    v_room.created_by <> v_user_id
    and not public.is_draft_admin()
  then
    raise exception
      'Apenas o líder pode adicionar bots.';
  end if;

  if v_room.mode <> 'BOT' then
    raise exception
      'Esta sala não está no modo contra bots.';
  end if;

  if v_room.status <> 'WAITING' then
    raise exception
      'Os bots só podem ser adicionados durante a preparação.';
  end if;

  select count(*)::integer
  into v_member_count
  from public.draft_room_members as member
  where member.room_id = p_room_id;

  while
    v_member_count <
    v_room.max_participants
  loop
    select available_seat.seat_number
    into v_next_seat
    from generate_series(
      1,
      v_room.max_participants
    ) as available_seat(
      seat_number
    )
    where not exists (
      select 1
      from public.draft_room_members
        as occupied_member
      where occupied_member.room_id =
          p_room_id
        and occupied_member.seat_number =
          available_seat.seat_number
    )
    order by available_seat.seat_number
    limit 1;

    if v_next_seat is null then
      raise exception
        'Não foi possível encontrar um assento disponível.';
    end if;

    select
      team.id,
      team.name,
      team.abbreviation
    into
      v_team_id,
      v_team_name,
      v_team_abbreviation
    from public.teams as team
    where team.competition =
        'Campeonato Paraense'
      and team.season = 2027
      and team.active = true
      and not exists (
        select 1
        from public.draft_room_members
          as selected_member
        where selected_member.room_id =
            p_room_id
          and selected_member.selected_team_key =
            team.id
      )
    order by random()
    limit 1;

    if v_team_id is null then
      raise exception
        'Não existem clubes disponíveis para os bots.';
    end if;

    v_bot_formation :=
      case
        when v_next_seat = 1
          then '1-2-1'
        when v_next_seat = 2
          then '2-1-1'
        when v_next_seat = 3
          then '1-1-2'
        else '3-0-1'
      end;

    v_bot_name :=
      'Charqueons Bot ' ||
      v_next_seat::text;

    insert into public.draft_room_members (
      room_id,
      user_id,
      is_bot,
      bot_name,
      seat_number,
      remaining_budget,
      is_ready,
      preferred_formation,
      selected_team_key,
      selected_team_name,
      selected_team_abbreviation,
      selected_team_crest_url,
      play_style,
      mentality,
      tactical_compatibility
    )
    values (
      p_room_id,
      null,
      true,
      v_bot_name,
      v_next_seat,
      v_room.initial_budget,
      true,
      v_bot_formation,
      v_team_id,
      v_team_name,
      v_team_abbreviation,
      null,
      null,
      'BALANCED',
      null
    );

    v_member_count :=
      v_member_count + 1;

    v_added_count :=
      v_added_count + 1;
  end loop;

  return v_added_count;
end;
$$;

create or replace function public.extend_draft_auction_on_bid()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
declare
  v_now timestamptz;
begin
  v_now := clock_timestamp();

  if
    new.current_bid is distinct from
      old.current_bid
    and old.auction_status = 'ACTIVE'
    and old.auction_ends_at is not null
    and old.auction_ends_at > v_now
    and old.auction_ends_at - v_now <=
      interval '5 seconds'
  then
    new.auction_ends_at :=
      v_now + interval '5 seconds';
  end if;

  return new;
end;
$$;

drop trigger if exists
  extend_draft_auction_on_bid
on public.draft_room_players;

create trigger
  extend_draft_auction_on_bid
before update of current_bid
on public.draft_room_players
for each row
execute function
  public.extend_draft_auction_on_bid();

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

  if
    v_lot.auction_ends_at is null
    or v_lot.auction_ends_at <=
      clock_timestamp()
  then
    raise exception
      'O tempo deste lote terminou.';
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
        clock_timestamp() <=
        interval '5 seconds'
      then
        clock_timestamp() +
        interval '5 seconds'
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
  where id = p_room_player_id
  returning
    draft_room_players.auction_ends_at
  into
    v_new_auction_end;

  return query
  select
    p_room_player_id,
    p_amount,
    v_member.id,
    v_new_auction_end;
end;
$$;

revoke all
on function public.draft_server_time()
from public;

revoke all
on function public.fill_draft_room_with_bots(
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

grant execute
on function public.draft_server_time()
to authenticated;

grant execute
on function public.fill_draft_room_with_bots(
  uuid
)
to authenticated;

grant execute
on function public.place_draft_bid(
  uuid,
  uuid,
  integer
)
to authenticated;

commit;