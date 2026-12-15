begin;

alter table public.draft_players
add column if not exists
  secondary_positions text[] not null
  default array[]::text[];

alter table public.draft_room_players
add column if not exists
  auction_round smallint not null
  default 1;

alter table public.draft_players
drop constraint if exists
  draft_players_secondary_positions_check;

alter table public.draft_players
add constraint
  draft_players_secondary_positions_check
check (
  secondary_positions <@
    array[
      'GOALKEEPER',
      'DEFENDER',
      'MIDFIELDER',
      'FORWARD'
    ]::text[]
  and not (
    position =
    any(secondary_positions)
  )
);

alter table public.draft_room_players
drop constraint if exists
  draft_room_players_auction_round_check;

alter table public.draft_room_players
add constraint
  draft_room_players_auction_round_check
check (
  auction_round > 0
);

create table if not exists
public.draft_room_passes (
  id uuid primary key
    default gen_random_uuid(),

  room_id uuid not null
    references public.draft_rooms(id)
    on delete cascade,

  room_player_id uuid not null
    references public.draft_room_players(id)
    on delete cascade,

  member_id uuid not null
    references public.draft_room_members(id)
    on delete cascade,

  auction_round smallint not null
    default 1,

  created_at timestamptz not null
    default now(),

  constraint
    draft_room_passes_round_check
  check (
    auction_round > 0
  ),

  constraint
    draft_room_passes_unique
  unique (
    room_player_id,
    member_id,
    auction_round
  )
);

create index if not exists
  draft_room_passes_room_idx
on public.draft_room_passes (
  room_id
);

create index if not exists
  draft_room_passes_lot_round_idx
on public.draft_room_passes (
  room_player_id,
  auction_round
);

create index if not exists
  draft_room_passes_member_idx
on public.draft_room_passes (
  member_id
);

alter table public.draft_room_passes
enable row level security;

drop policy if exists
  "Draft room members can view passes"
on public.draft_room_passes;

create policy
  "Draft room members can view passes"
on public.draft_room_passes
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

create or replace function
public.draft_expected_lineup_role(
  p_formation text,
  p_lineup_order integer
)
returns text
language plpgsql
immutable
set search_path = public
as $$
declare
  v_defenders integer;
  v_midfielders integer;
  v_forwards integer;
begin
  if p_lineup_order = 1 then
    return 'GOALKEEPER';
  end if;

  if p_lineup_order < 1
    or p_lineup_order > 5
  then
    return null;
  end if;

  begin
    v_defenders :=
      split_part(
        p_formation,
        '-',
        1
      )::integer;

    v_midfielders :=
      split_part(
        p_formation,
        '-',
        2
      )::integer;

    v_forwards :=
      split_part(
        p_formation,
        '-',
        3
      )::integer;
  exception
    when others then
      return null;
  end;

  if
    v_defenders +
    v_midfielders +
    v_forwards <> 4
  then
    return null;
  end if;

  if
    p_lineup_order <=
    1 + v_defenders
  then
    return 'DEFENDER';
  end if;

  if
    p_lineup_order <=
    1 +
    v_defenders +
    v_midfielders
  then
    return 'MIDFIELDER';
  end if;

  return 'FORWARD';
end;
$$;

create or replace function
public.draft_player_can_play(
  p_player_id uuid,
  p_role text
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.draft_players
      as player
    where player.id =
      p_player_id
      and (
        player.position =
          p_role
        or p_role =
          any(
            player.secondary_positions
          )
      )
  );
$$;

create or replace function
public.draft_member_open_player_slots(
  p_room_id uuid,
  p_member_id uuid,
  p_player_id uuid
)
returns integer
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_formation text;
  v_open_slots integer;
begin
  select
    member.preferred_formation
  into v_formation
  from public.draft_room_members
    as member
  where member.id =
      p_member_id
    and member.room_id =
      p_room_id;

  if not found then
    return 0;
  end if;

  select count(*)::integer
  into v_open_slots
  from generate_series(
    1,
    5
  ) as slot(lineup_order)
  where public.draft_player_can_play(
      p_player_id,
      public.draft_expected_lineup_role(
        v_formation,
        slot.lineup_order
      )
    )
    and not exists (
      select 1
      from public.draft_lineups
        as lineup
      where lineup.room_id =
          p_room_id
        and lineup.member_id =
          p_member_id
        and lineup.lineup_order =
          slot.lineup_order
    );

  return coalesce(
    v_open_slots,
    0
  );
end;
$$;

create or replace function
public.pass_draft_lot(
  p_room_id uuid,
  p_room_player_id uuid
)
returns table (
  passed boolean,
  pass_count integer,
  eligible_member_count integer
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
  v_room public.draft_rooms%rowtype;
  v_member public.draft_room_members%rowtype;
  v_lot public.draft_room_players%rowtype;

  v_pass_count integer;
  v_eligible_count integer;
  v_owned_players integer;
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
  where room.id =
    p_room_id;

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
  from public.draft_room_members
    as member
  where member.room_id =
      p_room_id
    and member.user_id =
      v_user_id
    and member.is_bot =
      false
  for update;

  if not found then
    raise exception
      'Você não participa desta sala.';
  end if;

  select lot.*
  into v_lot
  from public.draft_room_players
    as lot
  where lot.id =
      p_room_player_id
    and lot.room_id =
      p_room_id
  for update;

  if not found then
    raise exception
      'Jogador do leilão não encontrado.';
  end if;

  if v_lot.auction_status <>
    'ACTIVE'
  then
    raise exception
      'Este jogador não está mais disponível para passar.';
  end if;

  if
    v_lot.auction_ends_at is null
    or v_lot.auction_ends_at <= now()
  then
    raise exception
      'O tempo deste jogador terminou.';
  end if;

  if
    v_lot.current_bidder_member_id =
    v_member.id
  then
    raise exception
      'Você está liderando o leilão e não pode retirar o lance.';
  end if;

  select count(*)::integer
  into v_owned_players
  from public.draft_room_players
    as owned_lot
  where owned_lot.room_id =
      p_room_id
    and owned_lot.winner_member_id =
      v_member.id
    and owned_lot.auction_status =
      'SOLD';

  if
    v_owned_players >=
    v_room.players_per_team
  then
    raise exception
      'Seu elenco já está completo.';
  end if;

  insert into public.draft_room_passes (
    room_id,
    room_player_id,
    member_id,
    auction_round
  )
  values (
    p_room_id,
    p_room_player_id,
    v_member.id,
    v_lot.auction_round
  )
  on conflict (
    room_player_id,
    member_id,
    auction_round
  )
  do nothing;

  select count(*)::integer
  into v_pass_count
  from public.draft_room_passes
    as room_pass
  where room_pass.room_player_id =
      v_lot.id
    and room_pass.auction_round =
      v_lot.auction_round;

  select count(*)::integer
  into v_eligible_count
  from public.draft_room_members
    as eligible_member
  where eligible_member.room_id =
      p_room_id
    and (
      select count(*)
      from public.draft_room_players
        as owned_lot
      where owned_lot.room_id =
          p_room_id
        and owned_lot.winner_member_id =
          eligible_member.id
        and owned_lot.auction_status =
          'SOLD'
    ) < v_room.players_per_team
    and public.draft_member_open_player_slots(
      p_room_id,
      eligible_member.id,
      v_lot.player_id
    ) > 0;

  return query
  select
    true,
    v_pass_count,
    v_eligible_count;
end;
$$;

revoke all
on table public.draft_room_passes
from public;

grant select
on table public.draft_room_passes
to authenticated;

revoke all
on function public.draft_expected_lineup_role(
  text,
  integer
)
from public;

revoke all
on function public.draft_player_can_play(
  uuid,
  text
)
from public;

revoke all
on function public.draft_member_open_player_slots(
  uuid,
  uuid,
  uuid
)
from public;

revoke all
on function public.pass_draft_lot(
  uuid,
  uuid
)
from public;

grant execute
on function public.draft_expected_lineup_role(
  text,
  integer
)
to authenticated;

grant execute
on function public.draft_player_can_play(
  uuid,
  text
)
to authenticated;

grant execute
on function public.draft_member_open_player_slots(
  uuid,
  uuid,
  uuid
)
to authenticated;

grant execute
on function public.pass_draft_lot(
  uuid,
  uuid
)
to authenticated;

commit;