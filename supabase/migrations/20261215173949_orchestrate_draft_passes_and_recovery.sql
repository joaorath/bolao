begin;

/*
 * Ativa o próximo lote disponível.
 *
 * Quando os 28 lotes iniciais terminarem,
 * recupera um jogador não vendido que ainda
 * seja compatível com algum elenco incompleto.
 *
 * Cada reapresentação incrementa auction_round,
 * portanto os passes antigos deixam de valer.
 */
create or replace function
public.activate_next_draft_lot(
  p_room_id uuid
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_room public.draft_rooms%rowtype;
  v_next_lot
    public.draft_room_players%rowtype;

  v_new_player_id uuid;
  v_next_selection_order smallint;
begin
  select room.*
  into v_room
  from public.draft_rooms as room
  where room.id = p_room_id;

  if not found
    or v_room.status <> 'AUCTION'
  then
    return null;
  end if;

  /*
   * Primeiro percorre normalmente os
   * 28 lotes sorteados.
   */
  select room_player.*
  into v_next_lot
  from public.draft_room_players
    as room_player
  where room_player.room_id =
      p_room_id
    and room_player.auction_status =
      'AVAILABLE'
  order by room_player.selection_order
  limit 1
  for update skip locked;

  if found then
    update public.draft_room_players
    set
      auction_status = 'ACTIVE',
      auction_started_at =
        clock_timestamp(),
      auction_ends_at =
        clock_timestamp() +
        make_interval(
          secs =>
            v_room.bid_timer_seconds
        ),
      current_bid = null,
      current_bidder_member_id = null,
      winner_member_id = null,
      sold_at = null
    where id = v_next_lot.id
    returning *
    into v_next_lot;

    return v_next_lot.id;
  end if;

  /*
   * Repescagem:
   * procura um lote não vendido que seja
   * compatível com pelo menos um time incompleto.
   */
  select room_player.*
  into v_next_lot
  from public.draft_room_players
    as room_player
  where room_player.room_id =
      p_room_id
    and room_player.auction_status =
      'UNSOLD'
    and exists (
      select 1
      from public.draft_room_members
        as member
      where member.room_id =
          p_room_id

        and (
          select count(*)
          from public.draft_room_players
            as owned_player
          where owned_player.room_id =
              p_room_id
            and owned_player.winner_member_id =
              member.id
            and owned_player.auction_status =
              'SOLD'
        ) < v_room.players_per_team

        and public.draft_member_open_player_slots(
          p_room_id,
          member.id,
          room_player.player_id
        ) > 0

        and public.draft_member_max_bid(
          p_room_id,
          member.id
        ) >= room_player.minimum_bid
    )
  order by
    room_player.auction_round,
    room_player.sold_at,
    room_player.selection_order
  limit 1
  for update skip locked;

  if found then
    update public.draft_room_players
    set
      auction_status = 'ACTIVE',
      auction_round =
        auction_round + 1,
      auction_started_at =
        clock_timestamp(),
      auction_ends_at =
        clock_timestamp() +
        make_interval(
          secs =>
            v_room.bid_timer_seconds
        ),
      current_bid = null,
      current_bidder_member_id = null,
      winner_member_id = null,
      sold_at = null
    where id = v_next_lot.id
    returning *
    into v_next_lot;

    return v_next_lot.id;
  end if;

  /*
   * Se nenhum dos 28 jogadores servir,
   * procura um atleta ativo que ainda não
   * tenha aparecido nesta sala.
   */
  select player.id
  into v_new_player_id
  from public.draft_players as player
  where player.active = true
    and not exists (
      select 1
      from public.draft_room_players
        as existing_player
      where existing_player.room_id =
          p_room_id
        and existing_player.player_id =
          player.id
    )
    and exists (
      select 1
      from public.draft_room_members
        as member
      where member.room_id =
          p_room_id

        and (
          select count(*)
          from public.draft_room_players
            as owned_player
          where owned_player.room_id =
              p_room_id
            and owned_player.winner_member_id =
              member.id
            and owned_player.auction_status =
              'SOLD'
        ) < v_room.players_per_team

        and public.draft_member_open_player_slots(
          p_room_id,
          member.id,
          player.id
        ) > 0
    )
  order by
    coalesce(player.overall, 0) desc,
    random()
  limit 1;

  if v_new_player_id is null then
    return null;
  end if;

  select (
    coalesce(
      max(room_player.selection_order),
      0
    ) + 1
  )::smallint
  into v_next_selection_order
  from public.draft_room_players
    as room_player
  where room_player.room_id =
    p_room_id;

  insert into public.draft_room_players (
    room_id,
    player_id,
    selection_order,
    auction_status,
    minimum_bid,
    current_bid,
    current_bidder_member_id,
    winner_member_id,
    nominated_by_member_id,
    auction_started_at,
    auction_ends_at,
    sold_at,
    auction_round
  )
  values (
    p_room_id,
    v_new_player_id,
    v_next_selection_order,
    'ACTIVE',
    1,
    null,
    null,
    null,
    null,
    clock_timestamp(),
    clock_timestamp() +
      make_interval(
        secs =>
          v_room.bid_timer_seconds
      ),
    null,
    1
  )
  returning *
  into v_next_lot;

  return v_next_lot.id;
end;
$$;

/*
 * Processamento principal do leilão.
 */
create or replace function
public.process_draft_auction_tick(
  p_room_id uuid
)
returns table (
  room_status text,
  active_lot_id uuid,
  active_lot_status text,
  active_current_bid integer,
  active_bidder_member_id uuid,
  active_auction_ends_at timestamptz
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_room public.draft_rooms%rowtype;
  v_lot public.draft_room_players%rowtype;
  v_pending_lot
    public.draft_room_players%rowtype;

  v_winner
    public.draft_room_members%rowtype;
  v_bot
    public.draft_room_members%rowtype;

  v_has_active boolean;
  v_player_overall integer;
  v_required_amount integer;

  v_bot_limit integer;
  v_bot_max_bid integer;
  v_bot_bid integer;

  v_every_team_complete boolean;
  v_bot_lineup_order smallint;
  v_next_lot_id uuid;
begin
  if auth.uid() is null then
    raise exception
      'Você precisa estar autenticado.';
  end if;

  if not (
    public.is_draft_room_member(
      p_room_id
    )
    or public.is_draft_room_owner(
      p_room_id
    )
    or public.is_draft_admin()
  ) then
    raise exception
      'Você não participa desta sala.';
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

  if v_room.status <> 'AUCTION' then
    return query
    select
      v_room.status,
      null::uuid,
      null::text,
      null::integer,
      null::uuid,
      null::timestamptz;

    return;
  end if;

  /*
   * Procura o lote ativo.
   */
  select lot.*
  into v_lot
  from public.draft_room_players as lot
  where lot.room_id = p_room_id
    and lot.auction_status = 'ACTIVE'
  order by lot.selection_order
  limit 1
  for update;

  v_has_active := found;

  /*
   * Sem lote ativo:
   * verifica se alguém ainda precisa posicionar
   * uma compra no campo.
   */
  if not v_has_active then
    select lot.*
    into v_pending_lot
    from public.draft_room_players as lot
    where lot.room_id = p_room_id
      and lot.auction_status = 'SOLD'
      and lot.winner_member_id is not null
      and not exists (
        select 1
        from public.draft_lineups
          as lineup
        where lineup.room_id = p_room_id
          and lineup.member_id =
            lot.winner_member_id
          and lineup.player_id =
            lot.player_id
      )
    order by
      lot.sold_at,
      lot.selection_order
    limit 1
    for update;

    if found then
      select member.*
      into v_winner
      from public.draft_room_members
        as member
      where member.id =
        v_pending_lot.winner_member_id
      for update;

      if v_winner.is_bot then
        v_bot_lineup_order :=
          public.auto_place_draft_bot_player(
            p_room_id,
            v_winner.id,
            v_pending_lot.player_id
          );

        if v_bot_lineup_order is null then
          raise exception
            'O bot vencedor não possui vaga compatível.';
        end if;
      else
        return query
        select
          'AUCTION'::text,
          v_pending_lot.id,
          'AWAITING_PLACEMENT'::text,
          v_pending_lot.current_bid,
          v_pending_lot.winner_member_id,
          null::timestamptz;

        return;
      end if;
    end if;
  end if;

  if v_has_active then
    select coalesce(
      player.overall,
      70
    )
    into v_player_overall
    from public.draft_players
      as player
    where player.id =
      v_lot.player_id;

    v_required_amount :=
      case
        when v_lot.current_bid is null
          then v_lot.minimum_bid
        else v_lot.current_bid + 1
      end;

    /*
     * Bots incompatíveis ou sem orçamento são
     * considerados automaticamente fora da disputa.
     *
     * Bots compatíveis também podem passar quando
     * o valor ultrapassa a avaliação que fizeram
     * do jogador.
     */
    insert into public.draft_room_passes (
      room_id,
      room_player_id,
      member_id,
      auction_round
    )
    select
      p_room_id,
      v_lot.id,
      bot.id,
      v_lot.auction_round
    from public.draft_room_members
      as bot
    where bot.room_id = p_room_id
      and bot.is_bot = true
      and bot.id is distinct from
        v_lot.current_bidder_member_id
      and (
        public.draft_member_open_player_slots(
          p_room_id,
          bot.id,
          v_lot.player_id
        ) <= 0

        or public.draft_member_max_bid(
          p_room_id,
          bot.id
        ) < v_required_amount

        or (
          greatest(
            2,
            (
              (
                v_player_overall - 48
              ) / 2
            ) +
            floor(
              random() * 7
            )::integer
          ) < v_required_amount
        )

        or random() < 0.10
      )
    on conflict (
      room_player_id,
      member_id,
      auction_round
    )
    do nothing;

    /*
     * Lance automático de bot.
     */
    if
      v_room.mode = 'BOT'
      and v_lot.auction_ends_at >
        clock_timestamp()
      and random() < 0.42
      and not exists (
        select 1
        from public.draft_bids
          as recent_bid
        where recent_bid.room_player_id =
            v_lot.id
          and recent_bid.created_at >
            clock_timestamp() -
            interval '2 seconds'
      )
    then
      select bot.*
      into v_bot
      from public.draft_room_members
        as bot
      where bot.room_id = p_room_id
        and bot.is_bot = true
        and bot.id is distinct from
          v_lot.current_bidder_member_id

        and public.draft_member_open_player_slots(
          p_room_id,
          bot.id,
          v_lot.player_id
        ) > 0

        and public.draft_member_max_bid(
          p_room_id,
          bot.id
        ) >= v_required_amount

        and not exists (
          select 1
          from public.draft_room_passes
            as bot_pass
          where bot_pass.room_player_id =
              v_lot.id
            and bot_pass.member_id =
              bot.id
            and bot_pass.auction_round =
              v_lot.auction_round
        )
      order by random()
      limit 1
      for update;

      if found then
        v_bot_max_bid :=
          public.draft_member_max_bid(
            p_room_id,
            v_bot.id
          );

        v_bot_limit :=
          least(
            v_bot_max_bid,
            greatest(
              2,
              (
                (
                  v_player_overall - 48
                ) / 2
              ) +
              floor(
                random() * 7
              )::integer
            )
          );

        if v_bot_limit >=
          v_required_amount
        then
          v_bot_bid :=
            least(
              v_bot_limit,
              v_required_amount +
                floor(
                  random() * 3
                )::integer
            );

          insert into public.draft_bids (
            room_id,
            room_player_id,
            member_id,
            amount
          )
          values (
            p_room_id,
            v_lot.id,
            v_bot.id,
            v_bot_bid
          );

          update public.draft_room_players
          set
            current_bid = v_bot_bid,
            current_bidder_member_id =
              v_bot.id,
            auction_ends_at =
              case
                when
                  auction_ends_at -
                  clock_timestamp() <=
                  interval '5 seconds'
                then
                  clock_timestamp() +
                  interval '5 seconds'
                else auction_ends_at
              end
          where id = v_lot.id
          returning *
          into v_lot;

          v_required_amount :=
            v_lot.current_bid + 1;
        end if;
      end if;
    end if;

    /*
     * Se todos os outros participantes passaram
     * ou estão incompatíveis, encerra imediatamente.
     */
    if public.draft_lot_should_close(
      p_room_id,
      v_lot.id
    ) then
      update public.draft_room_players
      set auction_ends_at =
        clock_timestamp()
      where id = v_lot.id
      returning *
      into v_lot;
    end if;

    /*
     * Lote continua contando.
     */
    if
      v_lot.auction_ends_at >
      clock_timestamp()
    then
      return query
      select
        'AUCTION'::text,
        v_lot.id,
        v_lot.auction_status,
        v_lot.current_bid,
        v_lot.current_bidder_member_id,
        v_lot.auction_ends_at;

      return;
    end if;

    /*
     * Finaliza o lote.
     */
    if
      v_lot.current_bidder_member_id
        is not null
      and v_lot.current_bid
        is not null
    then
      select member.*
      into v_winner
      from public.draft_room_members
        as member
      where member.id =
        v_lot.current_bidder_member_id
      for update;

      if
        public.draft_member_open_player_slots(
          p_room_id,
          v_winner.id,
          v_lot.player_id
        ) > 0

        and v_lot.current_bid <=
          public.draft_member_max_bid(
            p_room_id,
            v_winner.id
          )
      then
        update public.draft_room_members
        set remaining_budget =
          remaining_budget -
          v_lot.current_bid
        where id = v_winner.id;

        update public.draft_room_players
        set
          auction_status = 'SOLD',
          winner_member_id =
            v_winner.id,
          sold_at =
            clock_timestamp()
        where id = v_lot.id
        returning *
        into v_lot;

        if v_winner.is_bot then
          v_bot_lineup_order :=
            public.auto_place_draft_bot_player(
              p_room_id,
              v_winner.id,
              v_lot.player_id
            );

          if v_bot_lineup_order is null then
            raise exception
              'O bot vencedor não possui vaga compatível.';
          end if;
        else
          return query
          select
            'AUCTION'::text,
            v_lot.id,
            'AWAITING_PLACEMENT'::text,
            v_lot.current_bid,
            v_lot.winner_member_id,
            null::timestamptz;

          return;
        end if;
      else
        update public.draft_room_players
        set
          auction_status = 'UNSOLD',
          current_bid = null,
          current_bidder_member_id = null,
          winner_member_id = null,
          sold_at =
            clock_timestamp()
        where id = v_lot.id;
      end if;
    else
      update public.draft_room_players
      set
        auction_status = 'UNSOLD',
        current_bid = null,
        current_bidder_member_id = null,
        winner_member_id = null,
        sold_at =
          clock_timestamp()
      where id = v_lot.id;
    end if;
  end if;

  /*
   * Só libera a pré-partida quando TODOS
   * os participantes tiverem cinco jogadores.
   */
  select bool_and(
    (
      select count(*)
      from public.draft_room_players
        as won_lot
      where won_lot.room_id =
          p_room_id
        and won_lot.winner_member_id =
          member.id
        and won_lot.auction_status =
          'SOLD'
    ) >= v_room.players_per_team
  )
  into v_every_team_complete
  from public.draft_room_members
    as member
  where member.room_id =
    p_room_id;

  if coalesce(
    v_every_team_complete,
    false
  ) then
    update public.draft_room_players
    set
      auction_status = 'UNSOLD',
      sold_at =
        coalesce(
          sold_at,
          clock_timestamp()
        )
    where room_id = p_room_id
      and auction_status =
        'AVAILABLE';

    update public.draft_rooms
    set status = 'LINEUP'
    where id = p_room_id;

    return query
    select
      'LINEUP'::text,
      null::uuid,
      null::text,
      null::integer,
      null::uuid,
      null::timestamptz;

    return;
  end if;

  /*
   * Próximo lote inicial ou repescagem.
   */
  v_next_lot_id :=
    public.activate_next_draft_lot(
      p_room_id
    );

  if v_next_lot_id is null then
    /*
     * Não avança incorretamente para LINEUP.
     * Mantém AUCTION e informa que o banco
     * precisa de um jogador compatível.
     */
    return query
    select
      'AUCTION'::text,
      null::uuid,
      'NO_COMPATIBLE_PLAYER'::text,
      null::integer,
      null::uuid,
      null::timestamptz;

    return;
  end if;

  select lot.*
  into v_lot
  from public.draft_room_players
    as lot
  where lot.id = v_next_lot_id;

  return query
  select
    'AUCTION'::text,
    v_lot.id,
    v_lot.auction_status,
    v_lot.current_bid,
    v_lot.current_bidder_member_id,
    v_lot.auction_ends_at;
end;
$$;

revoke all
on function public.activate_next_draft_lot(
  uuid
)
from public;

revoke all
on function public.process_draft_auction_tick(
  uuid
)
from public;

grant execute
on function public.activate_next_draft_lot(
  uuid
)
to authenticated;

grant execute
on function public.process_draft_auction_tick(
  uuid
)
to authenticated;

commit;