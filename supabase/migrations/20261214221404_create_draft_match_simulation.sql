begin;

/*
 * Estatísticas oficiais de cada partida.
 */
alter table public.draft_matches
  add column if not exists
    home_shots smallint,

  add column if not exists
    away_shots smallint,

  add column if not exists
    home_possession smallint,

  add column if not exists
    away_possession smallint,

  add column if not exists
    decided_by text;

alter table public.draft_matches
  drop constraint if exists
    draft_matches_statistics_check;

alter table public.draft_matches
  add constraint
    draft_matches_statistics_check
  check (
    (
      home_shots is null
      or home_shots >= 0
    )
    and (
      away_shots is null
      or away_shots >= 0
    )
    and (
      home_possession is null
      or home_possession
        between 0 and 100
    )
    and (
      away_possession is null
      or away_possession
        between 0 and 100
    )
    and (
      home_possession is null
      or away_possession is null
      or home_possession +
        away_possession = 100
    )
    and (
      decided_by is null
      or decided_by in (
        'REGULAR',
        'PENALTIES'
      )
    )
  );

/*
 * Linha do tempo e narração das partidas.
 */
create table if not exists
  public.draft_match_events (
    id uuid primary key
      default gen_random_uuid(),

    room_id uuid not null
      references public.draft_rooms(id)
      on delete cascade,

    match_id uuid not null
      references public.draft_matches(id)
      on delete cascade,

    event_order bigint
      generated always as identity,

    match_minute smallint not null,

    event_type text not null,

    member_id uuid
      references public.draft_room_members(id)
      on delete set null,

    player_id uuid
      references public.draft_players(id)
      on delete set null,

    description text not null,

    home_score smallint not null
      default 0,

    away_score smallint not null
      default 0,

    created_at timestamptz not null
      default now(),

    constraint
      draft_match_events_minute_check
    check (
      match_minute
        between 0 and 130
    ),

    constraint
      draft_match_events_type_check
    check (
      event_type in (
        'KICKOFF',
        'CHANCE',
        'SHOT',
        'SAVE',
        'GOAL',
        'YELLOW_CARD',
        'HALFTIME',
        'FULLTIME',
        'PENALTIES'
      )
    ),

    constraint
      draft_match_events_score_check
    check (
      home_score >= 0
      and away_score >= 0
    )
  );

create index if not exists
  draft_match_events_timeline_idx
on public.draft_match_events (
  match_id,
  match_minute,
  event_order
);

create index if not exists
  draft_match_events_room_idx
on public.draft_match_events (
  room_id,
  match_id
);

alter table
  public.draft_match_events
enable row level security;

drop policy if exists
  "draft members can view match events"
on public.draft_match_events;

create policy
  "draft members can view match events"
on public.draft_match_events
for select
to authenticated
using (
  public.is_draft_room_member(
    room_id
  )
  or public.is_draft_room_owner(
    room_id
  )
  or public.is_draft_admin()
);

grant select
on table public.draft_match_events
to authenticated;

/*
 * Calcula a força base do time.
 *
 * A média dos jogadores tem o maior peso.
 * A compatibilidade tática oferece um bônus
 * controlado, sem garantir uma vitória.
 */
create or replace function
  public.draft_member_match_strength(
    p_room_id uuid,
    p_member_id uuid
  )
returns numeric
language sql
stable
security definer
set search_path = public
as $$
  select round(
    least(
      99,
      greatest(
        1,

        coalesce(
          avg(
            coalesce(
              player.overall,
              70
            )
          ),
          70
        )
        +
        (
          coalesce(
            member.tactical_compatibility,
            60
          ) - 60
        ) * 0.18
      )
    ),
    2
  )
  from public.draft_room_members
    as member

  left join public.draft_lineups
    as lineup
    on lineup.room_id =
      member.room_id
    and lineup.member_id =
      member.id

  left join public.draft_players
    as player
    on player.id =
      lineup.player_id

  where member.room_id =
      p_room_id
    and member.id =
      p_member_id

  group by
    member.id,
    member.tactical_compatibility;
$$;

/*
 * Seleciona um jogador do time para
 * participar de um evento da narração.
 *
 * Atacantes e meio-campistas possuem maior
 * chance de serem escolhidos em eventos
 * ofensivos, mas defensores também podem
 * marcar gols.
 */
create or replace function
  public.draft_random_lineup_player(
    p_room_id uuid,
    p_member_id uuid,
    p_prefer_attack boolean
      default false
  )
returns uuid
language sql
volatile
security definer
set search_path = public
as $$
  select lineup.player_id

  from public.draft_lineups
    as lineup

  join public.draft_players
    as player
    on player.id =
      lineup.player_id

  where lineup.room_id =
      p_room_id
    and lineup.member_id =
      p_member_id

  order by
    case
      when
        p_prefer_attack
        and player.position =
          'FORWARD'
      then random() * 5

      when
        p_prefer_attack
        and player.position =
          'MIDFIELDER'
      then random() * 3

      when
        p_prefer_attack
        and player.position =
          'DEFENDER'
      then random() * 1.5

      when p_prefer_attack
      then random() * 0.4

      else random()
    end desc

  limit 1;
$$;

revoke all
on function
  public.draft_member_match_strength(
    uuid,
    uuid
  )
from public;

revoke all
on function
  public.draft_random_lineup_player(
    uuid,
    uuid,
    boolean
  )
from public;

commit;