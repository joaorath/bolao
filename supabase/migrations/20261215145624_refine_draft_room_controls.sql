begin;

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

  if
    v_member_count >=
    v_room.max_participants
  then
    return 0;
  end if;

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
      'Não existem clubes disponíveis para o bot.';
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

  return 1;
end;
$$;

create or replace function public.delete_draft_room(
  p_room_id uuid
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid;
  v_room public.draft_rooms%rowtype;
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
      'Somente o criador da sala pode excluí-la.';
  end if;

  delete from public.draft_rooms
  where id = p_room_id;

  return true;
end;
$$;

revoke all
on function public.fill_draft_room_with_bots(
  uuid
)
from public;

revoke all
on function public.delete_draft_room(
  uuid
)
from public;

grant execute
on function public.fill_draft_room_with_bots(
  uuid
)
to authenticated;

grant execute
on function public.delete_draft_room(
  uuid
)
to authenticated;

commit;