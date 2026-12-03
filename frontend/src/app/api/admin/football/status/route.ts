import { NextResponse } from "next/server";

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

const AUTOMATIC_REQUEST_LIMIT = 85;
const MANUAL_REQUEST_LIMIT = 15;
const TOTAL_REQUEST_LIMIT = 100;

function getFinalRound() {
  const finalRound = Number(
    process.env
      .API_FUTEBOL_FINAL_ROUND ??
      "38",
  );

  if (
    !Number.isInteger(finalRound) ||
    finalRound < 1 ||
    finalRound > 100
  ) {
    throw new Error(
      "Rodada final inválida.",
    );
  }

  return finalRound;
}

export async function GET() {
  const supabase =
    await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      {
        error:
          "É necessário estar autenticado.",
      },
      {
        status: 401,
      },
    );
  }

  const {
    data: profile,
    error: profileError,
  } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .maybeSingle();

  if (
    profileError ||
    !profile?.is_admin
  ) {
    return NextResponse.json(
      {
        error:
          "Acesso permitido apenas para administradores.",
      },
      {
        status: 403,
      },
    );
  }

  try {
    const adminSupabase =
      createAdminClient();

    const {
      data: state,
      error: stateError,
    } = await adminSupabase
      .from("football_sync_state")
      .select(`
        provider,
        championship_id,
        last_round,
        last_attempt_at,
        last_success_at,
        last_error,
        processed_count,
        inserted_count,
        updated_count,
        skipped_count,
        synchronized_pool_count,
        automatic_request_date,
        automatic_request_count,
        manual_request_date,
        manual_request_count
      `)
      .eq(
        "provider",
        "api-futebol",
      )
      .maybeSingle();

    if (stateError) {
      console.error(
        "Erro ao consultar monitor da API:",
        stateError,
      );

      return NextResponse.json(
        {
          error:
            "Não foi possível consultar o estado da sincronização.",
        },
        {
          status: 500,
        },
      );
    }

    const finalRound =
      getFinalRound();

    const {
      data: finalRoundMatches,
      error: finalRoundError,
    } = await adminSupabase
      .from("matches")
      .select("status")
      .eq(
        "provider",
        "api-futebol",
      )
      .eq(
        "round",
        finalRound,
      );

    if (finalRoundError) {
      console.error(
        "Erro ao verificar encerramento da temporada:",
        finalRoundError,
      );

      return NextResponse.json(
        {
          error:
            "Não foi possível verificar o encerramento da temporada.",
        },
        {
          status: 500,
        },
      );
    }

    const seasonCompleted =
      (finalRoundMatches ?? [])
        .length > 0 &&
      (finalRoundMatches ?? [])
        .every(
          (match) =>
            match.status === "FINISHED" ||
            match.status === "CANCELED",
        );

    return NextResponse.json({
      state,
      finalRound,
      seasonCompleted,
      automaticRequestLimit:
        AUTOMATIC_REQUEST_LIMIT,
      manualRequestLimit:
        MANUAL_REQUEST_LIMIT,
      totalRequestLimit:
        TOTAL_REQUEST_LIMIT,
    });
  } catch (error) {
    console.error(
      "Erro ao carregar monitor da API:",
      error,
    );

    return NextResponse.json(
      {
        error:
          "Não foi possível carregar o monitor da API.",
      },
      {
        status: 500,
      },
    );
  }
}