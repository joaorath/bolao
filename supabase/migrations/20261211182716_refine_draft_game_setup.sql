begin;

alter table public.draft_rooms
  alter column initial_budget
  set default 100;

alter table public.draft_rooms
  alter column player_pool_size
  set default 24;

alter table public.draft_rooms
  alter column players_per_team
  set default 5;

alter table public.draft_rooms
  add column match_format text
  not null
  default 'KNOCKOUT';

alter table public.draft_rooms
  add constraint draft_rooms_match_format_check
  check (
    match_format in (
      'LEAGUE',
      'KNOCKOUT'
    )
  );

alter table public.draft_room_members
  add column preferred_formation text
  not null
  default '1-2-1';

alter table public.draft_room_members
  add column selected_team_key text;

alter table public.draft_room_members
  add column selected_team_name text;

alter table public.draft_room_members
  add column selected_team_abbreviation text;

alter table public.draft_room_members
  add column selected_team_crest_url text;

alter table public.draft_room_members
  add column play_style text;

alter table public.draft_room_members
  add column mentality text
  not null
  default 'BALANCED';

alter table public.draft_room_members
  add column tactical_compatibility smallint;

alter table public.draft_room_members
  add constraint draft_room_members_formation_check
  check (
    preferred_formation in (
      '1-1-2',
      '1-2-1',
      '1-3',
      '2-0-2',
      '2-1-1',
      '3-1'
    )
  );

alter table public.draft_room_members
  add constraint draft_room_members_play_style_check
  check (
    play_style is null
    or play_style in (
      'PASSING',
      'COUNTER_ATTACK',
      'DIRECT',
      'HIGH_PRESS',
      'PATIENT_POSSESSION'
    )
  );

alter table public.draft_room_members
  add constraint draft_room_members_mentality_check
  check (
    mentality in (
      'ATTACKING',
      'BALANCED',
      'DEFENSIVE',
      'TOTAL_PRESS'
    )
  );

alter table public.draft_room_members
  add constraint draft_room_members_compatibility_check
  check (
    tactical_compatibility is null
    or tactical_compatibility
      between 0 and 100
  );

alter table public.draft_room_members
  add constraint draft_room_members_team_check
  check (
    (
      selected_team_key is null
      and selected_team_name is null
    )
    or
    (
      selected_team_key is not null
      and selected_team_name is not null
    )
  );

create unique index
  draft_room_members_team_unique
on public.draft_room_members (
  room_id,
  selected_team_key
)
where selected_team_key
  is not null;

update public.draft_rooms
set
  initial_budget = 100,
  player_pool_size = 24,
  players_per_team = 5
where status = 'WAITING'
  and not exists (
    select 1
    from public.draft_bids
    where draft_bids.room_id =
      draft_rooms.id
  );

update public.draft_room_members
set remaining_budget = 100
where room_id in (
  select draft_rooms.id
  from public.draft_rooms
  where draft_rooms.status =
      'WAITING'
    and not exists (
      select 1
      from public.draft_bids
      where draft_bids.room_id =
        draft_rooms.id
    )
);

drop function if exists
  public.create_draft_room(
    text,
    integer,
    integer,
    text,
    smallint,
    integer,
    smallint
  );

create or replace function public.create_draft_room(
  p_name text,
  p_mode text default 'PVP',
  p_max_participants smallint default 4,
  p_bid_timer_seconds smallint default 20,
  p_formation text default '1-2-1',
  p_match_format text default 'KNOCKOUT',
  p_player_pool_size smallint default 24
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

  if p_mode not in (
    'PVP',
    'BOT'
  ) then
    raise exception
      'O modo da sala é inválido.';
  end if;

  if p_max_participants < 2
    or p_max_participants > 4
  then
    raise exception
      'A sala deve permitir entre dois e quatro participantes.';
  end if;

  if p_bid_timer_seconds < 5
    or p_bid_timer_seconds > 120
  then
    raise exception
      'O tempo por lote precisa ficar entre 5 e 120 segundos.';
  end if;

  if p_formation not in (
    '1-1-2',
    '1-2-1',
    '1-3',
    '2-0-2',
    '2-1-1',
    '3-1'
  ) then
    raise exception
      'A formação escolhida é inválida.';
  end if;

  if p_match_format not in (
    'LEAGUE',
    'KNOCKOUT'
  ) then
    raise exception
      'O formato da disputa é inválido.';
  end if;

  if p_player_pool_size not in (
    20,
    24,
    28
  ) then
    raise exception
      'A quantidade de lotes deve ser 20, 24 ou 28.';
  end if;

  insert into public.draft_rooms (
    name,
    created_by,
    competition,
    season,
    round,
    mode,
    status,
    max_participants,
    player_pool_size,
    players_per_team,
    initial_budget,
    bid_timer_seconds,
    match_format
  )
  values (
    trim(p_name),
    v_user_id,
    'Campeonato Paraense',
    2027,
    1,
    p_mode,
    'WAITING',
    p_max_participants,
    p_player_pool_size,
    5,
    100,
    p_bid_timer_seconds,
    p_match_format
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
    is_ready,
    preferred_formation,
    mentality
  )
  values (
    v_room_id,
    v_user_id,
    false,
    null,
    1,
    100,
    false,
    p_formation,
    'BALANCED'
  );

  return query
  select
    v_room_id,
    v_room_code;
end;
$$;

create or replace function public.update_draft_member_setup(
  p_room_id uuid,
  p_formation text,
  p_team_key text,
  p_team_name text,
  p_team_abbreviation text default null,
  p_team_crest_url text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
  v_room_status text;
  v_member_id uuid;
begin
  v_user_id := auth.uid();

  if v_user_id is null then
    raise exception
      'Você precisa estar autenticado.';
  end if;

  if p_formation not in (
    '1-1-2',
    '1-2-1',
    '1-3',
    '2-0-2',
    '2-1-1',
    '3-1'
  ) then
    raise exception
      'A formação escolhida é inválida.';
  end if;

  if char_length(
    trim(p_team_key)
  ) < 1 then
    raise exception
      'Escolha um clube.';
  end if;

  if char_length(
    trim(p_team_name)
  ) < 2 then
    raise exception
      'O nome do clube é inválido.';
  end if;

  select room.status
  into v_room_status
  from public.draft_rooms
    as room
  where room.id = p_room_id
  for update;

  if not found then
    raise exception
      'Sala não encontrada.';
  end if;

  if v_room_status <> 'WAITING' then
    raise exception
      'A configuração da sala já foi encerrada.';
  end if;

  begin
    update public.draft_room_members
    set
      preferred_formation =
        p_formation,

      selected_team_key =
        lower(
          trim(p_team_key)
        ),

      selected_team_name =
        trim(p_team_name),

      selected_team_abbreviation =
        nullif(
          upper(
            trim(
              coalesce(
                p_team_abbreviation,
                ''
              )
            )
          ),
          ''
        ),

      selected_team_crest_url =
        nullif(
          trim(
            coalesce(
              p_team_crest_url,
              ''
            )
          ),
          ''
        ),

      is_ready = false

    where room_id = p_room_id
      and user_id = v_user_id

    returning id
    into v_member_id;

  exception
    when unique_violation then
      raise exception
        'Este clube já foi escolhido por outro participante.';
  end;

  if v_member_id is null then
    raise exception
      'Você não participa desta sala.';
  end if;

  return v_member_id;
end;
$$;

create or replace function public.set_draft_member_ready(
  p_room_id uuid,
  p_ready boolean
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
  v_room_status text;
  v_selected_team_key text;
begin
  v_user_id := auth.uid();

  if v_user_id is null then
    raise exception
      'Você precisa estar autenticado.';
  end if;

  select room.status
  into v_room_status
  from public.draft_rooms
    as room
  where room.id = p_room_id;

  if not found then
    raise exception
      'Sala não encontrada.';
  end if;

  if v_room_status <> 'WAITING' then
    raise exception
      'Esta sala não aceita mais alterações.';
  end if;

  select member.selected_team_key
  into v_selected_team_key
  from public.draft_room_members
    as member
  where member.room_id =
      p_room_id
    and member.user_id =
      v_user_id;

  if not found then
    raise exception
      'Você não participa desta sala.';
  end if;

  if p_ready
    and v_selected_team_key
      is null
  then
    raise exception
      'Escolha seu clube antes de ficar pronto.';
  end if;

  update public.draft_room_members
  set is_ready = p_ready
  where room_id = p_room_id
    and user_id = v_user_id;

  return p_ready;
end;
$$;

revoke insert, update, delete
on public.draft_rooms
from authenticated;

revoke insert, update, delete
on public.draft_room_members
from authenticated;

grant select
on public.draft_rooms
to authenticated;

grant select
on public.draft_room_members
to authenticated;

revoke all
on function public.create_draft_room(
  text,
  text,
  smallint,
  smallint,
  text,
  text,
  smallint
)
from public;

revoke all
on function public.update_draft_member_setup(
  uuid,
  text,
  text,
  text,
  text,
  text
)
from public;

revoke all
on function public.set_draft_member_ready(
  uuid,
  boolean
)
from public;

grant execute
on function public.create_draft_room(
  text,
  text,
  smallint,
  smallint,
  text,
  text,
  smallint
)
to authenticated;

grant execute
on function public.update_draft_member_setup(
  uuid,
  text,
  text,
  text,
  text,
  text
)
to authenticated;

grant execute
on function public.set_draft_member_ready(
  uuid,
  boolean
)
to authenticated;

commit;