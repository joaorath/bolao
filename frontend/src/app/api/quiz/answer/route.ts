import {
  NextResponse,
} from "next/server";

import {
  buildQuestionPayload,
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

type AnswerRequest = {
  attemptId?: string;
  questionId?: string;
  optionId?: string;
};

export async function POST(
  request: Request,
) {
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
          "Entre na sua conta para responder.",
      },
      {
        status: 401,
      },
    );
  }

  let body: AnswerRequest;

  try {
    body =
      (await request.json()) as
        AnswerRequest;
  } catch {
    return NextResponse.json(
      {
        error:
          "Os dados da resposta são inválidos.",
      },
      {
        status: 400,
      },
    );
  }

  const attemptId =
    body.attemptId?.trim();

  const questionId =
    body.questionId?.trim();

  const optionId =
    body.optionId?.trim();

  if (
    !attemptId ||
    !questionId ||
    !optionId
  ) {
    return NextResponse.json(
      {
        error:
          "Tentativa, pergunta e alternativa são obrigatórias.",
      },
      {
        status: 400,
      },
    );
  }

  const admin =
    createAdminClient();

  try {
    const {
      data: attempt,
      error: attemptError,
    } = await admin
      .from("quiz_attempts")
      .select(`
        id,
        status,
        user_id,
        started_at,
        question_count
      `)
      .eq("id", attemptId)
      .eq(
        "user_id",
        user.id,
      )
      .maybeSingle();

    if (
      attemptError ||
      !attempt
    ) {
      return NextResponse.json(
        {
          error:
            "Esta tentativa não foi encontrada.",
        },
        {
          status: 404,
        },
      );
    }

    if (
      attempt.status !==
      "IN_PROGRESS"
    ) {
      return NextResponse.json(
        {
          error:
            "Esta partida do quiz já foi encerrada.",
        },
        {
          status: 409,
        },
      );
    }

    const {
      data: attemptQuestion,
      error:
        attemptQuestionError,
    } = await admin
      .from(
        "quiz_attempt_questions",
      )
      .select(`
        id,
        question_id,
        position,
        selected_option_id
      `)
      .eq(
        "attempt_id",
        attemptId,
      )
      .eq(
        "question_id",
        questionId,
      )
      .maybeSingle();

    if (
      attemptQuestionError ||
      !attemptQuestion
    ) {
      return NextResponse.json(
        {
          error:
            "Esta pergunta não pertence à tentativa.",
        },
        {
          status: 404,
        },
      );
    }

    if (
      attemptQuestion
        .selected_option_id
    ) {
      return NextResponse.json(
        {
          error:
            "Esta pergunta já foi respondida.",
        },
        {
          status: 409,
        },
      );
    }

    const {
      count:
        previousUnansweredCount,
      error:
        previousQuestionsError,
    } = await admin
      .from(
        "quiz_attempt_questions",
      )
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq(
        "attempt_id",
        attemptId,
      )
      .lt(
        "position",
        attemptQuestion.position,
      )
      .is(
        "answered_at",
        null,
      );

    if (
      previousQuestionsError
    ) {
      throw new Error(
        previousQuestionsError
          .message,
      );
    }

    if (
      (
        previousUnansweredCount ??
        0
      ) > 0
    ) {
      return NextResponse.json(
        {
          error:
            "Responda as perguntas na ordem apresentada.",
        },
        {
          status: 409,
        },
      );
    }

    const {
      data: selectedOption,
      error: optionError,
    } = await admin
      .from("quiz_options")
      .select(`
        id,
        question_id,
        is_correct
      `)
      .eq("id", optionId)
      .eq(
        "question_id",
        questionId,
      )
      .maybeSingle();

    if (
      optionError ||
      !selectedOption
    ) {
      return NextResponse.json(
        {
          error:
            "A alternativa selecionada é inválida.",
        },
        {
          status: 400,
        },
      );
    }

    const answeredAt =
      new Date();

    const isCorrect =
      selectedOption.is_correct;

    const pointsAwarded =
      isCorrect ? 100 : 0;

    const {
      data: updatedQuestion,
      error: updateQuestionError,
    } = await admin
      .from(
        "quiz_attempt_questions",
      )
      .update({
        selected_option_id:
          selectedOption.id,
        is_correct:
          isCorrect,
        points_awarded:
          pointsAwarded,
        answered_at:
          answeredAt
            .toISOString(),
      })
      .eq(
        "id",
        attemptQuestion.id,
      )
      .is(
        "selected_option_id",
        null,
      )
      .select("id")
      .maybeSingle();

    if (
      updateQuestionError
    ) {
      throw new Error(
        updateQuestionError
          .message,
      );
    }

    if (!updatedQuestion) {
      return NextResponse.json(
        {
          error:
            "Esta pergunta já foi respondida.",
        },
        {
          status: 409,
        },
      );
    }

    const [
      summaryResult,
      correctOptionResult,
      questionResult,
    ] = await Promise.all([
      admin
        .from(
          "quiz_attempt_questions",
        )
        .select(`
          is_correct,
          points_awarded,
          answered_at,
          position
        `)
        .eq(
          "attempt_id",
          attemptId,
        ),

      admin
        .from("quiz_options")
        .select("id")
        .eq(
          "question_id",
          questionId,
        )
        .eq(
          "is_correct",
          true,
        )
        .single(),

      admin
        .from("quiz_questions")
        .select("explanation")
        .eq(
          "id",
          questionId,
        )
        .single(),
    ]);

    if (summaryResult.error) {
      throw new Error(
        summaryResult.error
          .message,
      );
    }

    if (
      correctOptionResult.error ||
      !correctOptionResult.data
    ) {
      throw new Error(
        "A resposta correta não foi configurada.",
      );
    }

    if (
      questionResult.error ||
      !questionResult.data
    ) {
      throw new Error(
        "A explicação da pergunta não foi encontrada.",
      );
    }

    const attemptQuestionRows =
      summaryResult.data ?? [];

    const answeredRows =
      attemptQuestionRows.filter(
        (item) =>
          item.answered_at !==
          null,
      );

    const answeredCount =
      answeredRows.length;

    const correctCount =
      answeredRows.filter(
        (item) =>
          item.is_correct ===
          true,
      ).length;

    const score =
      answeredRows.reduce(
        (
          total,
          item,
        ) =>
          total +
          item.points_awarded,
        0,
      );

    const completed =
      answeredCount >=
      attempt.question_count;

    const durationMs =
      completed
        ? Math.max(
            0,
            answeredAt.getTime() -
              new Date(
                attempt.started_at,
              ).getTime(),
          )
        : null;

    const completedAt =
      completed
        ? answeredAt.toISOString()
        : null;

    const {
      error:
        updateAttemptError,
    } = await admin
      .from("quiz_attempts")
      .update({
        answered_count:
          answeredCount,
        correct_count:
          correctCount,
        score,
        status: completed
          ? "COMPLETED"
          : "IN_PROGRESS",
        duration_ms:
          durationMs,
        completed_at:
          completedAt,
      })
      .eq(
        "id",
        attemptId,
      );

    if (updateAttemptError) {
      throw new Error(
        updateAttemptError
          .message,
      );
    }

    let nextQuestion = null;

    if (!completed) {
      const {
        data:
          nextAttemptQuestion,
        error:
          nextQuestionError,
      } = await admin
        .from(
          "quiz_attempt_questions",
        )
        .select(`
          id,
          question_id,
          position
        `)
        .eq(
          "attempt_id",
          attemptId,
        )
        .is(
          "answered_at",
          null,
        )
        .order("position", {
          ascending: true,
        })
        .limit(1)
        .maybeSingle();

      if (
        nextQuestionError ||
        !nextAttemptQuestion
      ) {
        throw new Error(
          nextQuestionError
            ?.message ??
            "A próxima pergunta não foi encontrada.",
        );
      }

      const presentedAt =
        new Date()
          .toISOString();

      await admin
        .from(
          "quiz_attempt_questions",
        )
        .update({
          presented_at:
            presentedAt,
        })
        .eq(
          "id",
          nextAttemptQuestion.id,
        );

      nextQuestion =
        await buildQuestionPayload(
          admin,
          nextAttemptQuestion
            .question_id,
          nextAttemptQuestion
            .position,
        );
    }

    return NextResponse.json({
      correct: isCorrect,
      correctOptionId:
        correctOptionResult.data.id,
      explanation:
        questionResult.data
          .explanation,
      pointsAwarded,
      score,
      answeredCount,
      correctCount,
      completed,
      durationMs,
      nextQuestion,
    });
  } catch (error) {
    console.error(
      "Erro ao responder quiz:",
      error,
    );

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Não foi possível registrar a resposta.",
      },
      {
        status: 500,
      },
    );
  }
}