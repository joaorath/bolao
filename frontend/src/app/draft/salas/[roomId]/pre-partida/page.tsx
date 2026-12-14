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

type DraftMatch =
  Database["public"]["Tables"]["draft_matches"]["Row"];

type ProfileSummary = {
  id: string;
  full_name: string;
  username: string | null;
};

type RoomLot =
  DraftRoomPlayer & {
    player:
      | Pick<
          DraftPlayer,
          | "id"
          | "name"
          | "position"
          | "overall"
          | "photo_url"
          | "club_name"
        >
      | null;
  };

type PositionedPitchPlayer =
  DraftPitchPlayer & {
    lineupOrder: number;
  };

type PlayStyle =
  | "POSSESSION"
  | "COUNTER_ATTACK"
  | "DIRECT_PLAY";

type Mentality =
  | "ATTACKING"
  | "BALANCED"
  | "DEFENSIVE"
  | "TOTAL_PRESS";

const playStyles: Array<{
  value: PlayStyle;
  name: string;
  description: string;
}> = [
  {
    value: "POSSESSION",
    name: "Toque de bola",
    description:
      "Passes curtos, controle e construÃ§Ã£o paciente das jogadas.",
  },
  {
    value: "COUNTER_ATTACK",
    name: "Contra-ataque",
    description:
      "Defesa organizada e transiÃ§Ãµes rÃ¡pidas para aproveitar espaÃ§os.",
  },
  {
    value: "DIRECT_PLAY",
    name: "Jogo direto",
    description:
      "AvanÃ§o vertical, velocidade e maior volume de finalizaÃ§Ãµes.",
  },
];

const mentalities: Array<{
  value: Mentality;
  name: string;
  description: string;
}> = [
  {
    value: "ATTACKING",
    name: "Atacar",
    description:
      "Mais jogadores participam das aÃ§Ãµes ofensivas.",
  },
  {
    value: "BALANCED",
    name: "Equilibrado",
    description:
      "O time divide seus esforÃ§os entre ataque e defesa.",
  },
  {
    value: "DEFENSIVE",
    name: "Defender",
    description:
      "Linhas protegidas e menor exposiÃ§Ã£o defensiva.",
  },
  {
    value: "TOTAL_PRESS",
    name: "PressÃ£o total",
    description:
      "MarcaÃ§Ã£o intensa para recuperar rapidamente a bola.",
  },
];

export default function DraftPreMatchPage() {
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
    useState<RoomLot[]>(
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
    matches,
    setMatches,
  ] =
    useState<DraftMatch[]>(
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
    selectedStyle,
    setSelectedStyle,
  ] =
    useState<PlayStyle>(
      "POSSESSION",
    );

  const [
    selectedMentality,
    setSelectedMentality,
  ] =
    useState<Mentality>(
      "BALANCED",
    );

  const [
    loading,
    setLoading,
  ] =
    useState(true);

  const [
    saving,
    setSaving,
  ] =
    useState(false);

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

  const loadPreMatch =
    useCallback(
      async (
        initial = false,
      ) => {
        if (initial) {
          setLoading(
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

          if (!user) {
            throw new Error(
              "Sua sessÃ£o expirou. Entre novamente.",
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
            matchesResult,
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
                    position,
                    overall,
                    photo_url,
                    club_name
                  )
                `)
                .eq(
                  "room_id",
                  roomId,
                ),

              supabase
                .from(
                  "draft_lineups",
                )
                .select("*")
                .eq(
                  "room_id",
                  roomId,
                ),

              supabase
                .from(
                  "draft_matches",
                )
                .select("*")
                .eq(
                  "room_id",
                  roomId,
                )
                .order(
                  "round_number",
                  {
                    ascending:
                      true,
                  },
                )
                .order(
                  "match_order",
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
              "Sala nÃ£o encontrada.",
            );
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

          if (
            matchesResult.error
          ) {
            throw matchesResult.error;
          }

          const loadedRoom =
            roomResult.data;

          const loadedMembers =
            membersResult.data ??
            [];

          const currentMember =
            loadedMembers.find(
              (
                member,
              ) =>
                member.user_id ===
                user.id,
            );

          if (
            !currentMember
          ) {
            throw new Error(
              "VocÃª nÃ£o participa desta sala.",
            );
          }

          if (
            loadedRoom.status ===
            "WAITING"
          ) {
            router.replace(
              `/draft/salas/${roomId}`,
            );

            return;
          }

          if (
            loadedRoom.status ===
            "AUCTION"
          ) {
            router.replace(
              `/draft/salas/${roomId}/leilao`,
            );

            return;
          }

          if (
            loadedRoom.status ===
                "SCORING" ||
            loadedRoom.status ===
                "FINISHED"
          ) {
            router.replace(
                `/draft/salas/${roomId}/campeonato`,
            );

            return;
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
            loadedRoom,
          );

          setMembers(
            loadedMembers,
          );

          setLots(
            (
              lotsResult.data ??
              []
            ) as unknown as RoomLot[],
          );

          setLineups(
            lineupsResult.data ??
              [],
          );

          setMatches(
            matchesResult.data ??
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

          if (
            currentMember.play_style
          ) {
            setSelectedStyle(
              currentMember
                .play_style as PlayStyle,
            );
          }

          setSelectedMentality(
            currentMember
              .mentality as Mentality,
          );

          setErrorMessage(
            "",
          );
        } catch (error) {
          console.error(
            "Erro ao carregar prÃ©-partida:",
            error,
          );

          setErrorMessage(
            error instanceof
              Error
              ? error.message
              : "NÃ£o foi possÃ­vel carregar a preparaÃ§Ã£o.",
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
    void loadPreMatch(
      true,
    );

    const interval =
      window.setInterval(
        () =>
          void loadPreMatch(
            false,
          ),
        4000,
      );

    return () =>
      window.clearInterval(
        interval,
      );
  }, [
    loadPreMatch,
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

  function memberName(
    member: DraftMember,
  ) {
    if (
      member.is_bot
    ) {
      return (
        member.bot_name ??
        `Bot ${member.seat_number}`
      );
    }

    if (
      !member.user_id
    ) {
      return `Participante ${member.seat_number}`;
    }

    return (
      profiles[
        member.user_id
      ]?.full_name ??
      `Participante ${member.seat_number}`
    );
  }

  function memberPlayers(
    memberId: string,
  ): PositionedPitchPlayer[] {
    return lineups
      .filter(
        (
          lineup,
        ) =>
          lineup.member_id ===
          memberId,
      )
      .map(
        (
          lineup,
        ) => {
          const typedLineup =
            lineup as DraftLineup & {
              player_id:
                string;
              lineup_order:
                number;
            };

          const lot =
            lots.find(
              (
                candidate,
              ) =>
                candidate.player_id ===
                typedLineup
                  .player_id,
            );

          if (
            !lot?.player
          ) {
            return null;
          }

          return {
            id:
              lot.id,

            name:
              lot.player.name,

            position:
              lot.player
                .position,

            overall:
              lot.player
                .overall,

            photoUrl:
              lot.player
                .photo_url,

            lineupOrder:
              typedLineup
                .lineup_order,
          };
        },
      )
      .filter(
        (
          player,
        ): player is PositionedPitchPlayer =>
          Boolean(player),
      );
  }

  function teamAverage(
    memberId: string,
  ) {
    const players =
      memberPlayers(
        memberId,
      );

    if (
      players.length ===
      0
    ) {
      return 0;
    }

    const total =
      players.reduce(
        (
          sum,
          player,
        ) =>
          sum +
          (
            player.overall ??
            70
          ),
        0,
      );

    return (
      total /
      players.length
    );
  }

  async function saveTactics() {
    if (
      !currentMember ||
      room?.status !==
        "LINEUP"
    ) {
      return false;
    }

    setSaving(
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
        "update_draft_pre_match_setup",
        {
          p_room_id:
            roomId,

          p_play_style:
            selectedStyle,

          p_mentality:
            selectedMentality,
        },
      );

    if (error) {
      console.error(
        "Erro ao salvar tÃ¡tica:",
        error,
      );

      setErrorMessage(
        error.message ||
          "NÃ£o foi possÃ­vel salvar sua estratÃ©gia.",
      );

      setSaving(
        false,
      );

      return false;
    }

    setSuccessMessage(
      "EstratÃ©gia salva com sucesso.",
    );

    await loadPreMatch(
      false,
    );

    setSaving(
      false,
    );

    return true;
  }

  async function toggleReady() {
    if (
      !currentMember ||
      room?.status !==
        "LINEUP"
    ) {
      return;
    }

    setSaving(
      true,
    );

    setErrorMessage(
      "",
    );

    setSuccessMessage(
      "",
    );

    const nextReady =
      !currentMember
        .is_ready;

    if (
      nextReady &&
      !currentMember
        .play_style
    ) {
      const saved =
        await saveTactics();

      if (!saved) {
        setSaving(
          false,
        );

        return;
      }
    }

    const {
      error,
    } =
      await supabase.rpc(
        "set_draft_pre_match_ready",
        {
          p_room_id:
            roomId,

          p_ready:
            nextReady,
        },
      );

    if (error) {
      console.error(
        "Erro ao alterar estado:",
        error,
      );

      setErrorMessage(
        error.message ||
          "NÃ£o foi possÃ­vel alterar seu estado.",
      );
    } else {
      setSuccessMessage(
        nextReady
          ? "VocÃª estÃ¡ pronto. Aguardando os demais participantes."
          : "VocÃª pode alterar sua estratÃ©gia novamente.",
      );

      await loadPreMatch(
        false,
      );
    }

    setSaving(
      false,
    );
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl rounded-2xl border border-brand-border bg-brand-surface p-8 text-brand-muted">
        Preparando os
        times...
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
          â† Voltar para o
          Draft
        </Link>

        <div className="mt-6 rounded-xl border border-red-400/30 bg-red-400/10 p-5 text-red-300">
          {errorMessage ||
            "NÃ£o foi possÃ­vel abrir a prÃ©-partida."}
        </div>
      </div>
    );
  }

  const readyCount =
    members.filter(
      (
        member,
      ) =>
        member.is_ready,
    ).length;

  const allReady =
    members.length >
      0 &&
    members.every(
      (
        member,
      ) =>
        member.is_ready,
    );

  const roomStarted =
    room.status ===
      "SCORING" ||
    allReady;

  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/draft/salas/${roomId}/leilao`}
          className="text-sm font-bold text-brand-secondary"
        >
          â† Resultado do leilÃ£o
        </Link>

        <span className="rounded-full border border-brand-border bg-brand-surface px-4 py-2 text-xs font-bold text-brand-muted">
          {readyCount}/
          {members.length}{" "}
          prontos
        </span>
      </div>

      <section className="relative mt-6 overflow-hidden rounded-3xl border border-brand-border bg-brand-surface p-6 sm:p-8">
        <div className="pointer-events-none absolute right-[-40px] top-[-35px] h-56 w-56 rounded-full bg-brand-primary/10 blur-3xl" />

        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-brand-primary">
              PRÃ‰-PARTIDA
            </span>

            <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
              Prepare seu time
            </h1>

            <p className="mt-2 max-w-2xl text-brand-muted">
              Confira os
              adversÃ¡rios,
              escolha seu estilo
              e defina como sua
              equipe entrarÃ¡ em
              campo.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <Summary
              label="Formato"
              value={
                room.match_format ===
                "LEAGUE"
                  ? "Pontos"
                  : "Mata-mata"
              }
            />

            <Summary
              label="Sua mÃ©dia"
              value={teamAverage(
                currentMember.id,
              ).toFixed(1)}
            />

            <Summary
              label="Saldo"
              value={String(
                currentMember
                  .remaining_budget,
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

      {roomStarted && (
        <div className="mt-5 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-5 text-center">
          <strong className="text-lg text-emerald-300">
            Todos estÃ£o
            prontos!
          </strong>

          <p className="mt-1 text-sm text-brand-muted">
            Os confrontos foram
            preparados. Na
            prÃ³xima etapa
            entraremos na
            simulaÃ§Ã£o.
          </p>
        </div>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <section>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-primary">
                OS TIMES
              </span>

              <h2 className="mt-2 text-2xl font-extrabold">
                Elencos
                completos
              </h2>
            </div>

            <span className="text-xs text-brand-muted">
              A maior mÃ©dia nÃ£o
              garante a vitÃ³ria
            </span>
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {members.map(
              (
                member,
              ) => (
                <div
                  key={
                    member.id
                  }
                  className="space-y-3"
                >
                  <DraftMiniPitch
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
                    players={memberPlayers(
                      member.id,
                    )}
                    highlighted={
                      member.id ===
                      currentMember.id
                    }
                  />

                  <div className="flex items-center justify-between rounded-xl border border-brand-border bg-brand-surface px-4 py-3">
                    <div>
                      <span className="block text-[9px] font-bold uppercase text-brand-muted">
                        MÃ©dia do
                        time
                      </span>

                      <strong className="text-lg text-emerald-300">
                        {teamAverage(
                          member.id,
                        ).toFixed(
                          1,
                        )}
                      </strong>
                    </div>

                    <span
                      className={
                        member.is_ready
                          ? "rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-bold text-emerald-300"
                          : "rounded-full bg-amber-400/10 px-3 py-1 text-xs font-bold text-amber-300"
                      }
                    >
                      {member.is_ready
                        ? "Pronto"
                        : "Preparando"}
                    </span>
                  </div>
                </div>
              ),
            )}
          </div>
        </section>

        <aside className="space-y-6">
          <section className="rounded-2xl border border-brand-border bg-brand-surface p-5">
            <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-primary">
              SUA ESTRATÃ‰GIA
            </span>

            <h2 className="mt-2 text-2xl font-extrabold">
              Como vocÃª vai
              jogar?
            </h2>

            <label className="mt-5 block text-xs font-bold uppercase text-brand-muted">
              Estilo de jogo
            </label>

            <select
              value={
                selectedStyle
              }
              disabled={
                saving ||
                currentMember
                  .is_ready ||
                room.status !==
                  "LINEUP"
              }
              onChange={(
                event,
              ) =>
                setSelectedStyle(
                  event.target
                    .value as PlayStyle,
                )
              }
              className="mt-2 w-full rounded-xl border border-brand-border bg-brand-background px-4 py-3 outline-none focus:border-brand-secondary disabled:opacity-60"
            >
              {playStyles.map(
                (
                  style,
                ) => (
                  <option
                    key={
                      style.value
                    }
                    value={
                      style.value
                    }
                  >
                    {style.name}
                  </option>
                ),
              )}
            </select>

            <p className="mt-2 text-xs text-brand-muted">
              {
                playStyles.find(
                  (
                    style,
                  ) =>
                    style.value ===
                    selectedStyle,
                )
                  ?.description
              }
            </p>

            <span className="mt-5 block text-xs font-bold uppercase text-brand-muted">
              Mentalidade
            </span>

            <div className="mt-2 grid grid-cols-2 gap-2">
              {mentalities.map(
                (
                  mentality,
                ) => (
                  <button
                    key={
                      mentality.value
                    }
                    type="button"
                    disabled={
                      saving ||
                      currentMember
                        .is_ready ||
                      room.status !==
                        "LINEUP"
                    }
                    onClick={() =>
                      setSelectedMentality(
                        mentality.value,
                      )
                    }
                    title={
                      mentality.description
                    }
                    className={`rounded-xl border px-3 py-3 text-sm font-bold transition disabled:opacity-60 ${
                      selectedMentality ===
                      mentality.value
                        ? "border-emerald-400 bg-emerald-400/10 text-emerald-300"
                        : "border-brand-border bg-brand-background/50 text-brand-muted hover:border-brand-secondary/60"
                    }`}
                  >
                    {
                      mentality.name
                    }
                  </button>
                ),
              )}
            </div>

            <div className="mt-5 rounded-xl border border-brand-border bg-brand-background/50 p-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-brand-muted">
                  Compatibilidade
                </span>

                <strong className="text-xl text-emerald-300">
                  {currentMember
                    .tactical_compatibility ??
                    "â€”"}
                  /99
                </strong>
              </div>

              <p className="mt-2 text-xs text-brand-muted">
                Salve para
                calcular o
                encaixe com a
                formaÃ§Ã£o{" "}
                {
                  currentMember
                    .preferred_formation
                }
                .
              </p>
            </div>

            {!currentMember
              .is_ready &&
              room.status ===
                "LINEUP" && (
                <button
                  type="button"
                  disabled={
                    saving
                  }
                  onClick={() =>
                    void saveTactics()
                  }
                  className="mt-5 w-full rounded-xl border border-brand-secondary px-4 py-3 font-bold text-brand-secondary transition hover:bg-brand-secondary/10 disabled:opacity-50"
                >
                  {saving
                    ? "Salvando..."
                    : "Salvar estratÃ©gia"}
                </button>
              )}

            <button
              type="button"
              disabled={
                saving ||
                room.status !==
                  "LINEUP"
              }
              onClick={() =>
                void toggleReady()
              }
              className={`mt-3 w-full rounded-xl px-4 py-4 font-extrabold transition disabled:opacity-50 ${
                currentMember
                  .is_ready
                  ? "border border-red-400/50 bg-red-400/10 text-red-300"
                  : "bg-brand-primary text-white hover:brightness-110"
              }`}
            >
              {currentMember
                .is_ready
                ? "Cancelar pronto"
                : "Estou pronto"}
            </button>
          </section>

          <section className="rounded-2xl border border-brand-border bg-brand-surface p-5">
            <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-primary">
              CONFRONTOS
            </span>

            <h2 className="mt-2 text-xl font-extrabold">
              {room.match_format ===
              "LEAGUE"
                ? "Tabela inicial"
                : "Chave inicial"}
            </h2>

            <div className="mt-4 space-y-3">
              {matches.map(
                (
                  match,
                ) => (
                  <MatchCard
                    key={
                      match.id
                    }
                    match={
                      match
                    }
                    members={
                      members
                    }
                    getName={
                      memberName
                    }
                  />
                ),
              )}

              {matches.length ===
                0 && (
                <p className="rounded-xl bg-brand-background/50 p-4 text-sm text-brand-muted">
                  Os confrontos
                  ainda estÃ£o
                  sendo
                  preparados.
                </p>
              )}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

function Summary({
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

      <strong className="mt-1 block text-sm text-brand-secondary">
        {value}
      </strong>
    </div>
  );
}

function MatchCard({
  match,
  members,
  getName,
}: {
  match: DraftMatch;
  members: DraftMember[];
  getName: (
    member: DraftMember,
  ) => string;
}) {
  const home =
    members.find(
      (
        member,
      ) =>
        member.id ===
        match.home_member_id,
    );

  const away =
    members.find(
      (
        member,
      ) =>
        member.id ===
        match.away_member_id,
    );

  const stage =
    match.stage ===
    "FINAL"
      ? "Final"
      : match.stage ===
          "SEMIFINAL"
        ? "Semifinal"
        : `Rodada ${match.round_number}`;

  return (
    <article className="rounded-xl border border-brand-border bg-brand-background/50 p-4">
      <span className="text-[9px] font-extrabold uppercase text-brand-primary">
        {stage}
      </span>

      <div className="mt-2 flex items-center justify-between gap-3 text-sm">
        <strong className="min-w-0 flex-1 truncate">
          {home
            ? getName(home)
            : "A definir"}
        </strong>

        <span className="text-xs font-bold text-brand-muted">
          Ã—
        </span>

        <strong className="min-w-0 flex-1 truncate text-right">
          {away
            ? getName(away)
            : "A definir"}
        </strong>
      </div>
    </article>
  );
}