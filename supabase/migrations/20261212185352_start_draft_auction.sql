begin;

create or replace function public.start_draft_auction(
  p_room_id uuid
)
returns table (
  room_id uuid,
  room_status text,
  selected_player_count integer,
  active_lot_id uuid
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
  v_room public.draft_rooms%rowtype;

  v_member_count integer;
  v_human_count integer;
  v_ready_count integer;
  v_available_player_count integer;
  v_selected_player_count integer;

  v_next_seat smallint;
  v_team_id text;
  v_team_name text;
  v_team_abbreviation text;
  v_bot_formation text;
  v_bot_name text;

  v_active_lot_id uuid;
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
      'Apenas o líder da sala pode iniciar o Draft.';
  end if;

  if v_room.status <> 'WAITING' then
    raise exception
      'Esta sala já foi iniciada ou encerrada.';
  end if;

  select
    count(*)::integer,

    count(*) filter (
      where member.is_bot = false
    )::integer,

    count(*) filter (
      where member.is_ready = true
    )::integer

  into
    v_member_count,
    v_human_count,
    v_ready_count

  from public.draft_room_members
    as member

  where member.room_id =
    p_room_id;

  if v_human_count < 1 then
    raise exception
      'A sala precisa ter pelo menos um participante.';
  end if;

  if exists (
    select 1
    from public.draft_room_members
      as member
    where member.room_id =
        p_room_id
      and member.is_bot = false
      and member.is_ready = false
  ) then
    raise exception
      'Todos os participantes precisam estar prontos.';
  end if;

  if exists (
    select 1
    from public.draft_room_members
      as member
    where member.room_id =
        p_room_id
      and member.is_bot = false
      and member.selected_team_key
        is null
  ) then
    raise exception
      'Todos os participantes precisam escolher um clube.';
  end if;

  if v_room.mode = 'PVP' then
    if v_human_count < 2 then
      raise exception
        'Uma sala PvP precisa ter pelo menos dois participantes.';
    end if;

    if v_member_count < 2 then
      raise exception
        'A sala precisa ter pelo menos dois participantes.';
    end if;

  elsif v_room.mode = 'BOT' then
    /*
     * Preenche os assentos restantes com bots.
     * Os nomes são temporários e poderão ser
     * substituídos pelos treinadores escolhidos.
     */
    while v_member_count <
      v_room.max_participants
    loop
      select
        available_seat.seat_number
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
      order by
        available_seat.seat_number
      limit 1;

      if v_next_seat is null then
        raise exception
          'Não foi possível encontrar um assento para o bot.';
      end if;

      select
        team.id,
        team.name,
        team.abbreviation
      into
        v_team_id,
        v_team_name,
        v_team_abbreviation
      from public.teams
        as team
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
          'Não existem clubes disponíveis para completar a sala.';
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
    end loop;

  else
    raise exception
      'O modo desta sala é inválido.';
  end if;

  if exists (
    select 1
    from public.draft_room_members
      as member
    where member.room_id =
        p_room_id
      and (
        member.is_ready = false
        or member.selected_team_key
          is null
      )
  ) then
    raise exception
      'Todos precisam escolher um clube e ficar prontos.';
  end if;

  select count(*)::integer
  into v_available_player_count
  from public.draft_players
    as player
  where player.active = true;

  if v_available_player_count <
    v_room.player_pool_size
  then
    raise exception
      'Existem apenas % jogadores ativos, mas a sala precisa de %.',
      v_available_player_count,
      v_room.player_pool_size;
  end if;

  /*
   * Permite tentar iniciar novamente caso uma
   * execução anterior tenha sido interrompida
   * ainda durante a preparação.
   */
  delete from public.draft_room_players
  where draft_room_players.room_id =
    p_room_id;

  with randomized_players as (
    select
      player.id,
      random() as random_order
    from public.draft_players
      as player
    where player.active = true
  ),

  selected_players as (
    select
      randomized_player.id,

      row_number() over (
        order by
          randomized_player.random_order
      )::smallint
        as selection_order

    from randomized_players
      as randomized_player

    order by
      randomized_player.random_order

    limit v_room.player_pool_size
  )

  insert into public.draft_room_players (
    room_id,
    player_id,
    selection_order,
    auction_status,
    minimum_bid,
    current_bid,
    current_bidder_member_id,
    winner_member_id,
    nominated_by_member_id,
    auction_started_at,
    auction_ends_at,
    sold_at
  )
  select
    p_room_id,
    selected_player.id,
    selected_player.selection_order,
    case
      when selected_player.selection_order = 1
        then 'ACTIVE'
      else 'AVAILABLE'
    end,
    1,
    null,
    null,
    null,
    null,
    case
      when selected_player.selection_order = 1
        then now()
      else null
    end,
    case
      when selected_player.selection_order = 1
        then now() +
          make_interval(
            secs =>
              v_room.bid_timer_seconds
          )
      else null
    end,
    null
  from selected_players
    as selected_player;

  get diagnostics
    v_selected_player_count =
      row_count;

  if v_selected_player_count <>
    v_room.player_pool_size
  then
    raise exception
      'Não foi possível sortear todos os jogadores da sala.';
  end if;

  select room_player.id
  into v_active_lot_id
  from public.draft_room_players
    as room_player
  where room_player.room_id =
      p_room_id
    and room_player.selection_order =
      1
  limit 1;

  update public.draft_rooms
  set
    status = 'AUCTION',
    started_at = now()
  where id = p_room_id;

  return query
  select
    p_room_id,
    'AUCTION'::text,
    v_selected_player_count,
    v_active_lot_id;
end;
$$;

revoke all
on function public.start_draft_auction(
  uuid
)
from public;

grant execute
on function public.start_draft_auction(
  uuid
)
to authenticated;

commit;