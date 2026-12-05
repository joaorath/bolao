import {
  NextResponse,
} from "next/server";

import {
  buildQuestionPayload,
  QUIZ_QUESTION_COUNT,
  selectQuestionIds,
  shuffleItems,
} from "@/lib/quiz/server";

import {
  createAdminClient,
} from "@/lib/supabase/admin";

import {
  createClient,
} from "@/lib/supabase/server";

export const dynamic =
  "force-dynamic";

export const runtime =
  "nodejs";

export async function POST() {
  const sessionClient =
    await createClient();

  const {
    data: { user },
    error: userError,
  } =
    await sessionClient.auth
      .getUser();

  if (userError || !user) {
    return NextResponse.json(
      {
        error:
          "Entre na sua conta para jogar o quiz.",
      },
      {
        status: 401,
      },
    );
  }

  const admin =
    createAdminClient();

  try {
    const [
      rePaQuestions,
      otherClubQuestions,
      championshipQuestions,
    ] = await Promise.all([
      selectQuestionIds(
        admin,
        "RE_PA",
        2,
      ),

      selectQuestionIds(
        admin,
        "OTHER_CLUB",
        6,
      ),

      selectQuestionIds(
        admin,
        "CHAMPIONSHIP",
        2,
      ),
    ]);

    const questionIds =
      shuffleItems([
        ...rePaQuestions,
        ...otherClubQuestions,
        ...championshipQuestions,
      ]);

    if (
      questionIds.length !==
      QUIZ_QUESTION_COUNT
    ) {
      throw new Error(
        "Não foi possível montar uma partida completa.",
      );
    }

    await admin
      .from("quiz_attempts")
      .update({
        status: "ABANDONED",
      })
      .eq(
        "user_id",
        user.id,
      )
      .eq(
        "status",
        "IN_PROGRESS",
      );

    const {
      data: attempt,
      error: attemptError,
    } = await admin
      .from("quiz_attempts")
      .insert({
        user_id: user.id,
        status: "IN_PROGRESS",
        question_count:
          QUIZ_QUESTION_COUNT,
        answered_count: 0,
        correct_count: 0,
        score: 0,
      })
      .select(`
        id,
        started_at
      `)
      .single();

    if (
      attemptError ||
      !attempt
    ) {
      throw new Error(
        attemptError?.message ??
          "Não foi possível iniciar o quiz.",
      );
    }

    const attemptQuestions =
      questionIds.map(
        (
          questionId,
          index,
        ) => ({
          attempt_id:
            attempt.id,
          question_id:
            questionId,
          position:
            index + 1,
          presented_at:
            index === 0
              ? new Date()
                  .toISOString()
              : null,
        }),
      );

    const {
      error:
        questionsInsertError,
    } = await admin
      .from(
        "quiz_attempt_questions",
      )
      .insert(
        attemptQuestions,
      );

    if (
      questionsInsertError
    ) {
      await admin
        .from("quiz_attempts")
        .delete()
        .eq(
          "id",
          attempt.id,
        );

      throw new Error(
        questionsInsertError
          .message,
      );
    }

    const firstQuestion =
      await buildQuestionPayload(
        admin,
        questionIds[0],
        1,
      );

    return NextResponse.json({
      attemptId:
        attempt.id,
      startedAt:
        attempt.started_at,
      score: 0,
      answeredCount: 0,
      correctCount: 0,
      question:
        firstQuestion,
    });
  } catch (error) {
    console.error(
      "Erro ao iniciar quiz:",
      error,
    );

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Não foi possível iniciar o quiz.",
      },
      {
        status: 500,
      },
    );
  }
}