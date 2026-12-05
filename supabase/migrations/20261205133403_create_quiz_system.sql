create table public.quiz_questions (
  id uuid primary key
    default gen_random_uuid(),

  slug text not null unique,

  question_group text not null,

  club_slug text,

  prompt text not null,

  explanation text not null,

  difficulty text not null
    default 'EASY',

  source_label text not null,

  source_url text not null,

  is_active boolean not null
    default true,

  created_at timestamptz not null
    default now(),

  updated_at timestamptz not null
    default now(),

  constraint quiz_questions_slug_format_check
    check (
      slug ~
        '^[a-z0-9]+(?:-[a-z0-9]+)*$'
    ),

  constraint quiz_questions_group_check
    check (
      question_group in (
        'RE_PA',
        'OTHER_CLUB',
        'CHAMPIONSHIP'
      )
    ),

  constraint quiz_questions_club_check
    check (
      (
        question_group =
          'CHAMPIONSHIP'
        and club_slug is null
      )
      or
      (
        question_group in (
          'RE_PA',
          'OTHER_CLUB'
        )
        and club_slug is not null
      )
    ),

  constraint quiz_questions_difficulty_check
    check (
      difficulty in (
        'EASY',
        'MEDIUM',
        'HARD'
      )
    ),

  constraint quiz_questions_prompt_check
    check (
      char_length(
        trim(prompt)
      ) >= 10
    ),

  constraint quiz_questions_explanation_check
    check (
      char_length(
        trim(explanation)
      ) >= 10
    )
);

create table public.quiz_options (
  id uuid primary key
    default gen_random_uuid(),

  question_id uuid not null
    references public.quiz_questions(id)
    on delete cascade,

  option_text text not null,

  position smallint not null,

  is_correct boolean not null
    default false,

  created_at timestamptz not null
    default now(),

  constraint quiz_options_position_check
    check (
      position between 1 and 4
    ),

  constraint quiz_options_text_check
    check (
      char_length(
        trim(option_text)
      ) >= 1
    ),

  constraint quiz_options_question_position_key
    unique (
      question_id,
      position
    ),

  constraint quiz_options_question_text_key
    unique (
      question_id,
      option_text
    )
);

create table public.quiz_attempts (
  id uuid primary key
    default gen_random_uuid(),

  user_id uuid not null
    references auth.users(id)
    on delete cascade,

  status text not null
    default 'IN_PROGRESS',

  question_count smallint not null
    default 10,

  answered_count smallint not null
    default 0,

  correct_count smallint not null
    default 0,

  score integer not null
    default 0,

  duration_ms integer,

  started_at timestamptz not null
    default now(),

  completed_at timestamptz,

  created_at timestamptz not null
    default now(),

  updated_at timestamptz not null
    default now(),

  constraint quiz_attempts_status_check
    check (
      status in (
        'IN_PROGRESS',
        'COMPLETED',
        'ABANDONED'
      )
    ),

  constraint quiz_attempts_question_count_check
    check (
      question_count between 1 and 20
    ),

  constraint quiz_attempts_answered_count_check
    check (
      answered_count between
        0 and question_count
    ),

  constraint quiz_attempts_correct_count_check
    check (
      correct_count between
        0 and answered_count
    ),

  constraint quiz_attempts_score_check
    check (
      score >= 0
    ),

  constraint quiz_attempts_duration_check
    check (
      duration_ms is null
      or duration_ms >= 0
    ),

  constraint quiz_attempts_completion_check
    check (
      (
        status = 'COMPLETED'
        and completed_at is not null
        and answered_count =
          question_count
      )
      or
      (
        status <> 'COMPLETED'
      )
    )
);

create table public.quiz_attempt_questions (
  id uuid primary key
    default gen_random_uuid(),

  attempt_id uuid not null
    references public.quiz_attempts(id)
    on delete cascade,

  question_id uuid not null
    references public.quiz_questions(id)
    on delete restrict,

  position smallint not null,

  selected_option_id uuid
    references public.quiz_options(id)
    on delete set null,

  is_correct boolean,

  points_awarded integer not null
    default 0,

  presented_at timestamptz,

  answered_at timestamptz,

  created_at timestamptz not null
    default now(),

  updated_at timestamptz not null
    default now(),

  constraint quiz_attempt_questions_position_check
    check (
      position between 1 and 20
    ),

  constraint quiz_attempt_questions_points_check
    check (
      points_awarded >= 0
    ),

  constraint quiz_attempt_questions_answer_check
    check (
      (
        selected_option_id is null
        and answered_at is null
        and is_correct is null
        and points_awarded = 0
      )
      or
      (
        selected_option_id is not null
        and answered_at is not null
        and is_correct is not null
      )
    ),

  constraint quiz_attempt_questions_attempt_position_key
    unique (
      attempt_id,
      position
    ),

  constraint quiz_attempt_questions_attempt_question_key
    unique (
      attempt_id,
      question_id
    )
);

create index quiz_questions_active_group_idx
  on public.quiz_questions (
    is_active,
    question_group
  );

create index quiz_questions_club_idx
  on public.quiz_questions (
    club_slug
  )
  where club_slug is not null;

create index quiz_options_question_idx
  on public.quiz_options (
    question_id,
    position
  );

create index quiz_attempts_user_created_idx
  on public.quiz_attempts (
    user_id,
    created_at desc
  );

create index quiz_attempts_ranking_idx
  on public.quiz_attempts (
    score desc,
    duration_ms asc,
    completed_at asc
  )
  where status = 'COMPLETED';

create index quiz_attempt_questions_attempt_idx
  on public.quiz_attempt_questions (
    attempt_id,
    position
  );

create or replace function
  public.set_quiz_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();

  return new;
end;
$$;

create trigger
  set_quiz_questions_updated_at
before update
  on public.quiz_questions
for each row
execute function
  public.set_quiz_updated_at();

create trigger
  set_quiz_attempts_updated_at
before update
  on public.quiz_attempts
for each row
execute function
  public.set_quiz_updated_at();

create trigger
  set_quiz_attempt_questions_updated_at
before update
  on public.quiz_attempt_questions
for each row
execute function
  public.set_quiz_updated_at();

alter table
  public.quiz_questions
enable row level security;

alter table
  public.quiz_options
enable row level security;

alter table
  public.quiz_attempts
enable row level security;

alter table
  public.quiz_attempt_questions
enable row level security;

comment on table
  public.quiz_questions
is
  'Perguntas verificadas do quiz do Campeonato Paraense.';

comment on table
  public.quiz_options
is
  'Alternativas das perguntas. As respostas corretas são acessadas somente pelo servidor.';

comment on table
  public.quiz_attempts
is
  'Partidas de quiz iniciadas pelos usuários.';

comment on table
  public.quiz_attempt_questions
is
  'Perguntas sorteadas e respostas registradas em cada partida de quiz.';