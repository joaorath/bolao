import "server-only";

import {
  randomInt,
} from "node:crypto";

import {
  createAdminClient,
} from "@/lib/supabase/admin";

export const QUIZ_QUESTION_COUNT =
  10;

type QuizAdminClient =
  ReturnType<
    typeof createAdminClient
  >;

export type QuizQuestionPayload = {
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

export function shuffleItems<T>(
  values: T[],
) {
  const shuffled = [...values];

  for (
    let currentIndex =
      shuffled.length - 1;
    currentIndex > 0;
    currentIndex -= 1
  ) {
    const randomIndex =
      randomInt(
        currentIndex + 1,
      );

    [
      shuffled[currentIndex],
      shuffled[randomIndex],
    ] = [
      shuffled[randomIndex],
      shuffled[currentIndex],
    ];
  }

  return shuffled;
}

export async function selectQuestionIds(
  admin: QuizAdminClient,
  questionGroup:
    | "RE_PA"
    | "OTHER_CLUB"
    | "CHAMPIONSHIP",
  amount: number,
) {
  const {
    data,
    error,
  } = await admin
    .from("quiz_questions")
    .select("id")
    .eq(
      "question_group",
      questionGroup,
    )
    .eq("is_active", true);

  if (error) {
    throw new Error(
      `Não foi possível carregar perguntas do grupo ${questionGroup}: ${error.message}`,
    );
  }

  const availableQuestions =
    data ?? [];

  if (
    availableQuestions.length <
    amount
  ) {
    throw new Error(
      `O grupo ${questionGroup} não possui perguntas suficientes.`,
    );
  }

  return shuffleItems(
    availableQuestions,
  )
    .slice(0, amount)
    .map(
      (question) =>
        question.id,
    );
}

export async function buildQuestionPayload(
  admin: QuizAdminClient,
  questionId: string,
  position: number,
): Promise<QuizQuestionPayload> {
  const [
    questionResult,
    optionsResult,
  ] = await Promise.all([
    admin
      .from("quiz_questions")
      .select(`
        id,
        prompt,
        difficulty,
        club_slug
      `)
      .eq("id", questionId)
      .eq("is_active", true)
      .single(),

    admin
      .from("quiz_options")
      .select(`
        id,
        option_text
      `)
      .eq(
        "question_id",
        questionId,
      )
      .order("position", {
        ascending: true,
      }),
  ]);

  if (
    questionResult.error ||
    !questionResult.data
  ) {
    throw new Error(
      "A pergunta do quiz não foi encontrada.",
    );
  }

  if (optionsResult.error) {
    throw new Error(
      "Não foi possível carregar as alternativas.",
    );
  }

  const options =
    optionsResult.data ?? [];

  if (options.length !== 4) {
    throw new Error(
      "A pergunta não possui quatro alternativas válidas.",
    );
  }

  return {
    id: questionResult.data.id,
    position,
    prompt:
      questionResult.data.prompt,
    difficulty:
      questionResult.data
        .difficulty,
    clubSlug:
      questionResult.data
        .club_slug,
    totalQuestions:
      QUIZ_QUESTION_COUNT,
    options: options.map(
      (option) => ({
        id: option.id,
        text:
          option.option_text,
      }),
    ),
  };
}