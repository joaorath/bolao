begin;

/*
 * Simula uma partida individual.
 *
 * O resultado considera:
 * - overall médio;
 * - compatibilidade tática;
 * - estilo de jogo;
 * - mentalidade;
 * - variação aleatória.
 *
 * A partida usa simulation_seed, portanto
 * nunca será simulada novamente depois de
 * finalizada.
 */
create or replace function
  public.simulate_draft_match(
    p_match_id uuid
  )
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_match
    public.draft_matches%rowtype;

  v_home
    public.draft_room_members%rowtype;

  v_away
    public.draft_room_members%rowtype;

  v_home_strength numeric;
  v_away_strength numeric;
  v_strength_difference numeric;

  v_home_goals integer := 0;
  v_away_goals integer := 0;

  v_home_shots integer;
  v_away_shots integer;

  v_home_possession integer;

  v_home_style_bonus integer := 0;
  v_away_style_bonus integer := 0;

  v_home_player_id uuid;
  v_away_player_id uuid;

  v_player_name text;
  v_home_name text;
  v_away_name text;

  v_minute integer;
  v_iteration integer;

  v_winner_id uuid;
begin
  select selected_match.*
  into v_match
  from public.draft_matches
    as selected_match
  where selected_match.id =
    p_match_id
  for update;

  if not found then
    raise exception
      'Partida não encontrada.';
  end if;

  /*
   * Impede uma nova simulação e mantém
   * o resultado oficial já registrado.
   */
  if v_match.status =
    'FINISHED'
  then
    return
      v_match.winner_member_id;
  end if;

  if
    v_match.home_member_id
      is null
    or
    v_match.away_member_id
      is null
  then
    raise exception
      'Os participantes da partida ainda não foram definidos.';
  end if;

  select member.*
  into v_home
  from public.draft_room_members
    as member
  where member.id =
    v_match.home_member_id;

  if not found then
    raise exception
      'Mandante não encontrado.';
  end if;

  select member.*
  into v_away
  from public.draft_room_members
    as member
  where member.id =
    v_match.away_member_id;

  if not found then
    raise exception
      'Visitante não encontrado.';
  end if;

  v_home_name :=
    coalesce(
      v_home.selected_team_name,
      v_home.bot_name,
      'Mandante'
    );

  v_away_name :=
    coalesce(
      v_away.selected_team_name,
      v_away.bot_name,
      'Visitante'
    );

  v_home_strength :=
    public.draft_member_match_strength(
      v_match.room_id,
      v_home.id
    );

  v_away_strength :=
    public.draft_member_match_strength(
      v_match.room_id,
      v_away.id
    );

  v_strength_difference :=
    v_home_strength -
    v_away_strength;

  /*
   * Toque de bola influencia posse.
   * Jogo direto aumenta levemente
   * o potencial ofensivo.
   */
  if v_home.play_style =
    'POSSESSION'
  then
    v_home_style_bonus := 4;

  elsif v_home.play_style =
    'DIRECT_PLAY'
  then
    v_home_style_bonus := 2;
  end if;

  if v_away.play_style =
    'POSSESSION'
  then
    v_away_style_bonus := 4;

  elsif v_away.play_style =
    'DIRECT_PLAY'
  then
    v_away_style_bonus := 2;
  end if;

  /*
   * Define a sequência aleatória desta
   * partida usando simulation_seed.
   */
  perform setseed(
    greatest(
      -1,
      least(
        1,
        (
          (
            v_match.simulation_seed
              % 2000000
          )::double precision
          / 1000000
        ) - 1
      )
    )
  );

  /*
   * Gols-base.
   *
   * Mesmo um time inferior ainda pode
   * ganhar, mas a diferença de força
   * altera as probabilidades.
   */
  v_home_goals :=
    floor(
      random() * 3
    )::integer;

  v_away_goals :=
    floor(
      random() * 3
    )::integer;

  if random() <
    greatest(
      0.12,
      least(
        0.72,
        0.36 +
          v_strength_difference
            / 100
      )
    )
  then
    v_home_goals :=
      v_home_goals + 1;
  end if;

  if random() <
    greatest(
      0.12,
      least(
        0.72,
        0.36 -
          v_strength_difference
            / 100
      )
    )
  then
    v_away_goals :=
      v_away_goals + 1;
  end if;

  /*
   * Mentalidades alteram as chances,
   * mas não determinam o resultado.
   */
  if
    v_home.mentality =
      'ATTACKING'
    and random() < 0.22
  then
    v_home_goals :=
      v_home_goals + 1;
  end if;

  if
    v_away.mentality =
      'ATTACKING'
    and random() < 0.22
  then
    v_away_goals :=
      v_away_goals + 1;
  end if;

  if
    v_home.mentality =
      'DEFENSIVE'
    and v_away_goals > 0
    and random() < 0.20
  then
    v_away_goals :=
      v_away_goals - 1;
  end if;

  if
    v_away.mentality =
      'DEFENSIVE'
    and v_home_goals > 0
    and random() < 0.20
  then
    v_home_goals :=
      v_home_goals - 1;
  end if;

  v_home_goals :=
    least(
      6,
      greatest(
        0,
        v_home_goals
      )
    );

  v_away_goals :=
    least(
      6,
      greatest(
        0,
        v_away_goals
      )
    );

  /*
   * Finalizações.
   */
  v_home_shots :=
    greatest(
      v_home_goals,
      5 +
        floor(
          random() * 7
        )::integer
        +
        round(
          greatest(
            -2,
            least(
              3,
              v_strength_difference
                / 8
            )
          )
        )::integer
    );

  v_away_shots :=
    greatest(
      v_away_goals,
      5 +
        floor(
          random() * 7
        )::integer
        +
        round(
          greatest(
            -2,
            least(
              3,
              -v_strength_difference
                / 8
            )
          )
        )::integer
    );

  /*
   * Posse de bola limitada entre
   * 35% e 65%.
   */
  v_home_possession :=
    greatest(
      35,
      least(
        65,
        50
        +
        round(
          v_strength_difference
            / 4
        )::integer
        +
        v_home_style_bonus
        -
        v_away_style_bonus
        +
        floor(
          random() * 9
        )::integer
        - 4
      )
    );

  /*
   * Marca a partida como iniciada.
   */
  update public.draft_matches
  set
    status = 'LIVE',
    started_at =
      coalesce(
        started_at,
        now()
      ),
    updated_at = now()
  where id =
    v_match.id;

  delete from
    public.draft_match_events
  where match_id =
    v_match.id;

  /*
   * Início da partida.
   */
  insert into
    public.draft_match_events (
      room_id,
      match_id,
      match_minute,
      event_type,
      description
    )
  values (
    v_match.room_id,
    v_match.id,
    0,
    'KICKOFF',
    format(
      'Começa o jogo entre %s e %s!',
      v_home_name,
      v_away_name
    )
  );

  /*
   * Chances do mandante que
   * não terminaram em gol.
   */
  for v_iteration in
    1..least(
      4,
      greatest(
        0,
        v_home_shots -
          v_home_goals
      )
    )
  loop
    v_minute :=
      3 +
      floor(
        random() * 84
      )::integer;

    v_home_player_id :=
      public.draft_random_lineup_player(
        v_match.room_id,
        v_home.id,
        true
      );

    select player.name
    into v_player_name
    from public.draft_players
      as player
    where player.id =
      v_home_player_id;

    if random() < 0.45 then
      insert into
        public.draft_match_events (
          room_id,
          match_id,
          match_minute,
          event_type,
          member_id,
          player_id,
          description
        )
      values (
        v_match.room_id,
        v_match.id,
        v_minute,
        'SAVE',
        v_home.id,
        v_home_player_id,
        format(
          '%s finaliza e o goleiro faz a defesa.',
          coalesce(
            v_player_name,
            v_home_name
          )
        )
      );

    else
      insert into
        public.draft_match_events (
          room_id,
          match_id,
          match_minute,
          event_type,
          member_id,
          player_id,
          description
        )
      values (
        v_match.room_id,
        v_match.id,
        v_minute,
        'SHOT',
        v_home.id,
        v_home_player_id,
        format(
          '%s arrisca, mas a bola vai para fora.',
          coalesce(
            v_player_name,
            v_home_name
          )
        )
      );
    end if;
  end loop;

  /*
   * Chances do visitante que
   * não terminaram em gol.
   */
  for v_iteration in
    1..least(
      4,
      greatest(
        0,
        v_away_shots -
          v_away_goals
      )
    )
  loop
    v_minute :=
      3 +
      floor(
        random() * 84
      )::integer;

    v_away_player_id :=
      public.draft_random_lineup_player(
        v_match.room_id,
        v_away.id,
        true
      );

    select player.name
    into v_player_name
    from public.draft_players
      as player
    where player.id =
      v_away_player_id;

    if random() < 0.45 then
      insert into
        public.draft_match_events (
          room_id,
          match_id,
          match_minute,
          event_type,
          member_id,
          player_id,
          description
        )
      values (
        v_match.room_id,
        v_match.id,
        v_minute,
        'SAVE',
        v_away.id,
        v_away_player_id,
        format(
          '%s finaliza e o goleiro faz a defesa.',
          coalesce(
            v_player_name,
            v_away_name
          )
        )
      );

    else
      insert into
        public.draft_match_events (
          room_id,
          match_id,
          match_minute,
          event_type,
          member_id,
          player_id,
          description
        )
      values (
        v_match.room_id,
        v_match.id,
        v_minute,
        'SHOT',
        v_away.id,
        v_away_player_id,
        format(
          '%s chuta com perigo, mas não acerta o gol.',
          coalesce(
            v_player_name,
            v_away_name
          )
        )
      );
    end if;
  end loop;

  /*
   * Gols do mandante.
   */
  for v_iteration in
    1..v_home_goals
  loop
    v_minute :=
      4 +
      floor(
        random() * 84
      )::integer;

    v_home_player_id :=
      public.draft_random_lineup_player(
        v_match.room_id,
        v_home.id,
        true
      );

    select player.name
    into v_player_name
    from public.draft_players
      as player
    where player.id =
      v_home_player_id;

    insert into
      public.draft_match_events (
        room_id,
        match_id,
        match_minute,
        event_type,
        member_id,
        player_id,
        description
      )
    values (
      v_match.room_id,
      v_match.id,
      v_minute,
      'GOAL',
      v_home.id,
      v_home_player_id,
      format(
        'Gol de %s para %s!',
        coalesce(
          v_player_name,
          'um jogador'
        ),
        v_home_name
      )
    );
  end loop;

  /*
   * Gols do visitante.
   */
  for v_iteration in
    1..v_away_goals
  loop
    v_minute :=
      4 +
      floor(
        random() * 84
      )::integer;

    v_away_player_id :=
      public.draft_random_lineup_player(
        v_match.room_id,
        v_away.id,
        true
      );

    select player.name
    into v_player_name
    from public.draft_players
      as player
    where player.id =
      v_away_player_id;

    insert into
      public.draft_match_events (
        room_id,
        match_id,
        match_minute,
        event_type,
        member_id,
        player_id,
        description
      )
    values (
      v_match.room_id,
      v_match.id,
      v_minute,
      'GOAL',
      v_away.id,
      v_away_player_id,
      format(
        'Gol de %s para %s!',
        coalesce(
          v_player_name,
          'um jogador'
        ),
        v_away_name
      )
    );
  end loop;

  insert into
    public.draft_match_events (
      room_id,
      match_id,
      match_minute,
      event_type,
      description
    )
  values (
    v_match.room_id,
    v_match.id,
    45,
    'HALFTIME',
    'Fim do primeiro tempo.'
  );

  /*
   * Define o vencedor.
   */
  if
    v_home_goals >
      v_away_goals
  then
    v_winner_id :=
      v_home.id;

  elsif
    v_away_goals >
      v_home_goals
  then
    v_winner_id :=
      v_away.id;

  elsif
    v_match.stage in (
      'SEMIFINAL',
      'FINAL'
    )
  then
    if random() <
      greatest(
        0.25,
        least(
          0.75,
          0.5 +
            v_strength_difference
              / 100
        )
      )
    then
      v_winner_id :=
        v_home.id;
    else
      v_winner_id :=
        v_away.id;
    end if;

  else
    v_winner_id :=
      null;
  end if;

  /*
   * Fim do tempo normal.
   */
  insert into
    public.draft_match_events (
      room_id,
      match_id,
      match_minute,
      event_type,
      description,
      home_score,
      away_score
    )
  values (
    v_match.room_id,
    v_match.id,
    90,
    'FULLTIME',
    format(
      'Fim de jogo: %s %s x %s %s.',
      v_home_name,
      v_home_goals,
      v_away_goals,
      v_away_name
    ),
    v_home_goals,
    v_away_goals
  );

  /*
   * Desempate por pênaltis no mata-mata.
   */
  if
    v_home_goals =
      v_away_goals
    and v_match.stage in (
      'SEMIFINAL',
      'FINAL'
    )
  then
    insert into
      public.draft_match_events (
        room_id,
        match_id,
        match_minute,
        event_type,
        member_id,
        description,
        home_score,
        away_score
      )
    values (
      v_match.room_id,
      v_match.id,
      91,
      'PENALTIES',
      v_winner_id,
      format(
        '%s vence a disputa de pênaltis!',
        case
          when
            v_winner_id =
              v_home.id
          then v_home_name
          else v_away_name
        end
      ),
      v_home_goals,
      v_away_goals
    );
  end if;

  /*
   * Calcula o placar exibido em cada
   * evento da linha do tempo.
   */
  update
    public.draft_match_events
      as current_event
  set
    home_score = (
      select
        count(*)::smallint
      from
        public.draft_match_events
          as goal_event
      where
        goal_event.match_id =
          current_event.match_id
        and goal_event.event_type =
          'GOAL'
        and goal_event.member_id =
          v_home.id
        and (
          goal_event.match_minute <
            current_event.match_minute
          or (
            goal_event.match_minute =
              current_event.match_minute
            and goal_event.event_order <=
              current_event.event_order
          )
        )
    ),

    away_score = (
      select
        count(*)::smallint
      from
        public.draft_match_events
          as goal_event
      where
        goal_event.match_id =
          current_event.match_id
        and goal_event.event_type =
          'GOAL'
        and goal_event.member_id =
          v_away.id
        and (
          goal_event.match_minute <
            current_event.match_minute
          or (
            goal_event.match_minute =
              current_event.match_minute
            and goal_event.event_order <=
              current_event.event_order
          )
        )
    )

  where
    current_event.match_id =
      v_match.id
    and current_event.event_type <>
      'PENALTIES';

  /*
   * Finaliza oficialmente a partida.
   */
  update public.draft_matches
  set
    status = 'FINISHED',

    home_score =
      v_home_goals,

    away_score =
      v_away_goals,

    home_shots =
      v_home_shots,

    away_shots =
      v_away_shots,

    home_possession =
      v_home_possession,

    away_possession =
      100 -
      v_home_possession,

    winner_member_id =
      v_winner_id,

    decided_by =
      case
        when
          v_home_goals =
            v_away_goals
          and stage in (
            'SEMIFINAL',
            'FINAL'
          )
        then 'PENALTIES'
        else 'REGULAR'
      end,

    started_at =
      coalesce(
        started_at,
        now()
      ),

    finished_at =
      now(),

    updated_at =
      now()

  where id =
    v_match.id;

  return
    v_winner_id;
end;
$$;

revoke all
on function
  public.simulate_draft_match(
    uuid
  )
from public;

commit;