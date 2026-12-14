"use client";

import Link from "next/link";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  useParams,
  useRouter,
} from "next/navigation";

import {
  createClient,
} from "@/lib/supabase/client";

import type {
  Database,
} from "@/types/database.types";

type DraftRoom =
  Database["public"]["Tables"]["draft_rooms"]["Row"];

type DraftMember =
  Database["public"]["Tables"]["draft_room_members"]["Row"];

type DraftRoomPlayer =
  Database["public"]["Tables"]["draft_room_players"]["Row"];

type DraftPlayer =
  Database["public"]["Tables"]["draft_players"]["Row"];

type ProfileSummary = {
  id: string;
  full_name: string;
  username: string | null;
};

type AuctionLot =
  DraftRoomPlayer & {
    player:
      | Pick<
          DraftPlayer,
          | "id"
          | "name"
          | "club_name"
          | "birth_date"
          | "position"
          | "overall"
          | "photo_url"
        >
      | null;
  };

const positionLabels: Record<
  string,
  string
> = {
  GOALKEEPER: "Goleiro",
  DEFENDER: "Defensor",
  MIDFIELDER: "Meio-campista",
  FORWARD: "Atacante",
};

const lotStatusLabels: Record<
  string,
  string
> = {
  AVAILABLE: "Aguardando",
  ACTIVE: "Em leilão",
  SOLD: "Vendido",
  UNSOLD: "Não vendido",
};

export default function DraftAuctionPage() {
  const params = useParams<{
    roomId: string;
  }>();

  const roomId =
    params.roomId;

  const router =
    useRouter();

  const supabase =
    useMemo(
      () =>
        createClient(),
      [],
    );

  const [
    room,
    setRoom,
  ] =
    useState<DraftRoom | null>(
      null,
    );

  const [
    members,
    setMembers,
  ] =
    useState<DraftMember[]>(
      [],
    );

  const [
    lots,
    setLots,
  ] =
    useState<AuctionLot[]>(
      [],
    );

  const [
    profiles,
    setProfiles,
  ] =
    useState<
      Record<
        string,
        ProfileSummary
      >
    >({});

  const [
    currentUserId,
    setCurrentUserId,
  ] =
    useState<string | null>(
      null,
    );

  const [
    loading,
    setLoading,
  ] =
    useState(true);

  const [
    refreshing,
    setRefreshing,
  ] =
    useState(false);

  const [
    remainingSeconds,
    setRemainingSeconds,
  ] =
    useState(0);

  const [
    errorMessage,
    setErrorMessage,
  ] =
    useState("");

  const loadAuction =
    useCallback(
      async (
        initial = false,
      ) => {
        if (
          initial
        ) {
          setLoading(
            true,
          );
        } else {
          setRefreshing(
            true,
          );
        }

        try {
          const {
            data: {
              user,
            },
          } =
            await supabase
              .auth
              .getUser();

          if (
            !user
          ) {
            throw new Error(
              "Sua sessão expirou. Entre novamente.",
            );
          }

          setCurrentUserId(
            user.id,
          );

          const [
            roomResult,
            membersResult,
            lotsResult,
          ] =
            await Promise.all([
              supabase
                .from(
                  "draft_rooms",
                )
                .select(
                  "*",
                )
                .eq(
                  "id",
                  roomId,
                )
                .maybeSingle(),

              supabase
                .from(
                  "draft_room_members",
                )
                .select(
                  "*",
                )
                .eq(
                  "room_id",
                  roomId,
                )
                .order(
                  "seat_number",
                  {
                    ascending:
                      true,
                  },
                ),

              supabase
                .from(
                  "draft_room_players",
                )
                .select(`
                  *,
                  player:draft_players!draft_room_players_player_id_fkey (
                    id,
                    name,
                    club_name,
                    birth_date,
                    position,
                    overall,
                    photo_url
                  )
                `)
                .eq(
                  "room_id",
                  roomId,
                )
                .order(
                  "selection_order",
                  {
                    ascending:
                      true,
                  },
                ),
            ]);

          if (
            roomResult.error
          ) {
            throw roomResult.error;
          }

          if (
            !roomResult.data
          ) {
            throw new Error(
              "Sala não encontrada.",
            );
          }

          if (
            roomResult.data.status ===
            "WAITING"
          ) {
            router.replace(
              `/draft/salas/${roomId}`,
            );

            return;
          }

          if (
            membersResult.error
          ) {
            throw membersResult.error;
          }

          if (
            lotsResult.error
          ) {
            throw lotsResult.error;
          }

          const loadedMembers =
            membersResult.data ??
            [];

          const memberExists =
            loadedMembers.some(
              (
                member,
              ) =>
                member.user_id ===
                user.id,
            );

          if (
            !memberExists
          ) {
            throw new Error(
              "Você não participa desta sala.",
            );
          }

          const userIds =
            loadedMembers
              .map(
                (
                  member,
                ) =>
                  member.user_id,
              )
              .filter(
                (
                  userId,
                ): userId is string =>
                  Boolean(
                    userId,
                  ),
              );

          let loadedProfiles:
            ProfileSummary[] =
              [];

          if (
            userIds.length >
            0
          ) {
            const profileResult =
              await supabase
                .from(
                  "profiles",
                )
                .select(`
                  id,
                  full_name,
                  username
                `)
                .in(
                  "id",
                  userIds,
                );

            if (
              profileResult.error
            ) {
              console.error(
                "Erro ao carregar perfis:",
                profileResult.error,
              );
            } else {
              loadedProfiles =
                profileResult.data ??
                [];
            }
          }

          setRoom(
            roomResult.data,
          );

          setMembers(
            loadedMembers,
          );

          setLots(
            (
              lotsResult.data ??
              []
            ) as unknown as AuctionLot[],
          );

          setProfiles(
            Object.fromEntries(
              loadedProfiles.map(
                (
                  profile,
                ) => [
                  profile.id,
                  profile,
                ],
              ),
            ),
          );

          setErrorMessage(
            "",
          );
        } catch (
          error
        ) {
          console.error(
            "Erro ao carregar leilão:",
            error,
          );

          setErrorMessage(
            error instanceof
              Error
              ? error.message
              : "Não foi possível carregar o leilão.",
          );
        } finally {
          setLoading(
            false,
          );

          setRefreshing(
            false,
          );
        }
      },
      [
        roomId,
        router,
        supabase,
      ],
    );

  useEffect(() => {
    void loadAuction(
      true,
    );

    const refreshInterval =
      window.setInterval(
        () => {
          void loadAuction(
            false,
          );
        },
        4000,
      );

    return () => {
      window.clearInterval(
        refreshInterval,
      );
    };
  }, [
    loadAuction,
  ]);

  const activeLot =
    useMemo(
      () =>
        lots.find(
          (
            lot,
          ) =>
            lot.auction_status ===
            "ACTIVE",
        ) ??
        null,
      [
        lots,
      ],
    );

  useEffect(() => {
    function updateTimer() {
      if (
        !activeLot
          ?.auction_ends_at
      ) {
        setRemainingSeconds(
          0,
        );

        return;
      }

      const milliseconds =
        new Date(
          activeLot.auction_ends_at,
        ).getTime() -
        Date.now();

      setRemainingSeconds(
        Math.max(
          0,
          Math.ceil(
            milliseconds /
              1000,
          ),
        ),
      );
    }

    updateTimer();

    const timerInterval =
      window.setInterval(
        updateTimer,
        250,
      );

    return () => {
      window.clearInterval(
        timerInterval,
      );
    };
  }, [
    activeLot
      ?.auction_ends_at,
  ]);

  const currentMember =
    useMemo(
      () =>
        members.find(
          (
            member,
          ) =>
            member.user_id ===
            currentUserId,
        ) ??
        null,
      [
        currentUserId,
        members,
      ],
    );

  const completedLots =
    lots.filter(
      (
        lot,
      ) =>
        lot.auction_status ===
          "SOLD" ||
        lot.auction_status ===
          "UNSOLD",
    ).length;

  if (
    loading
  ) {
    return (
      <div className="mx-auto max-w-7xl rounded-2xl border border-brand-border bg-brand-surface p-8 text-brand-muted">
        Preparando o leilão...
      </div>
    );
  }

  if (
    !room ||
    !currentMember
  ) {
    return (
      <div className="mx-auto max-w-3xl">
        <Link
          href="/draft"
          className="text-sm font-bold text-brand-secondary"
        >
          ← Voltar para o Draft
        </Link>

        <div className="mt-6 rounded-xl border border-red-400/30 bg-red-400/10 p-5 text-red-300">
          {errorMessage ||
            "Não foi possível abrir o leilão."}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/draft/salas/${room.id}`}
          className="text-sm font-bold text-brand-secondary transition hover:text-brand-secondary-hover"
        >
          ← Informações da sala
        </Link>

        <button
          type="button"
          disabled={
            refreshing
          }
          onClick={() => {
            void loadAuction(
              false,
            );
          }}
          className="text-sm font-bold text-brand-muted transition hover:text-white disabled:opacity-50"
        >
          {refreshing
            ? "Atualizando..."
            : "Atualizar leilão"}
        </button>
      </div>

      <section className="mt-6 rounded-3xl border border-brand-border bg-brand-surface p-6 sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-brand-primary">
              LEILÃO AO VIVO
            </span>

            <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
              {room.name}
            </h1>

            <p className="mt-2 text-brand-muted">
              Dispute os jogadores sorteados e monte seu time de cinco atletas.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <AuctionSummary
              label="Lote"
              value={
                activeLot
                  ? `${activeLot.selection_order}/${lots.length}`
                  : `—/${lots.length}`
              }
            />

            <AuctionSummary
              label="Concluídos"
              value={String(
                completedLots,
              )}
            />

            <AuctionSummary
              label="Seu saldo"
              value={String(
                currentMember
                  .remaining_budget,
              )}
            />
          </div>
        </div>
      </section>

      {errorMessage && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-red-400/30 bg-red-400/10 p-4 text-sm text-red-300"
        >
          {errorMessage}
        </div>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <main className="rounded-2xl border border-brand-border bg-brand-surface p-5 sm:p-8">
          {activeLot &&
          activeLot.player ? (
            <>
              <div className="mx-auto flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-brand-secondary/30 bg-brand-background">
                {activeLot.player
                  .photo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={
                      activeLot.player
                        .photo_url
                    }
                    alt={
                      activeLot.player
                        .name
                    }
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-4xl">
                    ⚽
                  </span>
                )}
              </div>

              <div className="mt-5 text-center">
                <div
                  className={`mx-auto flex h-24 w-24 items-center justify-center rounded-full border-8 text-3xl font-extrabold ${
                    remainingSeconds <=
                    5
                      ? "border-red-400/40 text-red-300"
                      : "border-brand-secondary/40 text-brand-secondary"
                  }`}
                >
                  {remainingSeconds}
                </div>

                <span className="mt-2 block text-xs uppercase tracking-wider text-brand-muted">
                  segundos
                </span>

                <h2 className="mt-5 text-3xl font-extrabold">
                  {
                    activeLot.player
                      .name
                  }
                </h2>

                <p className="mt-2 text-brand-muted">
                  {
                    positionLabels[
                      activeLot.player
                        .position
                    ] ??
                    activeLot.player
                      .position
                  }
                  {" · "}
                  {
                    activeLot.player
                      .club_name
                  }
                </p>

                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <PlayerBadge
                    label="Overall"
                    value={
                      activeLot.player
                        .overall !==
                      null
                        ? String(
                            activeLot.player
                              .overall,
                          )
                        : "—"
                    }
                  />

                  <PlayerBadge
                    label="Idade"
                    value={
                      activeLot.player
                        .birth_date
                        ? `${calculateAge(
                            activeLot.player
                              .birth_date,
                          )} anos`
                        : "Não informada"
                    }
                  />

                  <PlayerBadge
                    label="Lance inicial"
                    value={`${activeLot.minimum_bid} moeda`}
                  />
                </div>
              </div>

              <section className="mx-auto mt-8 max-w-xl rounded-2xl border border-brand-border bg-brand-background/50 p-5">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-brand-muted">
                      Maior lance
                    </span>

                    <strong className="mt-1 block text-3xl text-brand-secondary">
                      {activeLot.current_bid ??
                        activeLot.minimum_bid}
                    </strong>
                  </div>

                  <span className="text-sm text-brand-muted">
                    Aguardando lances
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-4 gap-2">
                  {[
                    "+1",
                    "+5",
                    "+10",
                    "Tudo",
                  ].map(
                    (
                      option,
                    ) => (
                      <button
                        key={
                          option
                        }
                        type="button"
                        disabled
                        title="Os lances serão ativados na próxima etapa."
                        className="rounded-xl bg-slate-700 px-3 py-3 text-sm font-extrabold text-slate-400"
                      >
                        {
                          option
                        }
                      </button>
                    ),
                  )}
                </div>

                <p className="mt-4 text-center text-xs text-brand-muted">
                  A interface dos lances está sendo preparada. O sorteio e o cronômetro já são reais.
                </p>
              </section>
            </>
          ) : (
            <div className="py-16 text-center">
              <span className="text-5xl">
                🏁
              </span>

              <h2 className="mt-5 text-2xl font-extrabold">
                Nenhum lote ativo
              </h2>

              <p className="mt-2 text-brand-muted">
                Atualize a sala ou aguarde a preparação do próximo jogador.
              </p>
            </div>
          )}
        </main>

        <aside className="space-y-5">
          <section className="rounded-2xl border border-brand-border bg-brand-surface p-5">
            <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-primary">
              PARTICIPANTES
            </span>

            <div className="mt-4 space-y-3">
              {members.map(
                (
                  member,
                ) => {
                  const profile =
                    member.user_id
                      ? profiles[
                          member
                            .user_id
                        ]
                      : undefined;

                  const name =
                    member.is_bot
                      ? member.bot_name ??
                        "Bot"
                      : profile
                            ?.full_name ??
                        `Participante ${member.seat_number}`;

                  return (
                    <article
                      key={
                        member.id
                      }
                      className="rounded-xl border border-brand-border bg-brand-background/40 p-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <strong className="block break-words text-sm">
                            {name}
                          </strong>

                          <span className="mt-1 block break-words text-xs text-brand-muted">
                            {member
                              .selected_team_name ??
                              "Sem clube"}
                          </span>
                        </div>

                        <strong className="shrink-0 text-brand-secondary">
                          {
                            member.remaining_budget
                          }
                        </strong>
                      </div>
                    </article>
                  );
                },
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-brand-border bg-brand-surface p-5">
            <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-primary">
              ORDEM DOS LOTES
            </span>

            <div className="mt-4 max-h-80 space-y-2 overflow-y-auto pr-1">
              {lots.map(
                (
                  lot,
                ) => (
                  <article
                    key={
                      lot.id
                    }
                    className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-xs ${
                      lot.auction_status ===
                      "ACTIVE"
                        ? "border-brand-primary/40 bg-brand-primary/10"
                        : "border-brand-border bg-brand-background/30"
                    }`}
                  >
                    <span>
                      Lote{" "}
                      {
                        lot.selection_order
                      }
                    </span>

                    <strong
                      className={
                        lot.auction_status ===
                        "ACTIVE"
                          ? "text-brand-primary"
                          : "text-brand-muted"
                      }
                    >
                      {lotStatusLabels[
                        lot.auction_status
                      ] ??
                        lot.auction_status}
                    </strong>
                  </article>
                ),
              )}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

function AuctionSummary({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-24 rounded-xl border border-brand-border bg-brand-background/50 p-3">
      <span className="block text-[9px] font-bold uppercase tracking-wider text-brand-muted">
        {label}
      </span>

      <strong className="mt-1 block">
        {value}
      </strong>
    </div>
  );
}

function PlayerBadge({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-brand-border bg-brand-background/50 px-4 py-3 text-left">
      <span className="block text-[9px] font-bold uppercase tracking-wider text-brand-muted">
        {label}
      </span>

      <strong className="mt-1 block text-sm">
        {value}
      </strong>
    </div>
  );
}

function calculateAge(
  birthDate: string,
) {
  const birth =
    new Date(
      `${birthDate}T00:00:00`,
    );

  const today =
    new Date();

  let age =
    today.getFullYear() -
    birth.getFullYear();

  const monthDifference =
    today.getMonth() -
    birth.getMonth();

  if (
    monthDifference < 0 ||
    (
      monthDifference === 0 &&
      today.getDate() <
        birth.getDate()
    )
  ) {
    age -= 1;
  }

  return age;
}