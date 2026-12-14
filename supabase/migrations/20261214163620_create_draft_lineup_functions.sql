begin;

create or replace function public.draft_expected_position(
  p_formation text,
  p_lineup_order smallint
)
returns text
language sql
immutable
set search_path = public
as $$
  select case
    when p_lineup_order = 1 then 'GOALKEEPER'

    when p_formation = '1-1-2' then
      case p_lineup_order
        when 2 then 'DEFENDER'
        when 3 then 'MIDFIELDER'
        when 4 then 'FORWARD'
        when 5 then 'FORWARD'
      end

    when p_formation = '1-2-1' then
      case p_lineup_order
        when 2 then 'DEFENDER'
        when 3 then 'MIDFIELDER'
        when 4 then 'MIDFIELDER'
        when 5 then 'FORWARD'
      end

    when p_formation = '1-0-3' then
      case p_lineup_order
        when 2 then 'DEFENDER'
        when 3 then 'FORWARD'
        when 4 then 'FORWARD'
        when 5 then 'FORWARD'
      end

    when p_formation = '2-0-2' then
      case p_lineup_order
        when 2 then 'DEFENDER'
        when 3 then 'DEFENDER'
        when 4 then 'FORWARD'
        when 5 then 'FORWARD'
      end

    when p_formation = '2-1-1' then
      case p_lineup_order
        when 2 then 'DEFENDER'
        when 3 then 'DEFENDER'
        when 4 then 'MIDFIELDER'
        when 5 then 'FORWARD'
      end

    when p_formation = '3-0-1' then
      case p_lineup_order
        when 2 then 'DEFENDER'
        when 3 then 'DEFENDER'
        when 4 then 'DEFENDER'
        when 5 then 'FORWARD'
      end
  end;
$$;

create or replace function public.set_draft_lineup_slot(
  p_room_id uuid,
  p_player_id uuid,
  p_lineup_order smallint
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_member_id uuid;
  v_formation text;
  v_room_status text;
  v_player_position text;
  v_expected_position text;
  v_lineup_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Você precisa entrar na sua conta.';
  end if;

  if p_lineup_order is null
    or p_lineup_order not between 1 and 5
  then
    raise exception 'A posição escolhida é inválida.';
  end if;

  select
    member.id,
    member.preferred_formation,
    room.status
  into
    v_member_id,
    v_formation,
    v_room_status
  from public.draft_room_members as member
  join public.draft_rooms as room
    on room.id = member.room_id
  where member.room_id = p_room_id
    and member.user_id = auth.uid()
  for update of member;

  if v_member_id is null then
    raise exception 'Você não participa desta sala.';
  end if;

  if v_room_status not in ('AUCTION', 'LINEUP') then
    raise exception
      'A escalação não pode ser alterada nesta fase.';
  end if;

  select player.position
  into v_player_position
  from public.draft_players as player
  where player.id = p_player_id;

  if v_player_position is null then
    raise exception 'Jogador não encontrado.';
  end if;

  if not exists (
    select 1
    from public.draft_room_players as room_player
    where room_player.room_id = p_room_id
      and room_player.player_id = p_player_id
      and room_player.auction_status = 'SOLD'
      and room_player.winner_member_id = v_member_id
  ) then
    raise exception
      'Esse jogador não pertence ao seu elenco.';
  end if;

  v_expected_position :=
    public.draft_expected_position(
      v_formation,
      p_lineup_order
    );

  if v_expected_position is null then
    raise exception
      'A formação da equipe é inválida.';
  end if;

  if v_player_position <> v_expected_position then
    raise exception
      'Este espaço aceita %, mas o jogador é %.',
      v_expected_position,
      v_player_position;
  end if;

  delete from public.draft_lineups
  where room_id = p_room_id
    and member_id = v_member_id
    and (
      player_id = p_player_id
      or lineup_order = p_lineup_order
    );

  insert into public.draft_lineups (
    room_id,
    member_id,
    player_id,
    lineup_role,
    lineup_order
  )
  values (
    p_room_id,
    v_member_id,
    p_player_id,
    'STARTER',
    p_lineup_order
  )
  returning id into v_lineup_id;

  return v_lineup_id;
end;
$$;

create or replace function public.remove_draft_lineup_player(
  p_room_id uuid,
  p_player_id uuid
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_member_id uuid;
  v_room_status text;
  v_deleted_count integer;
begin
  if auth.uid() is null then
    raise exception 'Você precisa entrar na sua conta.';
  end if;

  select
    member.id,
    room.status
  into
    v_member_id,
    v_room_status
  from public.draft_room_members as member
  join public.draft_rooms as room
    on room.id = member.room_id
  where member.room_id = p_room_id
    and member.user_id = auth.uid()
  for update of member;

  if v_member_id is null then
    raise exception 'Você não participa desta sala.';
  end if;

  if v_room_status not in ('AUCTION', 'LINEUP') then
    raise exception
      'A escalação não pode ser alterada nesta fase.';
  end if;

  delete from public.draft_lineups
  where room_id = p_room_id
    and member_id = v_member_id
    and player_id = p_player_id;

  get diagnostics
    v_deleted_count = row_count;

  return v_deleted_count > 0;
end;
$$;

revoke all
on function public.draft_expected_position(
  text,
  smallint
)
from public;

revoke all
on function public.set_draft_lineup_slot(
  uuid,
  uuid,
  smallint
)
from public;

revoke all
on function public.remove_draft_lineup_player(
  uuid,
  uuid
)
from public;

grant execute
on function public.set_draft_lineup_slot(
  uuid,
  uuid,
  smallint
)
to authenticated;

grant execute
on function public.remove_draft_lineup_player(
  uuid,
  uuid
)
to authenticated;

commit;