begin;

create extension if not exists pgcrypto
with schema extensions;

create table public.draft_players (
  id uuid primary key default gen_random_uuid(),
  external_id text,
  name text not null,
  club_name text not null,
  birth_date date,
  position text not null,
  overall smallint,
  photo_url text,
  source text not null default 'MANUAL',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint draft_players_name_check
    check (char_length(trim(name)) between 2 and 120),

  constraint draft_players_club_check
    check (char_length(trim(club_name)) between 2 and 120),

  constraint draft_players_position_check
    check (
      position in (
        'GOALKEEPER',
        'DEFENDER',
        'MIDFIELDER',
        'FORWARD'
      )
    ),

  constraint draft_players_overall_check
    check (
      overall is null or
      overall between 1 and 100
    )
);

create unique index draft_players_external_id_unique
on public.draft_players (external_id)
where external_id is not null;

create index draft_players_active_club_index
on public.draft_players (
  active,
  club_name,
  position
);

create table public.draft_rooms (
  id uuid primary key default gen_random_uuid(),

  code text not null default upper(
    substring(
      replace(
        gen_random_uuid()::text,
        '-',
        ''
      ),
      1,
      6
    )
  ),

  name text not null,
  created_by uuid not null
    references auth.users(id)
    on delete cascade,

  competition text not null
    default 'Campeonato Paraense',

  season integer not null,
  round integer not null,

  mode text not null default 'PVP',
  status text not null default 'WAITING',

  max_participants smallint not null
    default 4,

  player_pool_size smallint not null
    default 20,

  players_per_team smallint not null
    default 5,

  initial_budget integer not null
    default 1000,

  bid_timer_seconds smallint not null
    default 20,

  created_at timestamptz not null
    default now(),

  started_at timestamptz,
  finished_at timestamptz,
  updated_at timestamptz not null
    default now(),

  constraint draft_rooms_code_unique
    unique (code),

  constraint draft_rooms_code_check
    check (
      code ~ '^[A-Z0-9]{6}$'
    ),

  constraint draft_rooms_name_check
    check (
      char_length(trim(name))
      between 3 and 80
    ),

  constraint draft_rooms_season_check
    check (
      season between 2020 and 2100
    ),

  constraint draft_rooms_round_check
    check (
      round > 0
    ),

  constraint draft_rooms_mode_check
    check (
      mode in ('PVP', 'BOT')
    ),

  constraint draft_rooms_status_check
    check (
      status in (
        'WAITING',
        'DRAWING',
        'AUCTION',
        'LINEUP',
        'SCORING',
        'FINISHED',
        'CANCELLED'
      )
    ),

  constraint draft_rooms_participants_check
    check (
      max_participants between 2 and 4
    ),

  constraint draft_rooms_pool_size_check
    check (
      player_pool_size between 10 and 40
    ),

  constraint draft_rooms_team_size_check
    check (
      players_per_team between 1 and 10
    ),

  constraint draft_rooms_budget_check
    check (
      initial_budget > 0
    ),

  constraint draft_rooms_timer_check
    check (
      bid_timer_seconds between 5 and 120
    )
);

create index draft_rooms_created_by_index
on public.draft_rooms (
  created_by,
  created_at desc
);

create index draft_rooms_status_index
on public.draft_rooms (
  status,
  created_at desc
);

create table public.draft_room_members (
  id uuid primary key default gen_random_uuid(),

  room_id uuid not null
    references public.draft_rooms(id)
    on delete cascade,

  user_id uuid
    references auth.users(id)
    on delete cascade,

  is_bot boolean not null default false,
  bot_name text,

  seat_number smallint not null,
  remaining_budget integer not null,
  is_ready boolean not null default false,

  joined_at timestamptz not null
    default now(),

  updated_at timestamptz not null
    default now(),

  constraint draft_room_members_seat_unique
    unique (room_id, seat_number),

  constraint draft_room_members_id_room_unique
    unique (id, room_id),

  constraint draft_room_members_seat_check
    check (
      seat_number between 1 and 4
    ),

  constraint draft_room_members_budget_check
    check (
      remaining_budget >= 0
    ),

  constraint draft_room_members_identity_check
    check (
      (
        is_bot = false and
        user_id is not null and
        bot_name is null
      )
      or
      (
        is_bot = true and
        user_id is null and
        char_length(trim(bot_name)) between 2 and 40
      )
    )
);

create unique index draft_room_members_user_unique
on public.draft_room_members (
  room_id,
  user_id
)
where user_id is not null;

create index draft_room_members_room_index
on public.draft_room_members (
  room_id,
  seat_number
);

create table public.draft_room_players (
  id uuid primary key default gen_random_uuid(),

  room_id uuid not null
    references public.draft_rooms(id)
    on delete cascade,

  player_id uuid not null
    references public.draft_players(id)
    on delete restrict,

  selection_order smallint not null,

  auction_status text not null
    default 'AVAILABLE',

  minimum_bid integer not null
    default 1,

  current_bid integer,

  current_bidder_member_id uuid
    references public.draft_room_members(id)
    on delete set null,

  winner_member_id uuid
    references public.draft_room_members(id)
    on delete set null,

  nominated_by_member_id uuid
    references public.draft_room_members(id)
    on delete set null,

  auction_started_at timestamptz,
  auction_ends_at timestamptz,
  sold_at timestamptz,

  created_at timestamptz not null
    default now(),

  updated_at timestamptz not null
    default now(),

  constraint draft_room_players_player_unique
    unique (room_id, player_id),

  constraint draft_room_players_order_unique
    unique (room_id, selection_order),

  constraint draft_room_players_id_room_unique
    unique (id, room_id),

  constraint draft_room_players_order_check
    check (
      selection_order between 1 and 40
    ),

  constraint draft_room_players_status_check
    check (
      auction_status in (
        'AVAILABLE',
        'ACTIVE',
        'SOLD',
        'UNSOLD'
      )
    ),

  constraint draft_room_players_minimum_bid_check
    check (
      minimum_bid > 0
    ),

  constraint draft_room_players_current_bid_check
    check (
      current_bid is null or
      current_bid >= minimum_bid
    )
);

create index draft_room_players_room_status_index
on public.draft_room_players (
  room_id,
  auction_status,
  selection_order
);

create table public.draft_bids (
  id bigint generated always as identity
    primary key,

  room_id uuid not null
    references public.draft_rooms(id)
    on delete cascade,

  room_player_id uuid not null
    references public.draft_room_players(id)
    on delete cascade,

  member_id uuid not null
    references public.draft_room_members(id)
    on delete cascade,

  amount integer not null,

  created_at timestamptz not null
    default now(),

  constraint draft_bids_amount_check
    check (
      amount > 0
    )
);

create index draft_bids_room_player_index
on public.draft_bids (
  room_player_id,
  amount desc,
  created_at desc
);

create index draft_bids_member_index
on public.draft_bids (
  member_id,
  created_at desc
);

create table public.draft_lineups (
  id uuid primary key default gen_random_uuid(),

  room_id uuid not null
    references public.draft_rooms(id)
    on delete cascade,

  member_id uuid not null
    references public.draft_room_members(id)
    on delete cascade,

  player_id uuid not null
    references public.draft_players(id)
    on delete restrict,

  lineup_role text not null
    default 'STARTER',

  lineup_order smallint not null,

  created_at timestamptz not null
    default now(),

  updated_at timestamptz not null
    default now(),

  constraint draft_lineups_member_player_unique
    unique (
      room_id,
      member_id,
      player_id
    ),

  constraint draft_lineups_member_order_unique
    unique (
      room_id,
      member_id,
      lineup_order
    ),

  constraint draft_lineups_role_check
    check (
      lineup_role in (
        'STARTER',
        'BENCH'
      )
    ),

  constraint draft_lineups_order_check
    check (
      lineup_order between 1 and 20
    )
);

create index draft_lineups_room_member_index
on public.draft_lineups (
  room_id,
  member_id,
  lineup_role
);

create table public.draft_member_scores (
  id uuid primary key default gen_random_uuid(),

  room_id uuid not null
    references public.draft_rooms(id)
    on delete cascade,

  member_id uuid not null
    references public.draft_room_members(id)
    on delete cascade,

  total_points numeric(10, 2) not null
    default 0,

  placement smallint,
  is_winner boolean not null
    default false,

  counts_for_ranking boolean not null
    default false,

  calculated_at timestamptz,
  created_at timestamptz not null
    default now(),

  updated_at timestamptz not null
    default now(),

  constraint draft_member_scores_unique
    unique (room_id, member_id),

  constraint draft_member_scores_placement_check
    check (
      placement is null or
      placement between 1 and 4
    )
);

create index draft_member_scores_ranking_index
on public.draft_member_scores (
  counts_for_ranking,
  total_points desc,
  calculated_at
);

create or replace function public.set_draft_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_draft_players_updated_at
before update on public.draft_players
for each row
execute function public.set_draft_updated_at();

create trigger set_draft_rooms_updated_at
before update on public.draft_rooms
for each row
execute function public.set_draft_updated_at();

create trigger set_draft_room_members_updated_at
before update on public.draft_room_members
for each row
execute function public.set_draft_updated_at();

create trigger set_draft_room_players_updated_at
before update on public.draft_room_players
for each row
execute function public.set_draft_updated_at();

create trigger set_draft_lineups_updated_at
before update on public.draft_lineups
for each row
execute function public.set_draft_updated_at();

create trigger set_draft_member_scores_updated_at
before update on public.draft_member_scores
for each row
execute function public.set_draft_updated_at();

create or replace function public.is_draft_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and is_admin = true
  );
$$;

create or replace function public.is_draft_room_member(
  target_room_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.draft_room_members
    where room_id = target_room_id
      and user_id = auth.uid()
  );
$$;

create or replace function public.is_draft_room_owner(
  target_room_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.draft_rooms
    where id = target_room_id
      and created_by = auth.uid()
  );
$$;

create or replace function public.owns_draft_member(
  target_member_id uuid,
  target_room_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.draft_room_members
    where id = target_member_id
      and room_id = target_room_id
      and user_id = auth.uid()
  );
$$;

alter table public.draft_players
enable row level security;

alter table public.draft_rooms
enable row level security;

alter table public.draft_room_members
enable row level security;

alter table public.draft_room_players
enable row level security;

alter table public.draft_bids
enable row level security;

alter table public.draft_lineups
enable row level security;

alter table public.draft_member_scores
enable row level security;

create policy "Authenticated users can view draft players"
on public.draft_players
for select
to authenticated
using (true);

create policy "Administrators can manage draft players"
on public.draft_players
for all
to authenticated
using (public.is_draft_admin())
with check (public.is_draft_admin());

create policy "Participants can view their draft rooms"
on public.draft_rooms
for select
to authenticated
using (
  created_by = auth.uid()
  or public.is_draft_room_member(id)
  or public.is_draft_admin()
);

create policy "Users can create draft rooms"
on public.draft_rooms
for insert
to authenticated
with check (
  created_by = auth.uid()
  or public.is_draft_admin()
);

create policy "Owners can update draft rooms"
on public.draft_rooms
for update
to authenticated
using (
  created_by = auth.uid()
  or public.is_draft_admin()
)
with check (
  created_by = auth.uid()
  or public.is_draft_admin()
);

create policy "Owners can delete waiting draft rooms"
on public.draft_rooms
for delete
to authenticated
using (
  (
    created_by = auth.uid()
    and status = 'WAITING'
  )
  or public.is_draft_admin()
);

create policy "Participants can view draft room members"
on public.draft_room_members
for select
to authenticated
using (
  public.is_draft_room_member(room_id)
  or public.is_draft_room_owner(room_id)
  or public.is_draft_admin()
);

create policy "Users can join draft rooms"
on public.draft_room_members
for insert
to authenticated
with check (
  (
    user_id = auth.uid()
    and is_bot = false
  )
  or public.is_draft_room_owner(room_id)
  or public.is_draft_admin()
);

create policy "Participants can update their membership"
on public.draft_room_members
for update
to authenticated
using (
  user_id = auth.uid()
  or public.is_draft_room_owner(room_id)
  or public.is_draft_admin()
)
with check (
  user_id = auth.uid()
  or public.is_draft_room_owner(room_id)
  or public.is_draft_admin()
);

create policy "Participants can leave waiting rooms"
on public.draft_room_members
for delete
to authenticated
using (
  user_id = auth.uid()
  or public.is_draft_room_owner(room_id)
  or public.is_draft_admin()
);

create policy "Participants can view drawn players"
on public.draft_room_players
for select
to authenticated
using (
  public.is_draft_room_member(room_id)
  or public.is_draft_room_owner(room_id)
  or public.is_draft_admin()
);

create policy "Participants can view draft bids"
on public.draft_bids
for select
to authenticated
using (
  public.is_draft_room_member(room_id)
  or public.is_draft_room_owner(room_id)
  or public.is_draft_admin()
);

create policy "Participants can view room lineups"
on public.draft_lineups
for select
to authenticated
using (
  public.is_draft_room_member(room_id)
  or public.is_draft_room_owner(room_id)
  or public.is_draft_admin()
);

create policy "Participants can create their lineup"
on public.draft_lineups
for insert
to authenticated
with check (
  public.owns_draft_member(
    member_id,
    room_id
  )
  or public.is_draft_admin()
);

create policy "Participants can update their lineup"
on public.draft_lineups
for update
to authenticated
using (
  public.owns_draft_member(
    member_id,
    room_id
  )
  or public.is_draft_admin()
)
with check (
  public.owns_draft_member(
    member_id,
    room_id
  )
  or public.is_draft_admin()
);

create policy "Participants can remove lineup players"
on public.draft_lineups
for delete
to authenticated
using (
  public.owns_draft_member(
    member_id,
    room_id
  )
  or public.is_draft_admin()
);

create policy "Participants can view draft scores"
on public.draft_member_scores
for select
to authenticated
using (
  public.is_draft_room_member(room_id)
  or public.is_draft_room_owner(room_id)
  or public.is_draft_admin()
);

grant select on public.draft_players
to authenticated;

grant select, insert, update, delete
on public.draft_rooms
to authenticated;

grant select, insert, update, delete
on public.draft_room_members
to authenticated;

grant select
on public.draft_room_players
to authenticated;

grant select
on public.draft_bids
to authenticated;

grant select, insert, update, delete
on public.draft_lineups
to authenticated;

grant select
on public.draft_member_scores
to authenticated;

grant usage, select
on sequence public.draft_bids_id_seq
to authenticated;

grant execute
on function public.is_draft_admin()
to authenticated;

grant execute
on function public.is_draft_room_member(uuid)
to authenticated;

grant execute
on function public.is_draft_room_owner(uuid)
to authenticated;

grant execute
on function public.owns_draft_member(uuid, uuid)
to authenticated;

commit;