begin;

create table if not exists public.draft_matches (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.draft_rooms(id) on delete cascade,
  round_number smallint not null,
  match_order smallint not null,
  stage text not null,
  home_member_id uuid references public.draft_room_members(id) on delete cascade,
  away_member_id uuid references public.draft_room_members(id) on delete cascade,
  status text not null default 'SCHEDULED',
  home_score smallint,
  away_score smallint,
  winner_member_id uuid references public.draft_room_members(id) on delete set null,
  simulation_seed bigint not null default floor(random() * 2147483647)::bigint,
  started_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint draft_matches_round_check check (round_number > 0),
  constraint draft_matches_order_check check (match_order > 0),
  constraint draft_matches_stage_check check (stage in ('LEAGUE', 'SEMIFINAL', 'FINAL')),
  constraint draft_matches_status_check check (status in ('SCHEDULED', 'LIVE', 'FINISHED', 'CANCELLED')),
  constraint draft_matches_members_check check (
    home_member_id is null
    or away_member_id is null
    or home_member_id <> away_member_id
  ),
  constraint draft_matches_score_check check (
    (home_score is null and away_score is null)
    or (home_score >= 0 and away_score >= 0)
  ),
  unique (room_id, round_number, match_order)
);

create index if not exists draft_matches_room_status_idx
  on public.draft_matches(room_id, status, round_number, match_order);

create index if not exists draft_matches_home_member_idx
  on public.draft_matches(home_member_id)
  where home_member_id is not null;

create index if not exists draft_matches_away_member_idx
  on public.draft_matches(away_member_id)
  where away_member_id is not null;

alter table public.draft_matches enable row level security;

drop policy if exists "draft members can view matches" on public.draft_matches;

create policy "draft members can view matches"
on public.draft_matches
for select
to authenticated
using (
  public.is_draft_room_member(room_id)
  or public.is_draft_room_owner(room_id)
  or public.is_draft_admin()
);

create or replace function public.calculate_draft_tactical_compatibility(
  p_formation text,
  p_play_style text,
  p_mentality text
)
returns smallint
language plpgsql
immutable
set search_path = public
as $$
declare
  v_score integer := 60;
begin
  if p_formation not in ('1-1-2', '1-2-1', '1-0-3', '2-0-2', '2-1-1', '3-0-1') then
    raise exception 'A formaÃ§Ã£o escolhida Ã© invÃ¡lida.';
  end if;

  if p_play_style not in ('POSSESSION', 'COUNTER_ATTACK', 'DIRECT_PLAY') then
    raise exception 'O estilo de jogo escolhido Ã© invÃ¡lido.';
  end if;

  if p_mentality not in ('ATTACKING', 'BALANCED', 'DEFENSIVE', 'TOTAL_PRESS') then
    raise exception 'A mentalidade escolhida Ã© invÃ¡lida.';
  end if;

  v_score := v_score + case p_play_style
    when 'POSSESSION' then case p_formation
      when '1-2-1' then 22
      when '2-1-1' then 17
      when '1-1-2' then 13
      when '2-0-2' then 9
      when '3-0-1' then 6
      else 4
    end
    when 'COUNTER_ATTACK' then case p_formation
      when '2-1-1' then 22
      when '3-0-1' then 19
      when '2-0-2' then 15
      when '1-1-2' then 11
      when '1-2-1' then 8
      else 6
    end
    when 'DIRECT_PLAY' then case p_formation
      when '1-0-3' then 22
      when '1-1-2' then 19
      when '2-0-2' then 15
      when '1-2-1' then 10
      when '2-1-1' then 8
      else 5
    end
    else 0
  end;

  v_score := v_score + case p_mentality
    when 'ATTACKING' then case
      when p_formation in ('1-0-3', '1-1-2') then 12
      when p_formation in ('1-2-1', '2-0-2') then 8
      else 3
    end
    when 'DEFENSIVE' then case
      when p_formation in ('3-0-1', '2-1-1') then 12
      when p_formation = '2-0-2' then 8
      else 3
    end
    when 'TOTAL_PRESS' then case
      when p_formation in ('1-2-1', '1-1-2') then 11
      when p_formation = '2-1-1' then 8
      else 4
    end
    when 'BALANCED' then 8
    else 0
  end;

  return least(99, greatest(1, v_score))::smallint;
end;
$$;

create or replace function public.draft_member_team_average(
  p_room_id uuid,
  p_member_id uuid
)
returns numeric
language sql
stable
security definer
set search_path = public
as $$
  select round(coalesce(avg(coalesce(player.overall, 70)), 0), 1)
  from public.draft_room_players as lot
  join public.draft_players as player on player.id = lot.player_id
  where lot.room_id = p_room_id
    and lot.winner_member_id = p_member_id
    and lot.auction_status = 'SOLD';
$$;

create or replace function public.prepare_draft_room_pre_match(
  p_room_id uuid
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_room public.draft_rooms%rowtype;
  v_member_count integer;
  v_seat_1 uuid;
  v_seat_2 uuid;
  v_seat_3 uuid;
  v_seat_4 uuid;
begin
select room.* into v_room
  from public.draft_rooms as room
  where room.id = p_room_id;

  if not found then
    raise exception 'Sala nÃ£o encontrada.';
  end if;

  if v_room.status <> 'LINEUP' then
    return;
  end if;

  select
    count(*)::integer,
    (max(member.id::text) filter (where member.seat_number = 1))::uuid,
    (max(member.id::text) filter (where member.seat_number = 2))::uuid,
    (max(member.id::text) filter (where member.seat_number = 3))::uuid,
    (max(member.id::text) filter (where member.seat_number = 4))::uuid
  into v_member_count, v_seat_1, v_seat_2, v_seat_3, v_seat_4
  from public.draft_room_members as member
  where member.room_id = p_room_id;

  if v_member_count < 2 then
    raise exception 'A sala precisa de pelo menos dois participantes.';
  end if;

  update public.draft_room_members
  set
    play_style = null,
    mentality = 'BALANCED',
    tactical_compatibility = null,
    is_ready = false,
    updated_at = now()
  where room_id = p_room_id
    and is_bot = false;

  update public.draft_room_members
  set
    play_style = case (seat_number % 3)
      when 1 then 'POSSESSION'
      when 2 then 'COUNTER_ATTACK'
      else 'DIRECT_PLAY'
    end,
    mentality = case (seat_number % 4)
      when 1 then 'BALANCED'
      when 2 then 'ATTACKING'
      when 3 then 'DEFENSIVE'
      else 'TOTAL_PRESS'
    end,
    tactical_compatibility = public.calculate_draft_tactical_compatibility(
      preferred_formation,
      case (seat_number % 3)
        when 1 then 'POSSESSION'
        when 2 then 'COUNTER_ATTACK'
        else 'DIRECT_PLAY'
      end,
      case (seat_number % 4)
        when 1 then 'BALANCED'
        when 2 then 'ATTACKING'
        when 3 then 'DEFENSIVE'
        else 'TOTAL_PRESS'
      end
    ),
    is_ready = true,
    updated_at = now()
  where room_id = p_room_id
    and is_bot = true;

  delete from public.draft_matches where room_id = p_room_id;

  if v_room.match_format = 'LEAGUE' then
    if v_member_count = 2 then
      insert into public.draft_matches
        (room_id, round_number, match_order, stage, home_member_id, away_member_id)
      values
        (p_room_id, 1, 1, 'LEAGUE', v_seat_1, v_seat_2),
        (p_room_id, 2, 1, 'LEAGUE', v_seat_2, v_seat_1);
    elsif v_member_count = 3 then
      insert into public.draft_matches
        (room_id, round_number, match_order, stage, home_member_id, away_member_id)
      values
        (p_room_id, 1, 1, 'LEAGUE', v_seat_1, v_seat_2),
        (p_room_id, 2, 1, 'LEAGUE', v_seat_3, v_seat_1),
        (p_room_id, 3, 1, 'LEAGUE', v_seat_2, v_seat_3);
    else
      insert into public.draft_matches
        (room_id, round_number, match_order, stage, home_member_id, away_member_id)
      values
        (p_room_id, 1, 1, 'LEAGUE', v_seat_1, v_seat_4),
        (p_room_id, 1, 2, 'LEAGUE', v_seat_2, v_seat_3),
        (p_room_id, 2, 1, 'LEAGUE', v_seat_1, v_seat_3),
        (p_room_id, 2, 2, 'LEAGUE', v_seat_4, v_seat_2),
        (p_room_id, 3, 1, 'LEAGUE', v_seat_1, v_seat_2),
        (p_room_id, 3, 2, 'LEAGUE', v_seat_3, v_seat_4);
    end if;
  else
    if v_member_count = 2 then
      insert into public.draft_matches
        (room_id, round_number, match_order, stage, home_member_id, away_member_id)
      values
        (p_room_id, 1, 1, 'FINAL', v_seat_1, v_seat_2);
    elsif v_member_count = 3 then
      insert into public.draft_matches
        (room_id, round_number, match_order, stage, home_member_id, away_member_id)
      values
        (p_room_id, 1, 1, 'SEMIFINAL', v_seat_2, v_seat_3),
        (p_room_id, 2, 1, 'FINAL', v_seat_1, null);
    else
      insert into public.draft_matches
        (room_id, round_number, match_order, stage, home_member_id, away_member_id)
      values
        (p_room_id, 1, 1, 'SEMIFINAL', v_seat_1, v_seat_4),
        (p_room_id, 1, 2, 'SEMIFINAL', v_seat_2, v_seat_3),
        (p_room_id, 2, 1, 'FINAL', null, null);
    end if;
  end if;
end;
$$;

create or replace function public.update_draft_pre_match_setup(
  p_room_id uuid,
  p_play_style text,
  p_mentality text
)
returns table (
  member_id uuid,
  play_style text,
  mentality text,
  tactical_compatibility smallint,
  team_average numeric
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_room public.draft_rooms%rowtype;
  v_member public.draft_room_members%rowtype;
  v_compatibility smallint;
begin
  if v_user_id is null then
    raise exception 'VocÃª precisa estar autenticado.';
  end if;

  select room.* into v_room
  from public.draft_rooms as room
  where room.id = p_room_id;

  if not found then
    raise exception 'Sala nÃ£o encontrada.';
  end if;

  if v_room.status <> 'LINEUP' then
    raise exception 'A sala nÃ£o estÃ¡ na etapa de preparaÃ§Ã£o.';
  end if;

  select member.* into v_member
  from public.draft_room_members as member
  where member.room_id = p_room_id
    and member.user_id = v_user_id
    and member.is_bot = false
  for update;

  if not found then
    raise exception 'VocÃª nÃ£o participa desta sala.';
  end if;

  v_compatibility := public.calculate_draft_tactical_compatibility(
    v_member.preferred_formation,
    p_play_style,
    p_mentality
  );

  update public.draft_room_members
  set
    play_style = p_play_style,
    mentality = p_mentality,
    tactical_compatibility = v_compatibility,
    is_ready = false,
    updated_at = now()
  where id = v_member.id;

  return query
  select
    v_member.id,
    p_play_style,
    p_mentality,
    v_compatibility,
    public.draft_member_team_average(p_room_id, v_member.id);
end;
$$;

create or replace function public.set_draft_pre_match_ready(
  p_room_id uuid,
  p_ready boolean
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_room public.draft_rooms%rowtype;
  v_member public.draft_room_members%rowtype;
  v_lineup_count integer;
  v_all_ready boolean;
begin
  if v_user_id is null then
    raise exception 'VocÃª precisa estar autenticado.';
  end if;

  select room.* into v_room
  from public.draft_rooms as room
  where room.id = p_room_id
  for update;

  if not found then
    raise exception 'Sala nÃ£o encontrada.';
  end if;

  if v_room.status <> 'LINEUP' then
    raise exception 'A sala nÃ£o estÃ¡ na etapa de preparaÃ§Ã£o.';
  end if;

  select member.* into v_member
  from public.draft_room_members as member
  where member.room_id = p_room_id
    and member.user_id = v_user_id
    and member.is_bot = false
  for update;

  if not found then
    raise exception 'VocÃª nÃ£o participa desta sala.';
  end if;

  if p_ready then
    if v_member.play_style is null or v_member.tactical_compatibility is null then
      raise exception 'Escolha seu estilo de jogo antes de ficar pronto.';
    end if;

    select count(*)::integer into v_lineup_count
    from public.draft_lineups as lineup
    where lineup.room_id = p_room_id
      and lineup.member_id = v_member.id;

    if v_lineup_count <> v_room.players_per_team then
      raise exception 'Seu time precisa ter exatamente % jogadores em campo.', v_room.players_per_team;
    end if;
  end if;

  update public.draft_room_members
  set is_ready = p_ready, updated_at = now()
  where id = v_member.id;

  select bool_and(member.is_ready) into v_all_ready
  from public.draft_room_members as member
  where member.room_id = p_room_id;

  if p_ready and coalesce(v_all_ready, false) then
    update public.draft_rooms
    set status = 'SCORING', updated_at = now()
    where id = p_room_id and status = 'LINEUP';
  end if;

  return p_ready;
end;
$$;

create or replace function public.on_draft_room_enter_pre_match()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status = 'LINEUP' and old.status is distinct from new.status then
    perform public.prepare_draft_room_pre_match(new.id);
  end if;
  return new;
end;
$$;

drop trigger if exists draft_room_enter_pre_match on public.draft_rooms;

create trigger draft_room_enter_pre_match
after update of status on public.draft_rooms
for each row
execute function public.on_draft_room_enter_pre_match();

do $$
declare
  v_room_id uuid;
begin
  for v_room_id in
    select room.id
    from public.draft_rooms as room
    where room.status = 'LINEUP'
  loop
    perform public.prepare_draft_room_pre_match(v_room_id);
  end loop;
end;
$$;

revoke all on function public.calculate_draft_tactical_compatibility(text, text, text) from public;
revoke all on function public.draft_member_team_average(uuid, uuid) from public;
revoke all on function public.prepare_draft_room_pre_match(uuid) from public;
revoke all on function public.update_draft_pre_match_setup(uuid, text, text) from public;
revoke all on function public.set_draft_pre_match_ready(uuid, boolean) from public;

grant execute on function public.update_draft_pre_match_setup(uuid, text, text) to authenticated;
grant execute on function public.set_draft_pre_match_ready(uuid, boolean) to authenticated;
grant select on table public.draft_matches to authenticated;

commit;