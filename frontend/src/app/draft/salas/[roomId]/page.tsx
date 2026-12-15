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
  useRef,
  useState,
} from "react";

import { createClient } from "@/lib/supabase/client";

import type {
  Database,
} from "@/types/database.types";

type DraftRoom =
  Database["public"]["Tables"]["draft_rooms"]["Row"];

type DraftMember =
  Database["public"]["Tables"]["draft_room_members"]["Row"];

type Team =
  Database["public"]["Tables"]["teams"]["Row"];

type DraftFormation =
  | "1-1-2"
  | "1-2-1"
  | "1-0-3"
  | "2-0-2"
  | "2-1-1"
  | "3-0-1";

type ProfileSummary = {
  id: string;
  full_name: string;
  username: string | null;
};

const formationOptions: {
  value: DraftFormation;
  description: string;
}[] = [
  {
    value: "1-1-2",
    description: "Ofensiva",
  },
  {
    value: "1-2-1",
    description: "Equilibrada",
  },
  {
    value: "1-0-3",
    description: "Tudo ou nada",
  },
  {
    value: "2-0-2",
    description: "Jogo direto",
  },
  {
    value: "2-1-1",
    description: "Compacta",
  },
  {
    value: "3-0-1",
    description: "Retranca",
  },
];

const statusLabels: Record<
  string,
  string
> = {
  WAITING: "Preparação",
  DRAWING: "Sorteando jogadores",
  AUCTION: "Leilão",
  LINEUP: "Escalação",
  SCORING: "Partidas",
  FINISHED: "Finalizada",
  CANCELLED: "Cancelada",
};

export default function DraftRoomPage() {
  const params = useParams<{
    roomId: string;
  }>();

  const roomId = params.roomId;

  const router =
    useRouter();

  const supabase = useMemo(
    () => createClient(),
    [],
  );

  const formInitialized = useRef(false);

  const [
    room,
    setRoom,
  ] = useState<DraftRoom | null>(
    null,
  );

  const [
    members,
    setMembers,
  ] = useState<DraftMember[]>(
    [],
  );

  const [
    teams,
    setTeams,
  ] = useState<Team[]>(
    [],
  );

  const [
    profiles,
    setProfiles,
  ] = useState<
    Record<string, ProfileSummary>
  >({});

  const [
    currentUserId,
    setCurrentUserId,
  ] = useState<string | null>(
    null,
  );

  const [
    formation,
    setFormation,
  ] = useState<DraftFormation>(
    "1-2-1",
  );

  const [
    selectedTeamKey,
    setSelectedTeamKey,
  ] = useState("");

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    refreshing,
    setRefreshing,
  ] = useState(false);

  const [
    saving,
    setSaving,
  ] = useState(false);

  const [
    changingReady,
    setChangingReady,
  ] = useState(false);

  const [
    startingAuction,
    setStartingAuction,
    ] = useState(false);

  const [
    addingBots,
    setAddingBots,
  ] = useState(false);

  const [
    copied,
    setCopied,
  ] = useState(false);

  const [
    message,
    setMessage,
  ] = useState("");

  const [
    errorMessage,
    setErrorMessage,
  ] = useState("");

  const loadRoom = useCallback(
    async (
      initial = false,
    ) => {
      if (initial) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      try {
        const {
          data: {
            user,
          },
        } =
          await supabase.auth.getUser();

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
          teamsResult,
        ] = await Promise.all([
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
                ascending: true,
              },
            ),

          supabase
            .from("teams")
            .select("*")
            .eq(
              "competition",
              "Campeonato Paraense",
            )
            .eq(
              "season",
              2027,
            )
            .eq(
              "active",
              true,
            )
            .order(
              "display_order",
              {
                ascending: true,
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
            "Sala não encontrada ou você não participa dela.",
          );
        }

        if (
          membersResult.error
        ) {
          throw membersResult.error;
        }

        if (
          teamsResult.error
        ) {
          throw teamsResult.error;
        }

        if (
            roomResult.data.status ===
            "AUCTION"
        ) {
            router.replace(
                `/draft/salas/${roomId}/leilao`,
            );

            return;
        }

        const loadedMembers =
          membersResult.data ??
          [];

        const currentMembership =
          loadedMembers.find(
            (
              member,
            ) =>
              member.user_id ===
              user.id,
          );

        if (
          !currentMembership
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
          ProfileSummary[] = [];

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
              "Erro ao carregar participantes:",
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

        setTeams(
          teamsResult.data ??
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
          !formInitialized.current
        ) {
          setFormation(
            currentMembership
              .preferred_formation as DraftFormation,
          );

          setSelectedTeamKey(
            currentMembership
              .selected_team_key ??
              "",
          );

          formInitialized.current =
            true;
        }

        setErrorMessage(
          "",
        );
      } catch (
        error
      ) {
        console.error(
          "Erro ao carregar sala do Draft:",
          error,
        );

        setErrorMessage(
          error instanceof
            Error
            ? error.message
            : "Não foi possível carregar a sala.",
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
    void loadRoom(
      true,
    );

    const intervalId =
      window.setInterval(
        () => {
          void loadRoom(
            false,
          );
        },
        5000,
      );

    return () => {
      window.clearInterval(
        intervalId,
      );
    };
  }, [
    loadRoom,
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

  const selectedByOtherMembers =
    useMemo(
      () =>
        new Set(
          members
            .filter(
              (
                member,
              ) =>
                member.id !==
                currentMember?.id,
            )
            .map(
              (
                member,
              ) =>
                member
                  .selected_team_key,
            )
            .filter(
              (
                teamKey,
              ): teamKey is string =>
                Boolean(
                  teamKey,
                ),
            ),
        ),
      [
        currentMember?.id,
        members,
      ],
    );

  const humanMembers =
    members.filter(
        (
        member,
        ) =>
        !member.is_bot,
    );

  const allReady =
    room?.mode === "BOT"
        ? humanMembers.length >= 1 &&
        humanMembers.every(
            (
            member,
            ) =>
            member.is_ready &&
            Boolean(
                member.selected_team_key,
            ),
        )
        : members.length >= 2 &&
        members.every(
            (
            member,
            ) =>
            member.is_ready &&
            Boolean(
                member.selected_team_key,
            ),
        );

  const isOwner =
    room?.created_by ===
    currentUserId;

  async function copyCode() {
    if (
      !room
    ) {
      return;
    }

    try {
      await navigator
        .clipboard
        .writeText(
          room.code,
        );

      setCopied(
        true,
      );

      setErrorMessage(
        "",
      );

      window.setTimeout(
        () => {
          setCopied(
            false,
          );
        },
        2500,
      );
    } catch {
      setErrorMessage(
        "Não foi possível copiar o código.",
      );
    }
  }

  async function shareRoom() {
    if (
      !room
    ) {
      return;
    }

    const invitation =
      `Entre na sala ${room.name} do Draft Charqueons. ` +
      `Código: ${room.code}`;

    try {
      if (
        navigator.share
      ) {
        await navigator.share(
          {
            title:
              "Draft Charqueons",

            text:
              invitation,

            url:
              window.location.href,
          },
        );

        return;
      }

      await navigator
        .clipboard
        .writeText(
          `${invitation}\n${window.location.href}`,
        );

      setMessage(
        "Convite copiado. Agora é só enviar aos participantes.",
      );
    } catch (
      error
    ) {
      if (
        error instanceof
          DOMException &&
        error.name ===
          "AbortError"
      ) {
        return;
      }

      setErrorMessage(
        "Não foi possível compartilhar o convite.",
      );
    }
  }

  async function saveSetup() {
    if (
      !room ||
      !currentMember
    ) {
      return;
    }

    const selectedTeam =
      teams.find(
        (
          team,
        ) =>
          team.id ===
          selectedTeamKey,
      );

    if (
      !selectedTeam
    ) {
      setErrorMessage(
        "Escolha um clube para continuar.",
      );

      return;
    }

    setSaving(
      true,
    );

    setMessage(
      "",
    );

    setErrorMessage(
      "",
    );

    const {
      error,
    } =
      await supabase.rpc(
        "update_draft_member_setup",
        {
          p_room_id:
            room.id,

          p_formation:
            formation,

          p_team_key:
            selectedTeam.id,

          p_team_name:
            selectedTeam.name,

          p_team_abbreviation:
            selectedTeam
              .abbreviation,
        },
      );

    if (
      error
    ) {
      console.error(
        "Erro ao salvar preparação:",
        error,
      );

      setErrorMessage(
        error.message ||
          "Não foi possível salvar sua preparação.",
      );

      setSaving(
        false,
      );

      return;
    }

    setMessage(
      "Clube e formação salvos. Agora você pode ficar pronto.",
    );

    setSaving(
      false,
    );

    await loadRoom(
      false,
    );
  }

  async function toggleReady() {
    if (
      !room ||
      !currentMember
    ) {
      return;
    }

    if (
      !currentMember
        .is_ready &&
      !currentMember
        .selected_team_key
    ) {
      setErrorMessage(
        "Salve seu clube e sua formação antes de ficar pronto.",
      );

      return;
    }

    setChangingReady(
      true,
    );

    setMessage(
      "",
    );

    setErrorMessage(
      "",
    );

    const nextReadyState =
      !currentMember
        .is_ready;

    const {
      error,
    } =
      await supabase.rpc(
        "set_draft_member_ready",
        {
          p_room_id:
            room.id,

          p_ready:
            nextReadyState,
        },
      );

    if (
      error
    ) {
      console.error(
        "Erro ao alterar prontidão:",
        error,
      );

      setErrorMessage(
        error.message ||
          "Não foi possível atualizar seu estado.",
      );

      setChangingReady(
        false,
      );

      return;
    }

    setMessage(
      nextReadyState
        ? "Você está pronto para o Draft!"
        : "Você voltou para a preparação.",
    );

    setChangingReady(
      false,
    );

    await loadRoom(
      false,
    );
  }

    async function addBots() {
    if (
      !room ||
      !isOwner ||
      room.mode !== "BOT"
    ) {
      return;
    }

    setAddingBots(true);
    setMessage("");
    setErrorMessage("");

    const {
      data,
      error,
    } = await supabase.rpc(
      "fill_draft_room_with_bots",
      {
        p_room_id: room.id,
      },
    );

    if (error) {
      console.error(
        "Erro ao adicionar bots:",
        error,
      );

      setErrorMessage(
        error.message ||
          "Não foi possível adicionar os bots.",
      );

      setAddingBots(false);
      return;
    }

    const addedCount =
      Number(data ?? 0);

    setMessage(
      addedCount === 1
        ? "Bot adicionado à sala."
        : "A sala já está completa.",
    );

    setAddingBots(false);

    await loadRoom(false);
  }

  async function startAuction() {
    if (
        !room ||
        !isOwner
    ) {
        return;
    }

    if (
        !allReady
    ) {
        setErrorMessage(
        room.mode === "BOT"
            ? "Escolha seu clube e fique pronto antes de iniciar."
            : "É necessário ter pelo menos dois participantes e todos devem estar prontos.",
        );

        return;
    }

    setStartingAuction(
        true,
    );

    setMessage(
        "",
    );

    setErrorMessage(
        "",
    );

    const {
        data,
        error,
    } =
        await supabase.rpc(
        "start_draft_auction",
        {
            p_room_id:
            room.id,
        },
        );

    if (
        error
    ) {
        console.error(
        "Erro ao iniciar leilão:",
        error,
        );

        setErrorMessage(
        error.message ||
            "Não foi possível iniciar o leilão.",
        );

        setStartingAuction(
        false,
        );

        return;
    }

    const result =
        data?.[0];

    if (
        !result ||
        result.room_status !==
        "AUCTION"
    ) {
        setErrorMessage(
        "O servidor não confirmou o início do leilão.",
        );

        setStartingAuction(
        false,
        );

        return;
    }

    router.push(
        `/draft/salas/${room.id}/leilao`,
    );
    }

  if (
    loading
  ) {
    return (
      <div className="mx-auto max-w-7xl rounded-2xl border border-brand-border bg-brand-surface p-8 text-brand-muted">
        Carregando sala do
        Draft...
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
          ← Voltar para o
          Draft
        </Link>

        <div className="mt-6 rounded-2xl border border-red-400/30 bg-red-400/10 p-6 text-red-200">
          {errorMessage ||
            "Não foi possível abrir esta sala."}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/draft"
          className="text-sm font-bold text-brand-secondary transition hover:text-brand-secondary-hover"
        >
          ← Voltar para o
          Draft
        </Link>

        <button
          type="button"
          disabled={
            refreshing
          }
          onClick={() => {
            void loadRoom(
              false,
            );
          }}
          className="text-sm font-bold text-brand-muted transition hover:text-white disabled:opacity-50"
        >
          {refreshing
            ? "Atualizando..."
            : "Atualizar sala"}
        </button>
      </div>

      <section className="mt-6 rounded-3xl border border-brand-border bg-brand-surface p-6 sm:p-8">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-brand-primary">
              {statusLabels[
                room.status
              ] ??
                room.status}
            </span>

            <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
              {room.name}
            </h1>

            <p className="mt-2 text-brand-muted">
              Prepare seu clube
              enquanto os outros
              participantes entram
              na sala.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="rounded-xl border border-brand-border bg-brand-background/60 px-4 py-3">
              <span className="block text-[9px] font-bold uppercase tracking-wider text-brand-muted">
                Código da sala
              </span>

              <strong className="mt-1 block text-xl tracking-[0.22em] text-brand-secondary">
                {room.code}
              </strong>
            </div>

            <button
              type="button"
              onClick={() => {
                void copyCode();
              }}
              className={
                copied
                  ? "rounded-xl border border-emerald-400/40 bg-emerald-400/10 px-4 py-3 text-sm font-bold text-emerald-300"
                  : "rounded-xl border border-brand-secondary/40 px-4 py-3 text-sm font-bold text-brand-secondary transition hover:bg-brand-secondary/10"
              }
            >
              {copied
                ? "✓ Código copiado"
                : "Copiar código"}
            </button>

            <button
              type="button"
              onClick={() => {
                void shareRoom();
              }}
              className="rounded-xl bg-brand-secondary px-4 py-3 text-sm font-extrabold text-slate-950 transition hover:bg-brand-secondary-hover"
            >
              Compartilhar
            </button>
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

      {message && (
        <div
          role="status"
          className="mt-5 rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-4 text-sm text-emerald-300"
        >
          {message}
        </div>
      )}

      <section className="mt-6 rounded-2xl border border-brand-border bg-brand-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-primary">
              PARTICIPANTES
            </span>

            <h2 className="mt-1 text-xl font-extrabold">
              {
                members.length
              }
              /
              {
                room.max_participants
              }{" "}
              na sala
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs text-brand-muted">
              Atualização automática
              a cada 5 segundos
            </span>
          </div>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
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

              const participantName =
                member.is_bot
                  ? member.bot_name ??
                    "Bot"
                  : profile
                        ?.full_name ??
                    `Participante ${member.seat_number}`;

              const isCurrentUser =
                member.user_id ===
                currentUserId;

              return (
                <article
                  key={
                    member.id
                  }
                  className="rounded-xl border border-brand-border bg-brand-background/50 p-4"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-secondary/15 text-sm font-extrabold text-brand-secondary">
                        {getInitials(
                        participantName,
                        )}
                    </span>

                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start gap-2">
                        <strong className="min-w-0 break-words text-sm leading-5">
                            {participantName}
                        </strong>

                        {isCurrentUser && (
                            <span className="shrink-0 rounded-full bg-brand-secondary/10 px-2 py-0.5 text-[9px] font-extrabold uppercase text-brand-secondary">
                            Você
                            </span>
                        )}

                        {room.created_by ===
                            member.user_id && (
                            <span
                            className="shrink-0"
                            title="Líder da sala"
                            >
                            👑
                            </span>
                        )}
                        </div>

                        <p className="mt-1 break-words text-xs leading-4 text-brand-muted">
                        {member
                            .selected_team_name ??
                            "Escolhendo clube"}
                        </p>
                    </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-brand-border pt-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-brand-muted">
                        Assento {member.seat_number}
                    </span>

                    <span
                        className={
                        member.is_ready
                            ? "shrink-0 rounded-full bg-emerald-400/10 px-2 py-1 text-[9px] font-extrabold uppercase text-emerald-300"
                            : "shrink-0 rounded-full bg-amber-400/10 px-2 py-1 text-[9px] font-extrabold uppercase text-amber-300"
                        }
                    >
                        {member.is_ready
                        ? "Pronto"
                        : "Aguardando"}
                    </span>
                    </div>
                </article>
              );
            },
          )}

          {Array.from({
            length: Math.max(
              0,
              room.max_participants -
                members.length,
            ),
          }).map(
            (
              _,
              index,
            ) => {
              const canAddBot =
                index === 0 &&
                room.mode === "BOT" &&
                isOwner &&
                room.status ===
                  "WAITING";

              if (canAddBot) {
                return (
                  <button
                    key={`empty-${index}`}
                    type="button"
                    disabled={addingBots}
                    onClick={() => {
                      void addBots();
                    }}
                    className="flex min-h-20 items-center justify-center gap-2 rounded-xl border border-dashed border-brand-secondary/50 bg-brand-secondary/5 p-4 text-center text-sm font-bold text-brand-secondary transition hover:border-brand-secondary hover:bg-brand-secondary/10 disabled:cursor-wait disabled:opacity-50"
                  >
                    <span className="text-xl leading-none">
                      +
                    </span>

                    <span>
                      {addingBots
                        ? "Adicionando..."
                        : "Adicionar bot"}
                    </span>
                  </button>
                );
              }

              return (
                <article
                  key={`empty-${index}`}
                  className="flex min-h-20 items-center justify-center rounded-xl border border-dashed border-brand-border bg-brand-background/20 p-4 text-center text-xs text-brand-muted"
                >
                  Vaga livre
                </article>
              );
            },
          )}
        </div>
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="rounded-2xl border border-brand-border bg-brand-surface p-5 sm:p-6">
          <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-primary">
            SEU CLUBE
          </span>

          <h2 className="mt-2 text-2xl font-extrabold">
            Escolha um time do
            Parazão 2027
          </h2>

          <p className="mt-2 text-sm text-brand-muted">
            Cada clube pode ser
            escolhido por apenas um
            participante dentro da
            sala.
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {teams.map(
              (
                team,
              ) => {
                const unavailable =
                  selectedByOtherMembers.has(
                    team.id,
                  );

                const selected =
                  selectedTeamKey ===
                  team.id;

                return (
                  <button
                    key={
                      team.id
                    }
                    type="button"
                    disabled={
                      unavailable ||
                      room.status !==
                        "WAITING"
                    }
                    onClick={() => {
                      setSelectedTeamKey(
                        team.id,
                      );

                      setMessage(
                        "",
                      );

                      setErrorMessage(
                        "",
                      );
                    }}
                    className={`min-h-28 rounded-xl border p-4 text-left transition ${
                      selected
                        ? "border-brand-primary bg-brand-primary/10"
                        : unavailable
                          ? "cursor-not-allowed border-brand-border bg-brand-background/20 opacity-40"
                          : "border-brand-border bg-brand-background/50 hover:border-brand-secondary/60"
                    }`}
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-xs font-extrabold text-white">
                      {
                        team.abbreviation
                      }
                    </span>

                    <strong className="mt-3 block text-sm leading-5">
                      {
                        team.name
                      }
                    </strong>

                    {unavailable && (
                      <span className="mt-1 block text-[10px] font-bold uppercase text-brand-muted">
                        Já escolhido
                      </span>
                    )}
                  </button>
                );
              },
            )}
          </div>

          <div className="mt-7 border-t border-brand-border pt-6">
            <h3 className="text-lg font-extrabold">
              Sua formação
            </h3>

            <p className="mt-1 text-sm text-brand-muted">
              Ela poderá ser
              ajustada novamente
              antes das partidas.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {formationOptions.map(
                (
                  option,
                ) => (
                  <button
                    key={
                      option.value
                    }
                    type="button"
                    disabled={
                      room.status !==
                      "WAITING"
                    }
                    onClick={() => {
                      setFormation(
                        option.value,
                      );
                    }}
                    className={`rounded-xl border p-4 text-left transition ${
                      formation ===
                      option.value
                        ? "border-brand-primary bg-brand-primary/10 text-brand-primary"
                        : "border-brand-border bg-brand-background/50 hover:border-brand-secondary/50"
                    }`}
                  >
                    <strong className="block text-base">
                      {
                        option.value
                      }
                    </strong>

                    <span className="mt-1 block text-xs text-brand-muted">
                      {
                        option.description
                      }
                    </span>
                  </button>
                ),
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={
              saving ||
              !selectedTeamKey ||
              room.status !==
                "WAITING"
            }
            onClick={() => {
              void saveSetup();
            }}
            className="mt-6 w-full rounded-xl bg-brand-primary px-5 py-3.5 font-extrabold text-white transition hover:bg-brand-primary-hover disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
          >
            {saving
              ? "Salvando..."
              : "Salvar clube e formação"}
          </button>
        </section>

        <aside className="space-y-5">
          <section className="rounded-2xl border border-brand-border bg-brand-surface p-5">
            <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-primary">
              RESUMO DA PARTIDA
            </span>

            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <SummaryCard
                label="Orçamento"
                value={`${room.initial_budget} moedas`}
              />

              <SummaryCard
                label="Em campo"
                value={`${room.players_per_team} jogadores`}
              />

              <SummaryCard
                label="Lotes"
                value={String(
                  room.player_pool_size,
                )}
              />

              <SummaryCard
                label="Tempo por lote"
                value={`${room.bid_timer_seconds}s`}
              />

              <SummaryCard
                label="Formato"
                value={
                  room.match_format ===
                  "LEAGUE"
                    ? "Pontos corridos"
                    : "Mata-mata"
                }
              />

              <SummaryCard
                label="Modo"
                value={
                  room.mode ===
                  "PVP"
                    ? "PvP"
                    : "Contra bots"
                }
              />
            </div>
          </section>

          <section className="rounded-2xl border border-brand-primary/30 bg-brand-primary/5 p-5">
            <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-muted">
              ESPAÇO DO
              PATROCINADOR
            </span>

            <div className="mt-4 flex min-h-28 items-center justify-center overflow-hidden rounded-xl bg-white px-5 py-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/uniesamaz-negativo.png"
                alt="Uniesamaz"
                className="max-h-20 w-full max-w-full object-contain"
              />
            </div>

            <button
              type="button"
              disabled={
                changingReady ||
                room.status !==
                  "WAITING"
              }
              onClick={() => {
                void toggleReady();
              }}
              className={
                currentMember.is_ready
                  ? "mt-5 w-full rounded-xl border border-amber-400/40 bg-amber-400/10 px-5 py-3.5 font-extrabold text-amber-200 transition hover:bg-amber-400/15 disabled:opacity-50"
                  : "mt-5 w-full rounded-xl bg-emerald-400 px-5 py-3.5 font-extrabold text-slate-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
              }
            >
              {changingReady
                ? "Atualizando..."
                : currentMember.is_ready
                  ? "Voltar à preparação"
                  : "Estou pronto"}
            </button>

            <p className="mt-3 text-center text-xs leading-5 text-brand-muted">
              {currentMember.is_ready
                ? "Seu clube está confirmado. Aguarde os outros participantes."
                : "Escolha o clube, salve a formação e confirme quando terminar."}
            </p>
          </section>

          {isOwner && (
            <section className="rounded-2xl border border-brand-border bg-brand-surface p-5">
                <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-secondary">
                CONTROLE DO LÍDER
                </span>

                <p className="mt-3 text-sm leading-6 text-brand-muted">
                {allReady
                    ? room.mode ===
                    "BOT"
                    ? "Sua preparação está concluída. Os bots serão adicionados automaticamente."
                    : "Todos estão prontos. O sorteio dos jogadores já pode começar."
                    : room.mode ===
                        "BOT"
                    ? "Escolha seu clube, salve e marque que está pronto."
                    : "O leilão exige pelo menos dois participantes e todos precisam estar prontos."}
                </p>

                <div
                className={`mt-4 rounded-xl border p-3 text-center text-sm font-bold ${
                    allReady
                    ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                    : "border-amber-400/30 bg-amber-400/10 text-amber-300"
                }`}
                >
                {allReady
                    ? "✓ Sala pronta para o sorteio"
                    : room.mode ===
                        "BOT"
                    ? "Aguardando sua confirmação"
                    : `${
                        members.filter(
                            (
                            member,
                            ) =>
                            member.is_ready,
                        ).length
                        }/${members.length} participantes prontos`}
                </div>

                <button
                type="button"
                disabled={
                    !allReady ||
                    startingAuction ||
                    room.status !==
                    "WAITING"
                }
                onClick={() => {
                    void startAuction();
                }}
                className="mt-4 w-full rounded-xl bg-brand-primary px-5 py-3.5 font-extrabold text-white transition hover:bg-brand-primary-hover disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
                >
                {startingAuction
                    ? "Sorteando jogadores..."
                    : "Iniciar leilão"}
                </button>

                <p className="mt-3 text-center text-xs leading-5 text-brand-muted">
                Depois de iniciado, os clubes e as formações não poderão ser alterados.
                </p>
            </section>
            )}
        </aside>
      </div>
    </div>
  );
}

function SummaryCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-brand-background/50 p-3">
      <span className="block text-[9px] font-bold uppercase tracking-wider text-brand-muted">
        {label}
      </span>

      <strong className="mt-1 block text-sm">
        {value}
      </strong>
    </div>
  );
}

function getInitials(
  name: string,
) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(
      0,
      2,
    )
    .map(
      (
        part,
      ) =>
        part[0],
    )
    .join("")
    .toUpperCase();
}