begin;

/*
 * Novas salas sempre terão 28 lotes iniciais.
 */
create or replace function
public.force_draft_pool_size_28()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.player_pool_size := 28;
  return new;
end;
$$;

drop trigger if exists
  force_draft_pool_size_28_trigger
on public.draft_rooms;

create trigger
  force_draft_pool_size_28_trigger
before insert or update of player_pool_size
on public.draft_rooms
for each row
execute function
  public.force_draft_pool_size_28();

update public.draft_rooms
set player_pool_size = 28
where status = 'WAITING'
  and player_pool_size <> 28;

/*
 * Exemplo real informado:
 * Marcelinho, do Remo, poderá atuar como
 * defensor ou atacante.
 *
 * A posição principal não é repetida dentro
 * das posições secundárias.
 */
update public.draft_players
set secondary_positions = (
  select coalesce(
    array_agg(candidate_position),
    array[]::text[]
  )
  from unnest(
    array[
      'DEFENDER',
      'FORWARD'
    ]::text[]
  ) as candidate(candidate_position)
  where candidate_position <>
    draft_players.position
)
where lower(name) like '%marcelinho%'
  and lower(club_name) like '%remo%';

/*
 * Retorna true quando não existe mais nenhum
 * participante que possa e queira disputar o lote.
 */
create or replace function
public.draft_lot_should_close(
  p_room_id uuid,
  p_room_player_id uuid
)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_lot public.draft_room_players%rowtype;
  v_required_amount integer;
begin
  select lot.*
  into v_lot
  from public.draft_room_players as lot
  where lot.id = p_room_player_id
    and lot.room_id = p_room_id;

  if not found
    or v_lot.auction_status <> 'ACTIVE'
  then
    return false;
  end if;

  v_required_amount :=
    case
      when v_lot.current_bid is null
        then v_lot.minimum_bid
      else v_lot.current_bid + 1
    end;

  return not exists (
    select 1
    from public.draft_room_members
      as member
    where member.room_id = p_room_id

      /*
       * Quem já lidera não precisa disputar
       * novamente contra si próprio.
       */
      and member.id is distinct from
        v_lot.current_bidder_member_id

      and public.draft_member_open_player_slots(
        p_room_id,
        member.id,
        v_lot.player_id
      ) > 0

      and public.draft_member_max_bid(
        p_room_id,
        member.id
      ) >= v_required_amount

      and not exists (
        select 1
        from public.draft_room_passes
          as room_pass
        where room_pass.room_player_id =
            v_lot.id
          and room_pass.member_id =
            member.id
          and room_pass.auction_round =
            v_lot.auction_round
      )
  );
end;
$$;

/*
 * Posicionamento automático dos bots,
 * considerando posição principal e secundárias.
 */
create or replace function
public.auto_place_draft_bot_player(
  p_room_id uuid,
  p_member_id uuid,
  p_player_id uuid
)
returns smallint
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_formation text;
  v_lineup_order smallint;
begin
  select member.preferred_formation
  into v_formation
  from public.draft_room_members
    as member
  where member.id = p_member_id
    and member.room_id = p_room_id
    and member.is_bot = true;

  if v_formation is null then
    return null;
  end if;

  if not exists (
    select 1
    from public.draft_players
      as player
    where player.id = p_player_id
  ) then
    return null;
  end if;

  select slot.lineup_order::smallint
  into v_lineup_order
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
      where lineup.room_id = p_room_id
        and lineup.member_id = p_member_id
        and lineup.lineup_order =
          slot.lineup_order
    )
  order by slot.lineup_order
  limit 1;

  if v_lineup_order is null then
    return null;
  end if;

  insert into public.draft_lineups (
    room_id,
    member_id,
    player_id,
    lineup_role,
    lineup_order
  )
  values (
    p_room_id,
    p_member_id,
    p_player_id,
    'STARTER',
    v_lineup_order
  )
  on conflict (
    room_id,
    member_id,
    player_id
  )
  do update set
    lineup_role = 'STARTER',
    lineup_order =
      excluded.lineup_order,
    updated_at = now();

  return v_lineup_order;
end;
$$;

/*
 * Posicionamento dos jogadores humanos,
 * também considerando posições secundárias.
 */
create or replace function
public.set_draft_lineup_slot(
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
  v_expected_position text;
  v_lineup_id uuid;
begin
  if auth.uid() is null then
    raise exception
      'Você precisa entrar na sua conta.';
  end if;

  if p_lineup_order is null
    or p_lineup_order not between 1 and 5
  then
    raise exception
      'A posição escolhida é inválida.';
  end if;

  select
    member.id,
    member.preferred_formation,
    room.status
  into
    v_member_id,
    v_formation,
    v_room_status
  from public.draft_room_members
    as member
  join public.draft_rooms
    as room
    on room.id = member.room_id
  where member.room_id = p_room_id
    and member.user_id = auth.uid()
  for update of member;

  if v_member_id is null then
    raise exception
      'Você não participa desta sala.';
  end if;

  if v_room_status not in (
    'AUCTION',
    'LINEUP'
  ) then
    raise exception
      'A escalação não pode ser alterada nesta fase.';
  end if;

  if not exists (
    select 1
    from public.draft_players
      as player
    where player.id = p_player_id
  ) then
    raise exception
      'Jogador não encontrado.';
  end if;

  if not exists (
    select 1
    from public.draft_room_players
      as room_player
    where room_player.room_id =
        p_room_id
      and room_player.player_id =
        p_player_id
      and room_player.auction_status =
        'SOLD'
      and room_player.winner_member_id =
        v_member_id
  ) then
    raise exception
      'Esse jogador não pertence ao seu elenco.';
  end if;

  v_expected_position :=
    public.draft_expected_lineup_role(
      v_formation,
      p_lineup_order
    );

  if v_expected_position is null then
    raise exception
      'A formação da equipe é inválida.';
  end if;

  if not public.draft_player_can_play(
    p_player_id,
    v_expected_position
  ) then
    raise exception
      'Este jogador não pode atuar como %.',
      v_expected_position;
  end if;

  if exists (
    select 1
    from public.draft_lineups
      as occupied_lineup
    where occupied_lineup.room_id =
        p_room_id
      and occupied_lineup.member_id =
        v_member_id
      and occupied_lineup.lineup_order =
        p_lineup_order
      and occupied_lineup.player_id <>
        p_player_id
  ) then
    raise exception
      'Esta vaga já está ocupada por outro jogador.';
  end if;

  delete from public.draft_lineups
  where room_id = p_room_id
    and member_id = v_member_id
    and player_id = p_player_id;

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
  returning id
  into v_lineup_id;

  return v_lineup_id;
end;
$$;

/*
 * Lance humano atualizado para:
 *
 * - aceitar posições secundárias;
 * - impedir lance depois de passar;
 * - manter reserva de moedas;
 * - manter acréscimo de cinco segundos.
 */
create or replace function
public.place_draft_bid(
  p_room_id uuid,
  p_room_player_id uuid,
  p_amount integer
)
returns table (
  room_player_id uuid,
  current_bid integer,
  current_bidder_member_id uuid,
  auction_ends_at timestamptz
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid;
  v_room public.draft_rooms%rowtype;
  v_member public.draft_room_members%rowtype;
  v_lot public.draft_room_players%rowtype;

  v_required_amount integer;
  v_open_slots integer;
  v_max_bid integer;
  v_new_auction_end timestamptz;
begin
  v_user_id := auth.uid();

  if v_user_id is null then
    raise exception
      'Você precisa estar autenticado.';
  end if;

  select room.*
  into v_room
  from public.draft_rooms as room
  where room.id = p_room_id;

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
  where member.room_id = p_room_id
    and member.user_id = v_user_id
    and member.is_bot = false
  for update;

  if not found then
    raise exception
      'Você não participa desta sala.';
  end if;

  select lot.*
  into v_lot
  from public.draft_room_players
    as lot
  where lot.id = p_room_player_id
    and lot.room_id = p_room_id
  for update;

  if not found then
    raise exception
      'Lote não encontrado.';
  end if;

  if v_lot.auction_status <>
    'ACTIVE'
  then
    raise exception
      'Este lote não está mais recebendo lances.';
  end if;

  if
    v_lot.auction_ends_at is null
    or v_lot.auction_ends_at <=
      clock_timestamp()
  then
    raise exception
      'O tempo deste lote terminou.';
  end if;

  if exists (
    select 1
    from public.draft_room_passes
      as room_pass
    where room_pass.room_player_id =
        v_lot.id
      and room_pass.member_id =
        v_member.id
      and room_pass.auction_round =
        v_lot.auction_round
  ) then
    raise exception
      'Você já passou este jogador nesta rodada.';
  end if;

  v_open_slots :=
    public.draft_member_open_player_slots(
      p_room_id,
      v_member.id,
      v_lot.player_id
    );

  if v_open_slots <= 0 then
    raise exception
      'Você não possui uma vaga compatível para este jogador.';
  end if;

  v_required_amount :=
    case
      when v_lot.current_bid is null
        then v_lot.minimum_bid
      else v_lot.current_bid + 1
    end;

  if p_amount < v_required_amount then
    raise exception
      'O lance mínimo atual é %.',
      v_required_amount;
  end if;

  v_max_bid :=
    public.draft_member_max_bid(
      p_room_id,
      v_member.id
    );

  if p_amount > v_max_bid then
    raise exception
      'Seu lance máximo neste lote é %. As outras moedas estão reservadas para completar o time.',
      v_max_bid;
  end if;

  v_new_auction_end :=
    case
      when
        v_lot.auction_ends_at -
        clock_timestamp() <=
        interval '5 seconds'
      then
        clock_timestamp() +
        interval '5 seconds'
      else
        v_lot.auction_ends_at
    end;

  insert into public.draft_bids (
    room_id,
    room_player_id,
    member_id,
    amount
  )
  values (
    p_room_id,
    p_room_player_id,
    v_member.id,
    p_amount
  );

  update public.draft_room_players
  set
    current_bid = p_amount,
    current_bidder_member_id =
      v_member.id,
    auction_ends_at =
      v_new_auction_end
  where id = p_room_player_id
  returning
    draft_room_players.auction_ends_at
  into v_new_auction_end;

  return query
  select
    p_room_player_id,
    p_amount,
    v_member.id,
    v_new_auction_end;
end;
$$;

/*
 * Passar um jogador.
 *
 * Quando todos os possíveis interessados
 * passarem, o cronômetro é encerrado e o
 * próximo tick avança imediatamente.
 */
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
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid;
  v_room public.draft_rooms%rowtype;
  v_member public.draft_room_members%rowtype;
  v_lot public.draft_room_players%rowtype;

  v_inserted_count integer;
  v_pass_count integer;
  v_eligible_count integer;
begin
  v_user_id := auth.uid();

  if v_user_id is null then
    raise exception
      'Você precisa estar autenticado.';
  end if;

  select room.*
  into v_room
  from public.draft_rooms as room
  where room.id = p_room_id;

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
  where member.room_id = p_room_id
    and member.user_id = v_user_id
    and member.is_bot = false
  for update;

  if not found then
    raise exception
      'Você não participa desta sala.';
  end if;

  select lot.*
  into v_lot
  from public.draft_room_players
    as lot
  where lot.id = p_room_player_id
    and lot.room_id = p_room_id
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
    or v_lot.auction_ends_at <=
      clock_timestamp()
  then
    raise exception
      'O tempo deste jogador terminou.';
  end if;

  if
    v_lot.current_bidder_member_id =
    v_member.id
  then
    raise exception
      'Você está liderando e não pode retirar o lance atual.';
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

  get diagnostics
    v_inserted_count = row_count;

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
    and eligible_member.id is distinct
      from v_lot.current_bidder_member_id
    and public.draft_member_open_player_slots(
      p_room_id,
      eligible_member.id,
      v_lot.player_id
    ) > 0
    and public.draft_member_max_bid(
      p_room_id,
      eligible_member.id
    ) >= (
      case
        when v_lot.current_bid is null
          then v_lot.minimum_bid
        else v_lot.current_bid + 1
      end
    );

  if public.draft_lot_should_close(
    p_room_id,
    p_room_player_id
  ) then
    update public.draft_room_players
    set auction_ends_at =
      clock_timestamp()
    where id = p_room_player_id
      and auction_status = 'ACTIVE';
  end if;

  return query
  select
    v_inserted_count > 0,
    v_pass_count,
    v_eligible_count;
end;
$$;

revoke all
on function public.force_draft_pool_size_28()
from public;

revoke all
on function public.draft_lot_should_close(
  uuid,
  uuid
)
from public;

revoke all
on function public.auto_place_draft_bot_player(
  uuid,
  uuid,
  uuid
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
on function public.place_draft_bid(
  uuid,
  uuid,
  integer
)
from public;

revoke all
on function public.pass_draft_lot(
  uuid,
  uuid
)
from public;

grant execute
on function public.draft_lot_should_close(
  uuid,
  uuid
)
to authenticated;

grant execute
on function public.auto_place_draft_bot_player(
  uuid,
  uuid,
  uuid
)
to authenticated;

grant execute
on function public.set_draft_lineup_slot(
  uuid,
  uuid,
  smallint
)
to authenticated;

grant execute
on function public.place_draft_bid(
  uuid,
  uuid,
  integer
)
to authenticated;

grant execute
on function public.pass_draft_lot(
  uuid,
  uuid
)
to authenticated;

commit;