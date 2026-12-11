begin;

create or replace function public.create_draft_room(
  p_name text,
  p_season integer,
  p_round integer,
  p_mode text default 'PVP',
  p_max_participants smallint default 4,
  p_initial_budget integer default 1000,
  p_bid_timer_seconds smallint default 20
)
returns table (
  room_id uuid,
  room_code text
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
  v_room_id uuid;
  v_room_code text;
begin
  v_user_id := auth.uid();

  if v_user_id is null then
    raise exception
      'Você precisa estar autenticado para criar uma sala.';
  end if;

  if char_length(trim(p_name)) < 3 then
    raise exception
      'Informe um nome com pelo menos três caracteres.';
  end if;

  if p_season < 2020 or p_season > 2100 then
    raise exception
      'A temporada informada é inválida.';
  end if;

  if p_round < 1 then
    raise exception
      'A rodada precisa ser maior que zero.';
  end if;

  if p_mode not in ('PVP', 'BOT') then
    raise exception
      'O modo da sala é inválido.';
  end if;

  if p_max_participants < 2
    or p_max_participants > 4
  then
    raise exception
      'A sala deve permitir entre dois e quatro participantes.';
  end if;

  if p_initial_budget < 1 then
    raise exception
      'O orçamento inicial precisa ser maior que zero.';
  end if;

  if p_bid_timer_seconds < 5
    or p_bid_timer_seconds > 120
  then
    raise exception
      'O tempo dos lances precisa ficar entre 5 e 120 segundos.';
  end if;

  insert into public.draft_rooms (
    name,
    created_by,
    season,
    round,
    mode,
    max_participants,
    initial_budget,
    bid_timer_seconds,
    status
  )
  values (
    trim(p_name),
    v_user_id,
    p_season,
    p_round,
    p_mode,
    p_max_participants,
    p_initial_budget,
    p_bid_timer_seconds,
    'WAITING'
  )
  returning
    id,
    code
  into
    v_room_id,
    v_room_code;

  insert into public.draft_room_members (
    room_id,
    user_id,
    is_bot,
    bot_name,
    seat_number,
    remaining_budget,
    is_ready
  )
  values (
    v_room_id,
    v_user_id,
    false,
    null,
    1,
    p_initial_budget,
    false
  );

  return query
  select
    v_room_id,
    v_room_code;
end;
$$;

create or replace function public.join_draft_room(
  p_code text
)
returns table (
  room_id uuid,
  member_id uuid,
  room_code text,
  seat_number smallint
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
  v_room_id uuid;
  v_room_code text;
  v_room_status text;
  v_room_mode text;
  v_max_participants smallint;
  v_initial_budget integer;
  v_member_count integer;
  v_member_id uuid;
  v_seat_number smallint;
begin
  v_user_id := auth.uid();

  if v_user_id is null then
    raise exception
      'Você precisa estar autenticado para entrar em uma sala.';
  end if;

  if char_length(trim(p_code)) <> 6 then
    raise exception
      'O código da sala precisa ter seis caracteres.';
  end if;

  select
    room.id,
    room.code,
    room.status,
    room.mode,
    room.max_participants,
    room.initial_budget
  into
    v_room_id,
    v_room_code,
    v_room_status,
    v_room_mode,
    v_max_participants,
    v_initial_budget
  from public.draft_rooms as room
  where room.code =
    upper(trim(p_code))
  for update;

  if not found then
    raise exception
      'Sala não encontrada.';
  end if;

  if v_room_status <> 'WAITING' then
    raise exception
      'Esta sala já foi iniciada ou encerrada.';
  end if;

  if v_room_mode <> 'PVP' then
    raise exception
      'Esta sala não aceita outros participantes.';
  end if;

  select
    member.id,
    member.seat_number
  into
    v_member_id,
    v_seat_number
  from public.draft_room_members
    as member
  where member.room_id =
      v_room_id
    and member.user_id =
      v_user_id;

  if found then
    return query
    select
      v_room_id,
      v_member_id,
      v_room_code,
      v_seat_number;

    return;
  end if;

  select count(*)
  into v_member_count
  from public.draft_room_members
  where draft_room_members.room_id =
    v_room_id;

  if v_member_count >=
    v_max_participants
  then
    raise exception
      'A sala já atingiu o número máximo de participantes.';
  end if;

  select
    available_seat::smallint
  into
    v_seat_number
  from generate_series(
    1,
    v_max_participants
  ) as available_seat
  where not exists (
    select 1
    from public.draft_room_members
      as occupied_member
    where occupied_member.room_id =
        v_room_id
      and occupied_member.seat_number =
        available_seat
  )
  order by available_seat
  limit 1;

  if v_seat_number is null then
    raise exception
      'Não foi possível encontrar uma vaga nesta sala.';
  end if;

  insert into public.draft_room_members (
    room_id,
    user_id,
    is_bot,
    bot_name,
    seat_number,
    remaining_budget,
    is_ready
  )
  values (
    v_room_id,
    v_user_id,
    false,
    null,
    v_seat_number,
    v_initial_budget,
    false
  )
  returning id
  into v_member_id;

  return query
  select
    v_room_id,
    v_member_id,
    v_room_code,
    v_seat_number;
end;
$$;

revoke all
on function public.create_draft_room(
  text,
  integer,
  integer,
  text,
  smallint,
  integer,
  smallint
)
from public;

revoke all
on function public.join_draft_room(
  text
)
from public;

grant execute
on function public.create_draft_room(
  text,
  integer,
  integer,
  text,
  smallint,
  integer,
  smallint
)
to authenticated;

grant execute
on function public.join_draft_room(
  text
)
to authenticated;

commit;