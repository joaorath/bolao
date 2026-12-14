"use client";

import Link from "next/link";
import {
  useParams,
  useRouter,
} from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  DraftMiniPitch,
  type DraftPitchPlayer,
} from "@/components/draft-mini-pitch";
import {
  DraftLineupEditor,
  type DraftLineupEditorPlayer,
} from "@/components/draft-lineup-editor";
import { createClient } from "@/lib/supabase/client";
import type { Database } from "@/types/database.types";

type DraftRoom =
  Database["public"]["Tables"]["draft_rooms"]["Row"];

type DraftMember =
  Database["public"]["Tables"]["draft_room_members"]["Row"];

type DraftRoomPlayer =
  Database["public"]["Tables"]["draft_room_players"]["Row"];

type DraftPlayer =
  Database["public"]["Tables"]["draft_players"]["Row"];

type DraftLineup =
  Database["public"]["Tables"]["draft_lineups"]["Row"];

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

const formationPositionLimits: Record<
  string,
  Record<string, number>
> = {
  "1-1-2": {
    GOALKEEPER: 1,
    DEFENDER: 1,
    MIDFIELDER: 1,
    FORWARD: 2,
  },
  "1-2-1": {
    GOALKEEPER: 1,
    DEFENDER: 1,
    MIDFIELDER: 2,
    FORWARD: 1,
  },
  "1-0-3": {
    GOALKEEPER: 1,
    DEFENDER: 1,
    MIDFIELDER: 0,
    FORWARD: 3,
  },
  "2-0-2": {
    GOALKEEPER: 1,
    DEFENDER: 2,
    MIDFIELDER: 0,
    FORWARD: 2,
  },
  "2-1-1": {
    GOALKEEPER: 1,
    DEFENDER: 2,
    MIDFIELDER: 1,
    FORWARD: 1,
  },
  "3-0-1": {
    GOALKEEPER: 1,
    DEFENDER: 3,
    MIDFIELDER: 0,
    FORWARD: 1,
  },
};

export default function DraftAuctionPage() {
  const params =
    useParams<{
      roomId: string;
    }>();

  const roomId =
    params.roomId;

  const router =
    useRouter();

  const supabase =
    useMemo(
      () => createClient(),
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
    lineups,
    setLineups,
  ] =
    useState<DraftLineup[]>(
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
    placingBid,
    setPlacingBid,
  ] =
    useState(false);

  const [
    savingLineup,
    setSavingLineup,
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

  const [
    successMessage,
    setSuccessMessage,
  ] =
    useState("");

  const loadAuction =
    useCallback(
      async (
        initial = false,
      ) => {
        if (initial) {
          setLoading(true);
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

          if (!user) {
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
            lineupsResult,
          ] =
            await Promise.all([
              supabase
                .from(
                  "draft_rooms",
                )
                .select("*")
                .eq(
                  "id",
                  roomId,
                )
                .maybeSingle(),

              supabase
                .from(
                  "draft_room_members",
                )
                .select("*")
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

              supabase
                .from(
                  "draft_lineups",
                )
                .select("*")
                .eq(
                  "room_id",
                  roomId,
                )
                .order(
                  "lineup_order",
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
            roomResult.data
              .status ===
            "WAITING"
          ) {
            router.replace(
              `/draft/salas/${roomId}`,
            );

            return;
          }

          if (
            roomResult.data.status ===
              "LINEUP" ||
            roomResult.data.status ===
              "SCORING"
          ) {
            router.replace(
              `/draft/salas/${roomId}/pre-partida`,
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

          if (
            lineupsResult.error
          ) {
            throw lineupsResult.error;
          }

          const loadedMembers =
            membersResult.data ??
            [];

          const participates =
            loadedMembers.some(
              (
                member,
              ) =>
                member.user_id ===
                user.id,
            );

          if (!participates) {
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
                  id,
                ): id is string =>
                  Boolean(id),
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
              !profileResult.error
            ) {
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

          setLineups(
            lineupsResult.data ??
              [],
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
        } catch (error) {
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

    const interval =
      window.setInterval(
        () =>
          void loadAuction(
            false,
          ),
        4000,
      );

    return () =>
      window.clearInterval(
        interval,
      );
  }, [
    loadAuction,
  ]);

  const auctionActive =
    room?.status ===
    "AUCTION";

  useEffect(() => {
    if (!auctionActive) {
      return;
    }

    async function processTick() {
      const {
        error,
      } =
        await supabase.rpc(
          "process_draft_auction_tick",
          {
            p_room_id:
              roomId,
          },
        );

      if (error) {
        console.error(
          "Erro ao processar leilão:",
          error,
        );

        return;
      }

      await loadAuction(
        false,
      );
    }

    void processTick();

    const interval =
      window.setInterval(
        () =>
          void processTick(),
        2000,
      );

    return () =>
      window.clearInterval(
        interval,
      );
  }, [
    auctionActive,
    loadAuction,
    roomId,
    supabase,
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

      const difference =
        new Date(
          activeLot.auction_ends_at,
        ).getTime() -
        Date.now();

      setRemainingSeconds(
        Math.max(
          0,
          Math.ceil(
            difference /
              1000,
          ),
        ),
      );
    }

    updateTimer();

    const interval =
      window.setInterval(
        updateTimer,
        250,
      );

    return () =>
      window.clearInterval(
        interval,
      );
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

  const currentWonLots =
    useMemo(
      () =>
        currentMember
          ? lots.filter(
              (
                lot,
              ) =>
                lot.auction_status ===
                  "SOLD" &&
                lot.winner_member_id ===
                  currentMember.id &&
                Boolean(
                  lot.player,
                ),
            )
          : [],
      [
        currentMember,
        lots,
      ],
    );

  const currentLineupPlayers:
    DraftLineupEditorPlayer[] =
      useMemo(
        () =>
          currentWonLots.map(
            (
              lot,
            ) => {
              const lineup =
                lineups.find(
                  (
                    item,
                  ) =>
                    item.member_id ===
                      currentMember?.id &&
                    item.player_id ===
                      lot.player!.id,
                );

              return {
                id: lot.player!.id,
                name: lot.player!.name,
                position:
                  lot.player!
                    .position,
                overall:
                  lot.player!
                    .overall,
                photoUrl:
                  lot.player!
                    .photo_url,
                lineupOrder:
                  lineup
                    ?.lineup_order ??
                  null,
              };
            },
          ),
        [
          currentMember?.id,
          currentWonLots,
          lineups,
        ],
      );

  const roomPendingPlacementLot =
    useMemo(
      () =>
        lots.find(
          (
            lot,
          ) =>
            lot.auction_status ===
              "SOLD" &&
            Boolean(
              lot.winner_member_id,
            ) &&
            Boolean(
              lot.player,
            ) &&
            !lineups.some(
              (
                lineup,
              ) =>
                lineup.member_id ===
                  lot.winner_member_id &&
                lineup.player_id ===
                  lot.player_id,
            ),
        ) ?? null,
      [
        lots,
        lineups,
      ],
    );

  const pendingPlacementLot =
    roomPendingPlacementLot
      ?.winner_member_id ===
    currentMember?.id
      ? roomPendingPlacementLot
      : null;

  const pendingPlacementMember =
    members.find(
      (
        member,
      ) =>
        member.id ===
        roomPendingPlacementLot
          ?.winner_member_id,
    ) ?? null;

  const activeBidder =
    useMemo(
      () =>
        members.find(
          (
            member,
          ) =>
            member.id ===
            activeLot
              ?.current_bidder_member_id,
        ) ??
        null,
      [
        activeLot
          ?.current_bidder_member_id,
        members,
      ],
    );

  const userIsLeading =
    Boolean(
      activeLot
        ?.current_bidder_member_id &&
        activeLot
          .current_bidder_member_id ===
          currentMember?.id,
    );

  const requiredBid =
    activeLot
      ? activeLot.current_bid ===
        null
        ? activeLot.minimum_bid
        : activeLot.current_bid +
          1
      : 0;

  const currentOwnedCount =
    currentWonLots.length;

  const reservedCoins =
    Math.max(
      (
        room
          ?.players_per_team ??
        5
      ) -
        currentOwnedCount -
        1,
      0,
    );

  const maximumBid =
    currentMember
      ? Math.max(
          currentMember
            .remaining_budget -
            reservedCoins,
          0,
        )
      : 0;

  const activePositionLimit =
    activeLot?.player &&
    currentMember
      ? formationPositionLimits[
          currentMember
            .preferred_formation ??
            "1-2-1"
        ]?.[
          activeLot.player
            .position
        ] ?? 0
      : 0;

  const ownedInActivePosition =
    activeLot?.player
      ? currentWonLots.filter(
          (
            lot,
          ) =>
            lot.player
              ?.position ===
            activeLot.player
              ?.position,
        ).length
      : 0;

  const hasOpenPosition =
    Boolean(
      activeLot?.player &&
        ownedInActivePosition <
          activePositionLimit,
    );

  const canBid =
    Boolean(
      activeLot &&
        currentMember &&
        remainingSeconds >
          0 &&
        activeLot
          .current_bidder_member_id !==
          currentMember.id &&
        currentOwnedCount <
          (
            room
              ?.players_per_team ??
            5
          ) &&
        hasOpenPosition &&
        maximumBid >=
          requiredBid,
    );

  const bidOptions =
    activeLot &&
    currentMember
      ? [
          {
            label: "+1",
            amount:
              requiredBid,
          },
          {
            label: "+5",
            amount:
              Math.max(
                requiredBid,
                (
                  activeLot.current_bid ??
                  0
                ) +
                  5,
              ),
          },
          {
            label: "+10",
            amount:
              Math.max(
                requiredBid,
                (
                  activeLot.current_bid ??
                  0
                ) +
                  10,
              ),
          },
          {
            label: "Tudo",
            amount:
              maximumBid,
          },
        ]
      : [];

  async function placeBid(
    amount: number,
  ) {
    if (
      !activeLot ||
      !currentMember ||
      !canBid
    ) {
      return;
    }

    setPlacingBid(
      true,
    );

    setErrorMessage(
      "",
    );

    setSuccessMessage(
      "",
    );

    const {
      error,
    } =
      await supabase.rpc(
        "place_draft_bid",
        {
          p_room_id:
            roomId,

          p_room_player_id:
            activeLot.id,

          p_amount:
            amount,
        },
      );

    if (error) {
      console.error(
        "Erro ao dar lance:",
        error,
      );

      setErrorMessage(
        error.message ||
          "Não foi possível registrar o lance.",
      );

      setPlacingBid(
        false,
      );

      await loadAuction(
        false,
      );

      return;
    }

    setSuccessMessage(
      `Lance de ${amount} moedas registrado.`,
    );

    setPlacingBid(
      false,
    );

    await loadAuction(
      false,
    );
  }

  async function placeWonPlayer(
    playerId: string,
    lineupOrder: number,
  ) {
    if (
      !pendingPlacementLot ||
      pendingPlacementLot
        .player_id !==
        playerId
    ) {
      return false;
    }

    setSavingLineup(true);
    setErrorMessage("");
    setSuccessMessage("");

    const {
      error,
    } =
      await supabase.rpc(
        "set_draft_lineup_slot",
        {
          p_room_id:
            roomId,
          p_player_id:
            playerId,
          p_lineup_order:
            lineupOrder,
        },
      );

    if (error) {
      console.error(
        "Erro ao posicionar jogador:",
        error,
      );

      setErrorMessage(
        error.message ||
          "Não foi possível posicionar o jogador.",
      );

      setSavingLineup(false);
      return false;
    }

    setSuccessMessage(
      "Jogador posicionado. Preparando o próximo lote...",
    );

    const tickResult =
      await supabase.rpc(
        "process_draft_auction_tick",
        {
          p_room_id:
            roomId,
        },
      );

    if (tickResult.error) {
      console.error(
        "Erro ao iniciar o próximo lote:",
        tickResult.error,
      );

      setErrorMessage(
        tickResult.error.message ||
          "O jogador foi posicionado, mas o próximo lote ainda não iniciou.",
      );
    }

    await loadAuction(false);
    setSavingLineup(false);
    return true;
  }

  async function manualRefresh() {
    setRefreshing(
      true,
    );

    await loadAuction(
      false,
    );

    setRefreshing(
      false,
    );
  }

  function memberName(
    member: DraftMember,
  ) {
    if (member.is_bot) {
      return (
        member.bot_name ??
        "Bot"
      );
    }

    return member.user_id
      ? profiles[
          member.user_id
        ]?.full_name ??
          `Participante ${member.seat_number}`
      : `Participante ${member.seat_number}`;
  }

  function wonPlayers(
    memberId: string,
  ): DraftPitchPlayer[] {
    return lots
      .filter(
        (
          lot,
        ) =>
          lot.auction_status ===
            "SOLD" &&
          lot.winner_member_id ===
            memberId &&
          Boolean(
            lot.player,
          ),
      )
      .map(
        (
          lot,
        ) => {
          const lineup =
            lineups.find(
              (
                item,
              ) =>
                item.member_id ===
                  memberId &&
                item.player_id ===
                  lot.player!.id,
            );

          return {
            id:
              lot.player!.id,
            name:
              lot.player!.name,
            position:
              lot.player!
                .position,
            overall:
              lot.player!
                .overall,
            photoUrl:
              lot.player!
                .photo_url,
            lineupOrder:
              lineup
                ?.lineup_order ??
              null,
          };
        },
      );
  }

  function teamAverage(
    memberId: string,
  ) {
    const values =
      wonPlayers(memberId)
        .map(
          (
            player,
          ) =>
            player.overall,
        )
        .filter(
          (
            overall,
          ): overall is number =>
            overall !== null,
        );

    if (values.length === 0) {
      return "—";
    }

    const average =
      values.reduce(
        (
          total,
          value,
        ) =>
          total + value,
        0,
      ) / values.length;

    return average.toFixed(1);
  }

  if (loading) {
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

  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/draft/salas/${room.id}`}
          className="text-sm font-bold text-brand-secondary"
        >
          ← Informações da sala
        </Link>

        <button
          type="button"
          disabled={
            refreshing
          }
          onClick={() =>
            void manualRefresh()
          }
          className="text-sm font-bold text-brand-muted disabled:opacity-50"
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
              {room.status ===
              "LINEUP"
                ? "LEILÃO CONCLUÍDO"
                : "LEILÃO AO VIVO"}
            </span>

            <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
              {room.name}
            </h1>

            <p className="mt-2 text-brand-muted">
              {room.status ===
              "LINEUP"
                ? "Confira os elencos formados antes da escalação definitiva."
                : "Dispute os atletas e acompanhe os elencos sendo montados."}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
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

            <AuctionSummary
              label="Sua média"
              value={teamAverage(
                currentMember.id,
              )}
            />
          </div>
        </div>
      </section>

      {errorMessage && (
        <div className="mt-5 rounded-xl border border-red-400/30 bg-red-400/10 p-4 text-sm text-red-300">
          {errorMessage}
        </div>
      )}

      {successMessage && (
        <div className="mt-5 rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-4 text-sm text-emerald-300">
          {successMessage}
        </div>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <main
          className={`relative overflow-hidden rounded-2xl border bg-brand-surface p-5 transition sm:p-8 ${
            userIsLeading
              ? "border-emerald-400/80 shadow-[0_0_38px_rgba(52,211,153,0.16)]"
              : activeBidder
                ? "border-brand-primary/80 shadow-[0_0_38px_rgba(237,35,60,0.14)]"
                : "border-brand-border"
          }`}
        >
          {pendingPlacementLot?.player ? (
            <div>
              <div className="mb-6 rounded-2xl border border-emerald-400/50 bg-emerald-400/10 p-5 text-center">
                <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-emerald-300">
                  JOGADOR CONTRATADO
                </span>

                <h2 className="mt-2 text-2xl font-extrabold">
                  Escolha onde {pendingPlacementLot.player.name} ficará
                </h2>

                <p className="mt-2 text-sm text-brand-muted">
                  O leilão está pausado. O próximo lote começa assim que você posicionar o jogador em uma vaga compatível.
                </p>
              </div>

              <DraftLineupEditor
                formation={
                  currentMember
                    .preferred_formation ??
                  "1-2-1"
                }
                players={
                  currentLineupPlayers
                }
                saving={
                  savingLineup
                }
                placementPlayerId={
                  pendingPlacementLot
                    .player_id
                }
                allowRemoval={false}
                onPlace={
                  placeWonPlayer
                }
                onRemove={
                  async () => false
                }
              />
            </div>
          ) : roomPendingPlacementLot?.player ? (
            <div className="py-16 text-center">
              <div className="mx-auto flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-brand-secondary/30 bg-brand-background">
                {roomPendingPlacementLot.player.photo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={roomPendingPlacementLot.player.photo_url}
                    alt={roomPendingPlacementLot.player.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-4xl">⚽</span>
                )}
              </div>

              <span className="mt-5 block text-xs font-extrabold uppercase tracking-[0.18em] text-brand-secondary">
                LEILÃO PAUSADO
              </span>

              <h2 className="mt-2 text-2xl font-extrabold">
                {pendingPlacementMember
                  ? memberName(pendingPlacementMember)
                  : "O vencedor"}{" "}
                está posicionando {roomPendingPlacementLot.player.name}
              </h2>

              <p className="mt-2 text-brand-muted">
                O próximo lote começará automaticamente após a escolha da vaga.
              </p>
            </div>
          ) : activeLot?.player ? (
            <>
              <BidLeaderBanner
                bidderName={
                  activeBidder
                    ? memberName(
                        activeBidder,
                      )
                    : null
                }
                bidValue={
                  activeLot.current_bid
                }
                userIsLeading={
                  userIsLeading
                }
                urgent={
                  remainingSeconds <=
                  5
                }
              />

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
                      ? "animate-pulse border-red-400/60 text-red-300"
                      : "border-brand-secondary/40 text-brand-secondary"
                  }`}
                >
                  {
                    remainingSeconds
                  }
                </div>

                <span className="mt-2 block text-xs uppercase text-brand-muted">
                  segundos
                </span>

                <h2 className="mt-5 text-3xl font-extrabold">
                  {
                    activeLot.player
                      .name
                  }
                </h2>

                <p className="mt-2 text-brand-muted">
                  {positionLabels[
                    activeLot.player
                      .position
                  ] ??
                    activeLot.player
                      .position}

                  {" · "}

                  {
                    activeLot.player
                      .club_name
                  }
                </p>

                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <PlayerBadge
                    label="Overall"
                    value={String(
                      activeLot.player
                        .overall ??
                        "—",
                    )}
                  />

                  <PlayerBadge
                    label="Maior lance"
                    value={String(
                      activeLot
                        .current_bid ??
                        activeLot
                          .minimum_bid,
                    )}
                  />

                  <PlayerBadge
                    label="Liderando"
                    value={
                      activeBidder
                        ? memberName(
                            activeBidder,
                          )
                        : "Ninguém"
                    }
                  />
                </div>
              </div>

              <section className="mx-auto mt-8 max-w-xl rounded-2xl border border-brand-border bg-brand-background/50 p-5">
                <div className="grid grid-cols-4 gap-2">
                  {bidOptions.map(
                    (
                      option,
                    ) => (
                      <button
                        key={
                          option.label
                        }
                        type="button"
                        disabled={
                          !canBid ||
                          placingBid ||
                          option.amount >
                            maximumBid ||
                          option.amount <
                            requiredBid
                        }
                        onClick={() =>
                          void placeBid(
                            option.amount,
                          )
                        }
                        className="rounded-xl bg-brand-primary px-2 py-3 text-sm font-extrabold text-white transition hover:bg-brand-primary-hover disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
                      >
                        {
                          option.label
                        }
                      </button>
                    ),
                  )}
                </div>

                <p className="mt-3 text-center text-xs text-brand-muted">
                  Lance mínimo:{" "}
                  {requiredBid}

                  {" · "}

                  Saldo disponível:{" "}
                  {
                    currentMember
                      .remaining_budget
                  }

                  {" · "}

                  Lance máximo:{" "}
                  {maximumBid}
                </p>

                {!hasOpenPosition && (
                  <p className="mt-3 rounded-lg bg-amber-400/10 p-3 text-center text-xs font-bold text-amber-200">
                    Todas as vagas de {positionLabels[activeLot.player.position] ?? activeLot.player.position} da sua formação já estão preenchidas.
                  </p>
                )}
              </section>
            </>
          ) : (
            <div className="py-16 text-center">
              <span className="text-5xl">
                🏁
              </span>

              <h2 className="mt-5 text-2xl font-extrabold">
                Leilão concluído
              </h2>

              <p className="mt-2 text-brand-muted">
                Os elencos provisórios
                estão disponíveis abaixo.
              </p>

              {room.status ===
                "LINEUP" && (
                <p className="mx-auto mt-6 max-w-xl rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-4 text-sm font-bold text-emerald-300">
                  Os times já estão montados. A próxima etapa será a preparação tática da partida.
                </p>
              )}
            </div>
          )}
        </main>

        <aside>
          <section className="rounded-2xl border border-brand-border bg-brand-surface p-5">
            <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-primary">
              PARTICIPANTES
            </span>

            <div className="mt-4 space-y-3">
              {members.map(
                (
                  member,
                ) => {
                  const memberIsLeading =
                    member.id ===
                    activeLot
                      ?.current_bidder_member_id;

                  return (
                    <article
                      key={
                        member.id
                      }
                      className={`rounded-xl border p-3 transition ${
                        memberIsLeading
                          ? member.id ===
                            currentMember.id
                            ? "border-emerald-400/60 bg-emerald-400/10"
                            : "border-brand-primary/60 bg-brand-primary/10"
                          : "border-brand-border bg-brand-background/40"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <strong className="block break-words text-sm">
                              {memberName(
                                member,
                              )}
                            </strong>

                            {memberIsLeading && (
                              <span
                                className={`rounded-full px-2 py-0.5 text-[8px] font-extrabold uppercase ${
                                  member.id ===
                                  currentMember.id
                                    ? "bg-emerald-400/20 text-emerald-300"
                                    : "bg-brand-primary/20 text-brand-primary"
                                }`}
                              >
                                Liderando
                              </span>
                            )}
                          </div>

                          <span className="mt-1 block break-words text-xs text-brand-muted">
                            {member
                              .selected_team_name ??
                              "Sem clube"}

                            {" · "}

                            {
                              wonPlayers(
                                member.id,
                              ).length
                            }
                            /5

                            {" · Média "}

                            {teamAverage(
                              member.id,
                            )}
                          </span>
                        </div>

                        <strong className="shrink-0 text-brand-secondary">
                          {
                            member
                              .remaining_budget
                          }
                        </strong>
                      </div>
                    </article>
                  );
                },
              )}
            </div>
          </section>
        </aside>
      </div>

      <section className="mt-6">
        <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-primary">
          ELENCOS EM FORMAÇÃO
        </span>

        <h2 className="mt-2 text-2xl font-extrabold">
          Campinhos da sala
        </h2>

        <p className="mt-2 text-sm text-brand-muted">
          Cada jogador aparece na vaga
          escolhida por quem venceu o lote.
          A média parcial indica a força
          atual de cada elenco.
        </p>

        <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {members.map(
            (
              member,
            ) => (
              <DraftMiniPitch
                key={
                  member.id
                }
                managerName={memberName(
                  member,
                )}
                teamName={
                  member
                    .selected_team_name ??
                  "Sem clube"
                }
                formation={
                  member
                    .preferred_formation
                }
                budget={
                  member
                    .remaining_budget
                }
                players={wonPlayers(
                  member.id,
                )}
                highlighted={
                  member.id ===
                  currentMember.id
                }
              />
            ),
          )}
        </div>
      </section>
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
      <span className="block text-[9px] font-bold uppercase text-brand-muted">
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
      <span className="block text-[9px] font-bold uppercase text-brand-muted">
        {label}
      </span>

      <strong className="mt-1 block max-w-36 break-words text-sm">
        {value}
      </strong>
    </div>
  );
}

function BidLeaderBanner({
  bidderName,
  bidValue,
  userIsLeading,
  urgent,
}: {
  bidderName: string | null;
  bidValue: number | null;
  userIsLeading: boolean;
  urgent: boolean;
}) {
  const hasBid =
    Boolean(
      bidderName &&
        bidValue !== null,
    );

  return (
    <div
      className={`mb-7 overflow-hidden rounded-2xl border ${
        userIsLeading
          ? "border-emerald-400/70 bg-emerald-400/10"
          : hasBid
            ? "border-brand-primary/70 bg-brand-primary/10"
            : "border-brand-border bg-brand-background/50"
      }`}
    >
      <div
        className={`h-1.5 w-full ${
          userIsLeading
            ? "bg-emerald-400"
            : hasBid
              ? "bg-brand-primary"
              : "bg-brand-border"
        } ${
          urgent &&
          hasBid
            ? "animate-pulse"
            : ""
        }`}
      />

      <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:px-5">
        <div>
          <span
            className={`block text-[10px] font-extrabold uppercase tracking-[0.2em] ${
              userIsLeading
                ? "text-emerald-300"
                : hasBid
                  ? "text-brand-primary"
                  : "text-brand-muted"
            }`}
          >
            {userIsLeading
              ? "VOCÊ ESTÁ LIDERANDO"
              : hasBid
                ? "OUTRO PARTICIPANTE ESTÁ LIDERANDO"
                : "AINDA SEM LANCES"}
          </span>

          <strong className="mt-1 block break-words text-lg sm:text-xl">
            {userIsLeading
              ? "O jogador está vindo para o seu time"
              : bidderName ??
                "Seja o primeiro a dar um lance"}
          </strong>
        </div>

        {hasBid && (
          <div className="shrink-0 text-right">
            <span className="block text-[10px] font-bold uppercase text-brand-muted">
              Maior lance
            </span>

            <strong
              className={`text-3xl ${
                userIsLeading
                  ? "text-emerald-300"
                  : "text-brand-primary"
              }`}
            >
              {bidValue}
            </strong>
          </div>
        )}
      </div>
    </div>
  );
}
