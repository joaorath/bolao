import {
  NextResponse,
} from "next/server";

import {
  createAdminClient,
} from "@/lib/supabase/admin";

import {
  createClient,
} from "@/lib/supabase/server";

export const dynamic =
  "force-dynamic";

type RankingAccumulator = {
  userId: string;
  bestScore: number;
  bestDurationMs: number;
  totalCorrect: number;
  attempts: number;
};

export async function GET() {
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
          "Entre na sua conta para ver o ranking.",
      },
      {
        status: 401,
      },
    );
  }

  const admin =
    createAdminClient();

  try {
    const {
      data: attempts,
      error: attemptsError,
    } = await admin
      .from("quiz_attempts")
      .select(`
        user_id,
        score,
        correct_count,
        duration_ms,
        completed_at
      `)
      .eq(
        "status",
        "COMPLETED",
      )
      .not(
        "completed_at",
        "is",
        null,
      )
      .order(
        "completed_at",
        {
          ascending: false,
        },
      )
      .limit(5000);

    if (attemptsError) {
      throw new Error(
        attemptsError.message,
      );
    }

    const rankingByUser =
      new Map<
        string,
        RankingAccumulator
      >();

    for (
      const attempt of
        attempts ?? []
    ) {
      const duration =
        attempt.duration_ms ??
        Number.MAX_SAFE_INTEGER;

      const existing =
        rankingByUser.get(
          attempt.user_id,
        );

      if (!existing) {
        rankingByUser.set(
          attempt.user_id,
          {
            userId:
              attempt.user_id,
            bestScore:
              attempt.score,
            bestDurationMs:
              duration,
            totalCorrect:
              attempt.correct_count,
            attempts: 1,
          },
        );

        continue;
      }

      existing.attempts += 1;

      existing.totalCorrect +=
        attempt.correct_count;

      if (
        attempt.score >
        existing.bestScore
      ) {
        existing.bestScore =
          attempt.score;

        existing.bestDurationMs =
          duration;
      } else if (
        attempt.score ===
          existing.bestScore &&
        duration <
          existing.bestDurationMs
      ) {
        existing.bestDurationMs =
          duration;
      }
    }

    const userIds =
      Array.from(
        rankingByUser.keys(),
      );

    const profileByUser =
      new Map<
        string,
        {
          username: string | null;
          full_name: string | null;
        }
      >();

    if (userIds.length > 0) {
      const {
        data: profiles,
        error: profilesError,
      } = await admin
        .from("profiles")
        .select(`
          id,
          username,
          full_name
        `)
        .in("id", userIds);

      if (profilesError) {
        throw new Error(
          profilesError.message,
        );
      }

      for (
        const profile of
          profiles ?? []
      ) {
        profileByUser.set(
          profile.id,
          {
            username:
              profile.username,
            full_name:
              profile.full_name,
          },
        );
      }
    }

    const completeRanking =
      Array.from(
        rankingByUser.values(),
      )
        .map((entry) => {
          const profile =
            profileByUser.get(
              entry.userId,
            );

          const displayName =
            profile?.username ||
            profile?.full_name ||
            "Participante";

          return {
            ...entry,
            displayName,
          };
        })
        .sort(
          (
            first,
            second,
          ) => {
            if (
              first.bestScore !==
              second.bestScore
            ) {
              return (
                second.bestScore -
                first.bestScore
              );
            }

            if (
              first.bestDurationMs !==
              second.bestDurationMs
            ) {
              return (
                first.bestDurationMs -
                second.bestDurationMs
              );
            }

            if (
              first.totalCorrect !==
              second.totalCorrect
            ) {
              return (
                second.totalCorrect -
                first.totalCorrect
              );
            }

            return first.displayName
              .localeCompare(
                second.displayName,
                "pt-BR",
              );
          },
        )
        .map(
          (
            entry,
            index,
          ) => ({
            position:
              index + 1,
            userId:
              entry.userId,
            displayName:
              entry.displayName,
            bestScore:
              entry.bestScore,
            bestDurationMs:
              entry.bestDurationMs,
            totalCorrect:
              entry.totalCorrect,
            attempts:
              entry.attempts,
          }),
        );

    const currentUser =
      completeRanking.find(
        (entry) =>
          entry.userId ===
          user.id,
      ) ?? null;

    return NextResponse.json({
      ranking:
        completeRanking.slice(
          0,
          50,
        ),
      currentUser,
    });
  } catch (error) {
    console.error(
      "Erro ao carregar ranking do quiz:",
      error,
    );

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Não foi possível carregar o ranking.",
      },
      {
        status: 500,
      },
    );
  }
}