begin;

create index if not exists
  draft_rooms_lifecycle_index
on public.draft_rooms (
  status,
  created_at,
  finished_at
);

create or replace function public.cancel_draft_room(
  p_room_id uuid
)
returns table (
  room_id uuid,
  room_status text,
  cancelled_at timestamptz
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid;
  v_room public.draft_rooms%rowtype;
  v_cancelled_at timestamptz;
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
      'Somente o criador da sala pode cancelá-la.';
  end if;

  if v_room.status = 'FINISHED' then
    raise exception
      'Uma partida finalizada não pode ser cancelada.';
  end if;

  if v_room.status = 'CANCELLED' then
    return query
    select
      v_room.id,
      v_room.status,
      v_room.finished_at;

    return;
  end if;

  v_cancelled_at := now();

  update public.draft_rooms
  set
    status = 'CANCELLED',
    finished_at = v_cancelled_at,
    updated_at = v_cancelled_at
  where id = p_room_id;

  return query
  select
    p_room_id,
    'CANCELLED'::text,
    v_cancelled_at;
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

  if v_room.status not in (
    'WAITING',
    'CANCELLED'
  ) then
    raise exception
      'Cancele a sala antes de excluí-la.';
  end if;

  delete from public.draft_rooms
  where id = p_room_id;

  return true;
end;
$$;

create or replace function public.cleanup_expired_draft_rooms()
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_deleted_rooms integer;
begin
  delete from public.draft_rooms
  where
    (
      status = 'WAITING'
      and created_at <
        now() - interval '24 hours'
    )
    or
    (
      status = 'CANCELLED'
      and coalesce(
        finished_at,
        updated_at,
        created_at
      ) < now() - interval '7 days'
    );

  get diagnostics
    v_deleted_rooms = row_count;

  return v_deleted_rooms;
end;
$$;

revoke all
on function public.cancel_draft_room(uuid)
from public;

revoke all
on function public.delete_draft_room(uuid)
from public;

revoke all
on function public.cleanup_expired_draft_rooms()
from public;

grant execute
on function public.cancel_draft_room(uuid)
to authenticated;

grant execute
on function public.delete_draft_room(uuid)
to authenticated;

commit;