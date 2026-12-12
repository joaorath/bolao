begin;

alter table public.draft_room_members
drop constraint
  draft_room_members_formation_check;

update public.draft_room_members
set preferred_formation =
  case preferred_formation
    when '1-3' then '1-0-3'
    when '3-1' then '3-0-1'
    else preferred_formation
  end
where preferred_formation in (
  '1-3',
  '3-1'
);

alter table public.draft_room_members
add constraint
  draft_room_members_formation_check
check (
  preferred_formation in (
    '1-1-2',
    '1-2-1',
    '1-0-3',
    '2-0-2',
    '2-1-1',
    '3-0-1'
  )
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
    '1-0-3',
    '2-0-2',
    '2-1-1',
    '3-0-1'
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
    '1-0-3',
    '2-0-2',
    '2-1-1',
    '3-0-1'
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

commit;