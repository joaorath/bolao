begin;

/*
 * Calcula o resultado final da competição.
 *
 * Pontos corridos:
 * - vitória: 3 pontos;
 * - empate: 1 ponto;
 * - derrota: 0 pontos;
 * - desempate por saldo de gols;
 * - depois gols marcados.
 *
 * Mata-mata:
 * - campeão: posição 1;
 * - finalista: posição 2;
 * - demais: posição 3.
 */
create or replace function
  public.calculate_draft_championship_scores(
    p_room_id uuid
  )
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_room
    public.draft_rooms%rowtype;

  v_final
    public.draft_matches%rowtype;
begin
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

  delete from
    public.draft_member_scores
  where room_id =
    p_room_id;

  if v_room.match_format =
    'LEAGUE'
  then
    insert into
      public.draft_member_scores (
        room_id,
        member_id,
        total_points,
        placement,
        is_winner,
        counts_for_ranking,
        calculated_at
      )

    with member_results as (
      select
        member.id
          as member_id,

        coalesce(
          sum(
            case
              when
                match_record.home_score =
                match_record.away_score
              then 1

              when
                match_record.winner_member_id =
                member.id
              then 3

              else 0
            end
          ),
          0
        )::numeric
          as points,

        coalesce(
          sum(
            case
              when
                match_record.home_member_id =
                member.id
              then
                match_record.home_score

              else
                match_record.away_score
            end
          ),
          0
        )::integer
          as goals_for,

        coalesce(
          sum(
            case
              when
                match_record.home_member_id =
                member.id
              then
                match_record.away_score

              else
                match_record.home_score
            end
          ),
          0
        )::integer
          as goals_against,

        coalesce(
          sum(
            case
              when
                match_record.winner_member_id =
                member.id
              then 1
              else 0
            end
          ),
          0
        )::integer
          as wins

      from public.draft_room_members
        as member

      left join public.draft_matches
        as match_record
        on match_record.room_id =
          member.room_id

        and match_record.stage =
          'LEAGUE'

        and match_record.status =
          'FINISHED'

        and member.id in (
          match_record.home_member_id,
          match_record.away_member_id
        )

      where member.room_id =
        p_room_id

      group by
        member.id
    ),

    ranked_results as (
      select
        result.*,

        row_number()
          over (
            order by
              result.points desc,

              (
                result.goals_for -
                result.goals_against
              ) desc,

              result.goals_for desc,

              result.wins desc,

              result.member_id
          )::smallint
            as placement

      from member_results
        as result
    )

    select
      p_room_id,

      ranked.member_id,

      ranked.points,

      ranked.placement,

      ranked.placement = 1,

      v_room.mode =
        'PVP',

      now()

    from ranked_results
      as ranked;

  else
    select final_match.*
    into v_final
    from public.draft_matches
      as final_match
    where
      final_match.room_id =
        p_room_id

      and final_match.stage =
        'FINAL'

      and final_match.status =
        'FINISHED'

    order by
      final_match.round_number
        desc

    limit 1;

    if not found then
      raise exception
        'A final ainda não foi concluída.';
    end if;

    insert into
      public.draft_member_scores (
        room_id,
        member_id,
        total_points,
        placement,
        is_winner,
        counts_for_ranking,
        calculated_at
      )

    select
      p_room_id,

      member.id,

      case
        when
          member.id =
          v_final.winner_member_id
        then 3

        when
          member.id in (
            v_final.home_member_id,
            v_final.away_member_id
          )
        then 2

        else 1
      end,

      case
        when
          member.id =
          v_final.winner_member_id
        then 1

        when
          member.id in (
            v_final.home_member_id,
            v_final.away_member_id
          )
        then 2

        else 3
      end,

      member.id =
        v_final.winner_member_id,

      v_room.mode =
        'PVP',

      now()

    from public.draft_room_members
      as member

    where member.room_id =
      p_room_id;
  end if;
end;
$$;

/*
 * Inicia e conclui a competição.
 *
 * A função:
 * 1. valida todos os participantes;
 * 2. simula pontos corridos ou semifinais;
 * 3. preenche automaticamente a final;
 * 4. simula a final;
 * 5. calcula campeão e classificação;
 * 6. encerra a sala.
 */
create or replace function
  public.start_draft_championship(
    p_room_id uuid
  )
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;

  v_room
    public.draft_rooms%rowtype;

  v_match
    public.draft_matches%rowtype;

  v_final
    public.draft_matches%rowtype;

  v_first_winner uuid;
  v_second_winner uuid;

  v_all_ready boolean;
  v_member_count integer;
  v_finished_match_count integer;
begin
  v_user_id :=
    auth.uid();

  if v_user_id is null then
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
  )
  then
    raise exception
      'Você não participa desta sala.';
  end if;

  select room.*
  into v_room
  from public.draft_rooms
    as room
  where room.id =
    p_room_id
  for update;

  if not found then
    raise exception
      'Sala não encontrada.';
  end if;

  /*
   * Permite chamadas repetidas sem
   * gerar novos resultados.
   */
  if v_room.status =
    'FINISHED'
  then
    return true;
  end if;

  if v_room.status <>
    'SCORING'
  then
    raise exception
      'A competição ainda não pode começar.';
  end if;

  select
    bool_and(
      member.is_ready
    ),

    count(*)::integer

  into
    v_all_ready,
    v_member_count

  from public.draft_room_members
    as member

  where member.room_id =
    p_room_id;

  if v_member_count < 2 then
    raise exception
      'A competição precisa de pelo menos dois participantes.';
  end if;

  if not coalesce(
    v_all_ready,
    false
  )
  then
    raise exception
      'Ainda existem participantes que não estão prontos.';
  end if;

  if v_room.match_format =
    'LEAGUE'
  then
    /*
     * Simula todas as rodadas de
     * pontos corridos na ordem.
     */
    for v_match in
      select scheduled_match.*
      from public.draft_matches
        as scheduled_match
      where
        scheduled_match.room_id =
          p_room_id

        and scheduled_match.stage =
          'LEAGUE'

        and scheduled_match.status =
          'SCHEDULED'

      order by
        scheduled_match.round_number,
        scheduled_match.match_order

    loop
      perform
        public.simulate_draft_match(
          v_match.id
        );
    end loop;

  else
    /*
     * Simula as semifinais existentes.
     *
     * Com dois participantes não existe
     * semifinal.
     *
     * Com três participantes existe uma.
     *
     * Com quatro participantes existem duas.
     */
    for v_match in
      select semifinal.*
      from public.draft_matches
        as semifinal
      where
        semifinal.room_id =
          p_room_id

        and semifinal.stage =
          'SEMIFINAL'

        and semifinal.status =
          'SCHEDULED'

      order by
        semifinal.match_order

    loop
      if v_first_winner
        is null
      then
        v_first_winner :=
          public.simulate_draft_match(
            v_match.id
          );

      else
        v_second_winner :=
          public.simulate_draft_match(
            v_match.id
          );
      end if;
    end loop;

    /*
     * Localiza a final já criada durante
     * a preparação da competição.
     */
    select final_match.*
    into v_final
    from public.draft_matches
      as final_match
    where
      final_match.room_id =
        p_room_id

      and final_match.stage =
        'FINAL'

    order by
      final_match.round_number
        desc

    limit 1
    for update;

    if not found then
      raise exception
        'A final desta competição não foi criada.';
    end if;

    /*
     * Quatro participantes:
     * a final começa com duas vagas vazias.
     */
    if
      v_final.home_member_id
        is null
      and
      v_first_winner
        is not null
    then
      v_final.home_member_id :=
        v_first_winner;
    end if;

    /*
     * Três participantes:
     * o mandante da final já está definido,
     * então o vencedor da única semifinal
     * ocupa a vaga de visitante.
     *
     * Quatro participantes:
     * o segundo vencedor ocupa a vaga.
     */
    if v_final.away_member_id
      is null
    then
      if v_second_winner
        is not null
      then
        v_final.away_member_id :=
          v_second_winner;
      else
        v_final.away_member_id :=
          v_first_winner;
      end if;
    end if;

    if
      v_final.home_member_id
        is null
      or
      v_final.away_member_id
        is null
    then
      raise exception
        'Não foi possível definir os finalistas.';
    end if;

    update public.draft_matches
    set
      home_member_id =
        v_final.home_member_id,

      away_member_id =
        v_final.away_member_id,

      updated_at =
        now()

    where id =
      v_final.id;

    perform
      public.simulate_draft_match(
        v_final.id
      );
  end if;

  /*
   * Confirma que alguma partida foi
   * finalizada antes de encerrar a sala.
   */
  select count(*)::integer
  into v_finished_match_count
  from public.draft_matches
    as finished_match
  where
    finished_match.room_id =
      p_room_id

    and finished_match.status =
      'FINISHED';

  if v_finished_match_count =
    0
  then
    raise exception
      'Nenhuma partida foi simulada.';
  end if;

  perform
    public.calculate_draft_championship_scores(
      p_room_id
    );

  update public.draft_rooms
  set
    status =
      'FINISHED',

    finished_at =
      now(),

    updated_at =
      now()

  where id =
    p_room_id;

  return true;
end;
$$;

revoke all
on function
  public.calculate_draft_championship_scores(
    uuid
  )
from public;

revoke all
on function
  public.start_draft_championship(
    uuid
  )
from public;

grant execute
on function
  public.start_draft_championship(
    uuid
  )
to authenticated;

commit;