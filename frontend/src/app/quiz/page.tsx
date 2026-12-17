"use client";

import Link from "next/link";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

type QuizQuestion = {
  id: string;
  position: number;
  prompt: string;
  difficulty: string;
  clubSlug: string | null;
  totalQuestions: number;
  options: Array<{
    id: string;
    text: string;
  }>;
};

type StartQuizResponse = {
  attemptId?: string;
  startedAt?: string;
  score?: number;
  answeredCount?: number;
  correctCount?: number;
  question?: QuizQuestion;
  error?: string;
};

type AnswerQuizResponse = {
  correct?: boolean;
  correctOptionId?: string;
  explanation?: string;
  pointsAwarded?: number;
  score?: number;
  answeredCount?: number;
  correctCount?: number;
  completed?: boolean;
  durationMs?: number | null;
  nextQuestion?: QuizQuestion | null;
  error?: string;
};

type RankingEntry = {
  position: number;
  userId: string;
  displayName: string;
  bestScore: number;
  bestDurationMs: number;
  totalCorrect: number;
  attempts: number;
};

type RankingResponse = {
  ranking?: RankingEntry[];
  currentUser?: RankingEntry | null;
  error?: string;
};

type FeedbackState = {
  correct: boolean;
  correctOptionId: string;
  explanation: string;
  pointsAwarded: number;
  completed: boolean;
};

type QuizPhase =
  | "idle"
  | "playing"
  | "finished";

function formatDuration(
  durationMs: number,
) {
  if (
    !Number.isFinite(
      durationMs,
    ) ||
    durationMs < 0
  ) {
    return "—";
  }

  const totalSeconds =
    Math.floor(
      durationMs / 1000,
    );

  const minutes =
    Math.floor(
      totalSeconds / 60,
    );

  const seconds =
    totalSeconds % 60;

  if (minutes === 0) {
    return `${seconds}s`;
  }

  return `${minutes}min ${String(
    seconds,
  ).padStart(2, "0")}s`;
}

function getDifficultyLabel(
  difficulty: string,
) {
  if (difficulty === "HARD") {
    return "Difícil";
  }

  if (
    difficulty === "MEDIUM"
  ) {
    return "Média";
  }

  return "Fácil";
}

function getDifficultyStyle(
  difficulty: string,
) {
  if (difficulty === "HARD") {
    return "border-red-400/30 bg-red-400/10 text-red-300";
  }

  if (
    difficulty === "MEDIUM"
  ) {
    return "border-amber-400/30 bg-amber-400/10 text-amber-300";
  }

  return "border-emerald-400/30 bg-emerald-400/10 text-emerald-300";
}

export default function QuizPage() {
  const [phase, setPhase] =
    useState<QuizPhase>("idle");

  const [
    attemptId,
    setAttemptId,
  ] = useState("");

  const [
    question,
    setQuestion,
  ] =
    useState<QuizQuestion | null>(
      null,
    );

  const [
    nextQuestion,
    setNextQuestion,
  ] =
    useState<QuizQuestion | null>(
      null,
    );

  const [
    selectedOptionId,
    setSelectedOptionId,
  ] = useState("");

  const [
    feedback,
    setFeedback,
  ] =
    useState<FeedbackState | null>(
      null,
    );

  const [score, setScore] =
    useState(0);

  const [
    answeredCount,
    setAnsweredCount,
  ] = useState(0);

  const [
    correctCount,
    setCorrectCount,
  ] = useState(0);

  const [
    finalDurationMs,
    setFinalDurationMs,
  ] = useState<
    number | null
  >(null);

  const [
    ranking,
    setRanking,
  ] = useState<RankingEntry[]>(
    [],
  );

  const [
    currentUserRanking,
    setCurrentUserRanking,
  ] =
    useState<RankingEntry | null>(
      null,
    );

  const [
    starting,
    setStarting,
  ] = useState(false);

  const [
    answering,
    setAnswering,
  ] = useState(false);

  const [
    rankingLoading,
    setRankingLoading,
  ] = useState(true);

  const [
    errorMessage,
    setErrorMessage,
  ] = useState("");

  const loadRanking =
    useCallback(async () => {
      setRankingLoading(true);

      try {
        const response =
          await fetch(
            "/api/quiz/ranking",
            {
              method: "GET",
              cache: "no-store",
            },
          );

        const body =
          (await response.json()) as
            RankingResponse;

        if (!response.ok) {
          throw new Error(
            body.error ??
              "Não foi possível carregar o ranking.",
          );
        }

        setRanking(
          body.ranking ?? [],
        );

        setCurrentUserRanking(
          body.currentUser ??
            null,
        );
      } catch (error) {
        console.error(
          "Erro ao carregar ranking:",
          error,
        );
      } finally {
        setRankingLoading(
          false,
        );
      }
    }, []);

  useEffect(() => {
    void loadRanking();
  }, [loadRanking]);

  async function startQuiz() {
    setStarting(true);
    setErrorMessage("");
    setFeedback(null);
    setSelectedOptionId("");
    setFinalDurationMs(null);

    try {
      const response =
        await fetch(
          "/api/quiz/start",
          {
            method: "POST",
          },
        );

      const body =
        (await response.json()) as
          StartQuizResponse;

      if (
        !response.ok ||
        !body.attemptId ||
        !body.question
      ) {
        throw new Error(
          body.error ??
            "Não foi possível iniciar o quiz.",
        );
      }

      setAttemptId(
        body.attemptId,
      );

      setQuestion(
        body.question,
      );

      setNextQuestion(null);

      setScore(
        body.score ?? 0,
      );

      setAnsweredCount(
        body.answeredCount ?? 0,
      );

      setCorrectCount(
        body.correctCount ?? 0,
      );

      setPhase("playing");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Não foi possível iniciar o quiz.",
      );
    } finally {
      setStarting(false);
    }
  }

  async function answerQuestion(
    optionId: string,
  ) {
    if (
      !question ||
      !attemptId ||
      answering ||
      feedback
    ) {
      return;
    }

    setAnswering(true);
    setErrorMessage("");
    setSelectedOptionId(
      optionId,
    );

    try {
      const response =
        await fetch(
          "/api/quiz/answer",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              attemptId,
              questionId:
                question.id,
              optionId,
            }),
          },
        );

      const body =
        (await response.json()) as
          AnswerQuizResponse;

      if (
        !response.ok ||
        typeof body.correct !==
          "boolean" ||
        !body.correctOptionId ||
        !body.explanation
      ) {
        throw new Error(
          body.error ??
            "Não foi possível registrar a resposta.",
        );
      }

      setScore(
        body.score ?? score,
      );

      setAnsweredCount(
        body.answeredCount ??
          answeredCount,
      );

      setCorrectCount(
        body.correctCount ??
          correctCount,
      );

      setNextQuestion(
        body.nextQuestion ??
          null,
      );

      if (
        typeof body.durationMs ===
        "number"
      ) {
        setFinalDurationMs(
          body.durationMs,
        );
      }

      setFeedback({
        correct:
          body.correct,
        correctOptionId:
          body.correctOptionId,
        explanation:
          body.explanation,
        pointsAwarded:
          body.pointsAwarded ??
          0,
        completed:
          Boolean(
            body.completed,
          ),
      });
    } catch (error) {
      setSelectedOptionId("");

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Não foi possível registrar a resposta.",
      );
    } finally {
      setAnswering(false);
    }
  }

  function continueQuiz() {
    if (!feedback) {
      return;
    }

    if (feedback.completed) {
      setPhase("finished");
      setQuestion(null);
      setNextQuestion(null);
      setFeedback(null);
      setSelectedOptionId("");

      void loadRanking();

      return;
    }

    if (!nextQuestion) {
      setErrorMessage(
        "A próxima pergunta não foi carregada.",
      );

      return;
    }

    setQuestion(
      nextQuestion,
    );

    setNextQuestion(null);
    setFeedback(null);
    setSelectedOptionId("");
    setErrorMessage("");
  }

  const progressPercentage =
    question
      ? Math.round(
          (
            (
              question.position -
              1
            ) /
            question
              .totalQuestions
          ) *
            100,
        )
      : phase === "finished"
        ? 100
        : 0;

  return (
    <main className="mx-auto max-w-6xl">
      {phase !== "playing" && (
        <Link
          href="/arena"
          className="inline-flex items-center gap-2 text-sm font-bold text-brand-secondary transition hover:text-brand-secondary-hover"
        >
          <span aria-hidden="true">
            ←
          </span>

          Voltar para a Arena
        </Link>
      )}

      <header
        className={
          phase !== "playing"
            ? "mt-6"
            : ""
        }
      >
        <span className="text-xs font-extrabold tracking-[0.2em] text-brand-primary">
          FUTEBOL PARAENSE
        </span>

        <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">
          Quiz Charqueons
        </h1>

        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-400 sm:text-base">
          Teste seus conhecimentos
          sobre os clubes e a
          história do Campeonato
          Paraense.
        </p>
      </header>

      {errorMessage && (
        <div className="mt-6 rounded-xl border border-red-400/30 bg-red-400/10 p-4 text-sm text-red-300">
          {errorMessage}
        </div>
      )}

      {phase === "idle" && (
        <section className="mt-8 overflow-hidden rounded-3xl border border-slate-800 liquid-glass">
          <div className="grid lg:grid-cols-[1.3fr_0.7fr]">
            <div className="p-6 sm:p-9">
              <span className="inline-flex rounded-full border border-brand-primary/30 bg-brand-primary/10 px-3 py-1 text-xs font-extrabold text-brand-primary">
                10 PERGUNTAS
              </span>

              <h2 className="mt-5 text-2xl font-extrabold sm:text-3xl">
                Você conhece o
                Parazão?
              </h2>

              <p className="mt-3 max-w-xl leading-7 text-slate-400">
                Cada resposta correta
                vale 100 pontos. O
                menor tempo é usado
                como critério de
                desempate no ranking.
              </p>

              <div className="mt-7 grid gap-3 sm:grid-cols-3">
                <QuizRule
                  value="2"
                  label="Remo e Paysandu"
                />

                <QuizRule
                  value="6"
                  label="Outros clubes"
                />

                <QuizRule
                  value="2"
                  label="Parazão"
                />
              </div>

              <button
                type="button"
                disabled={starting}
                onClick={() => {
                  void startQuiz();
                }}
                className="mt-8 w-full rounded-xl bg-brand-primary px-6 py-3.5 font-extrabold text-white transition hover:bg-brand-primary-hover disabled:cursor-wait disabled:opacity-60 sm:w-auto"
              >
                {starting
                  ? "Preparando perguntas..."
                  : "Começar quiz"}
              </button>
            </div>

            <div className="flex min-h-64 items-center justify-center border-t border-slate-800 bg-slate-950/30 p-8 lg:border-l lg:border-t-0">
              <div className="text-center">
                <span className="text-7xl">
                  🧠
                </span>

                <strong className="mt-5 block text-xl">
                  1.000 pontos
                </strong>

                <span className="mt-1 block text-sm text-slate-500">
                  Pontuação máxima
                </span>
              </div>
            </div>
          </div>
        </section>
      )}

      {phase === "playing" &&
        question && (
          <section className="mt-8 rounded-3xl border border-slate-800 liquid-glass p-5 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Pergunta{" "}
                  {question.position} de{" "}
                  {
                    question.totalQuestions
                  }
                </span>

                <div className="mt-2 flex flex-wrap gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-1 text-[10px] font-extrabold uppercase ${getDifficultyStyle(
                      question.difficulty,
                    )}`}
                  >
                    {getDifficultyLabel(
                      question.difficulty,
                    )}
                  </span>
                </div>
              </div>

              <div className="text-right">
                <span className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                  Pontuação
                </span>

                <strong className="mt-1 block text-2xl text-brand-primary">
                  {score}
                </strong>
              </div>
            </div>

            <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-brand-primary transition-all duration-500"
                style={{
                  width: `${progressPercentage}%`,
                }}
              />
            </div>

            <h2 className="mt-8 text-xl font-extrabold leading-8 sm:text-2xl">
              {question.prompt}
            </h2>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              {question.options.map(
                (
                  option,
                  index,
                ) => {
                  const isSelected =
                    selectedOptionId ===
                    option.id;

                  const isCorrectOption =
                    feedback
                      ?.correctOptionId ===
                    option.id;

                  let optionStyle =
                    "border-slate-700 bg-slate-950/30 text-slate-200 hover:border-brand-primary/60 hover:bg-brand-primary/5";

                  if (
                    feedback &&
                    isCorrectOption
                  ) {
                    optionStyle =
                      "border-emerald-400 bg-emerald-400/10 text-emerald-200";
                  } else if (
                    feedback &&
                    isSelected &&
                    !feedback.correct
                  ) {
                    optionStyle =
                      "border-red-400 bg-red-400/10 text-red-200";
                  }

                  return (
                    <button
                      key={option.id}
                      type="button"
                      disabled={
                        answering ||
                        Boolean(
                          feedback,
                        )
                      }
                      onClick={() => {
                        void answerQuestion(
                          option.id,
                        );
                      }}
                      className={`flex min-h-20 items-center gap-4 rounded-2xl border p-4 text-left font-bold transition disabled:cursor-default ${optionStyle}`}
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-current/20 text-sm">
                        {
                          ["A", "B", "C", "D"][
                            index
                          ]
                        }
                      </span>

                      <span>
                        {option.text}
                      </span>
                    </button>
                  );
                },
              )}
            </div>

            {answering && (
              <p className="mt-5 text-sm text-slate-400">
                Conferindo resposta...
              </p>
            )}

            {feedback && (
              <div
                className={`mt-6 rounded-2xl border p-5 ${
                  feedback.correct
                    ? "border-emerald-400/30 bg-emerald-400/10"
                    : "border-red-400/30 bg-red-400/10"
                }`}
              >
                <strong
                  className={
                    feedback.correct
                      ? "text-emerald-300"
                      : "text-red-300"
                  }
                >
                  {feedback.correct
                    ? `Resposta correta! +${feedback.pointsAwarded} pontos`
                    : "Resposta incorreta"}
                </strong>

                <p className="mt-2 text-sm leading-6 text-slate-300">
                  {
                    feedback.explanation
                  }
                </p>

                <button
                  type="button"
                  onClick={
                    continueQuiz
                  }
                  className="mt-5 w-full rounded-xl bg-brand-primary px-5 py-3 font-extrabold text-slate-950 transition hover:bg-brand-primary-hover sm:w-auto"
                >
                  {feedback.completed
                    ? "Ver resultado"
                    : "Próxima pergunta"}
                </button>
              </div>
            )}
          </section>
        )}

      {phase === "finished" && (
        <section className="mt-8 rounded-3xl border border-brand-primary/30 liquid-glass p-6 text-center sm:p-10">
          <span className="text-6xl">
            🏆
          </span>

          <span className="mt-5 block text-xs font-extrabold uppercase tracking-[0.2em] text-brand-primary">
            Quiz concluído
          </span>

          <h2 className="mt-3 text-3xl font-extrabold">
            {score} pontos
          </h2>

          <p className="mt-2 text-slate-400">
            Você acertou{" "}
            <strong className="text-white">
              {correctCount}
            </strong>{" "}
            de 10 perguntas.
          </p>

          <div className="mx-auto mt-7 grid max-w-2xl gap-3 sm:grid-cols-3">
            <ResultCard
              label="Pontuação"
              value={String(score)}
            />

            <ResultCard
              label="Acertos"
              value={`${correctCount}/10`}
            />

            <ResultCard
              label="Tempo"
              value={
                finalDurationMs !==
                null
                  ? formatDuration(
                      finalDurationMs,
                    )
                  : "—"
              }
            />
          </div>

          <button
            type="button"
            disabled={starting}
            onClick={() => {
              void startQuiz();
            }}
            className="mt-8 rounded-xl bg-brand-primary px-6 py-3.5 font-extrabold text-slate-950 transition hover:bg-brand-primary-hover disabled:opacity-60"
          >
            {starting
              ? "Preparando..."
              : "Jogar novamente"}
          </button>
        </section>
      )}

      {phase !== "playing" && (
        <section className="mt-10">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-xs font-extrabold tracking-[0.2em] text-brand-primary">
                CLASSIFICAÇÃO
              </span>

              <h2 className="mt-2 text-2xl font-extrabold">
                Ranking do quiz
              </h2>
            </div>

            {currentUserRanking && (
              <span className="text-sm text-slate-400">
                Sua posição:{" "}
                <strong className="text-brand-primary">
                  #
                  {
                    currentUserRanking.position
                  }
                </strong>
              </span>
            )}
          </div>

          <div className="mt-5 overflow-hidden rounded-2xl border border-slate-800 liquid-glass">
            {rankingLoading ? (
              <p className="p-6 text-sm text-slate-400">
                Carregando ranking...
              </p>
            ) : ranking.length ===
              0 ? (
              <div className="p-8 text-center">
                <span className="text-4xl">
                  🧠
                </span>

                <p className="mt-3 font-bold">
                  O ranking ainda está
                  vazio.
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Complete o primeiro
                  quiz e inaugure a
                  classificação.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left">
                  <thead className="border-b border-slate-800 bg-slate-950/30 text-xs uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-5 py-4">
                        Posição
                      </th>

                      <th className="px-5 py-4">
                        Participante
                      </th>

                      <th className="px-5 py-4">
                        Melhor
                      </th>

                      <th className="px-5 py-4">
                        Tempo
                      </th>

                      <th className="px-5 py-4">
                        Acertos
                      </th>

                      <th className="px-5 py-4">
                        Jogos
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {ranking.map(
                      (entry) => (
                        <tr
                          key={
                            entry.userId
                          }
                          className={`border-b border-slate-800/70 last:border-0 ${
                            entry.userId ===
                            currentUserRanking
                              ?.userId
                              ? "bg-brand-primary/5"
                              : ""
                          }`}
                        >
                          <td className="px-5 py-4 font-extrabold text-brand-primary">
                            #
                            {
                              entry.position
                            }
                          </td>

                          <td className="px-5 py-4 font-bold">
                            {
                              entry.displayName
                            }
                          </td>

                          <td className="px-5 py-4">
                            {
                              entry.bestScore
                            }
                          </td>

                          <td className="px-5 py-4 text-slate-400">
                            {formatDuration(
                              entry.bestDurationMs,
                            )}
                          </td>

                          <td className="px-5 py-4 text-slate-400">
                            {
                              entry.totalCorrect
                            }
                          </td>

                          <td className="px-5 py-4 text-slate-400">
                            {
                              entry.attempts
                            }
                          </td>
                        </tr>
                      ),
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}
    </main>
  );
}

function QuizRule({
  value,
  label,
}: {
  value: string;
  label: string;
}) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/30 p-4">
      <strong className="block text-2xl text-brand-primary">
        {value}
      </strong>

      <span className="mt-1 block text-xs text-slate-400">
        {label}
      </span>
    </div>
  );
}

function ResultCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/30 p-4">
      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
        {label}
      </span>

      <strong className="mt-2 block text-lg">
        {value}
      </strong>
    </div>
  );
}