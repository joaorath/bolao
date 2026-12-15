"use client";

import Link from "next/link";

import {
  type FormEvent,
  useCallback,
  useEffect,
  useMemo,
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

type UserRoom = {
  room: DraftRoom;
  membership: DraftMember;
};

type DraftMode =
  | "PVP"
  | "BOT";

type DraftFormation =
  | "1-1-2"
  | "1-2-1"
  | "1-0-3"
  | "2-0-2"
  | "2-1-1"
  | "3-0-1";

type DraftMatchFormat =
  | "LEAGUE"
  | "KNOCKOUT";

const formationOptions: {
  value: DraftFormation;
  label: string;
  description: string;
}[] = [
  {
    value: "1-1-2",
    label: "1-1-2",
    description: "Ofensiva",
  },
  {
    value: "1-2-1",
    label: "1-2-1",
    description: "Equilibrada",
  },
  {
    value: "1-0-3",
    label: "1-0-3",
    description: "Tudo ou nada",
  },
  {
    value: "2-0-2",
    label: "2-0-2",
    description: "Jogo direto",
  },
  {
    value: "2-1-1",
    label: "2-1-1",
    description: "Compacta",
  },
  {
    value: "3-0-1",
    label: "3-0-1",
    description: "Retranca",
  },
];

const statusLabels: Record<
  string,
  string
> = {
  WAITING: "Aguardando participantes",
  DRAWING: "Sorteando jogadores",
  AUCTION: "Leilão em andamento",
  LINEUP: "Montando equipes",
  SCORING: "Calculando pontuação",
  FINISHED: "Finalizada",
  CANCELLED: "Cancelada",
};

const statusStyles: Record<
  string,
  string
> = {
  WAITING:
    "border-amber-400/30 bg-amber-400/10 text-amber-300",

  DRAWING:
    "border-brand-secondary/30 bg-brand-secondary/10 text-brand-secondary",

  AUCTION:
    "border-brand-primary/30 bg-brand-primary/10 text-brand-primary",

  LINEUP:
    "border-violet-400/30 bg-violet-400/10 text-violet-300",

  SCORING:
    "border-sky-400/30 bg-sky-400/10 text-sky-300",

  FINISHED:
    "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",

  CANCELLED:
    "border-slate-400/30 bg-slate-400/10 text-slate-400",
};

export default function DraftPage() {
  const supabase = useMemo(
    () => createClient(),
    [],
  );

  const [
    rooms,
    setRooms,
  ] = useState<UserRoom[]>([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    refreshing,
    setRefreshing,
  ] = useState(false);

  const [
    creating,
    setCreating,
  ] = useState(false);

  const [
    joining,
    setJoining,
  ] = useState(false);

  const [
    deletingRoomId,
    setDeletingRoomId,
  ] = useState<string | null>(
    null,
  );

  const [
    errorMessage,
    setErrorMessage,
  ] = useState("");

  const [
    successMessage,
    setSuccessMessage,
  ] = useState("");

  const [
    copiedRoomCode,
    setCopiedRoomCode,
  ] = useState<string | null>(
    null,
  );

  const [
    roomName,
    setRoomName,
  ] = useState(
    "Draft Charqueons",
  );

  const [
    mode,
    setMode,
  ] =
    useState<DraftMode>("PVP");

  const [
  formation,
  setFormation,
] =
  useState<DraftFormation>(
    "1-2-1",
  );

const [
  matchFormat,
  setMatchFormat,
] =
  useState<DraftMatchFormat>(
    "KNOCKOUT",
  );

const playerPoolSize =
  "28";

  const [
    maxParticipants,
    setMaxParticipants,
  ] = useState("4");

  const [
    bidTimer,
    setBidTimer,
  ] = useState("20");

  const [
    inviteCode,
    setInviteCode,
  ] = useState("");

  const loadRooms = useCallback(
    async (
      showInitialLoading = false,
    ) => {
      if (showInitialLoading) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      setErrorMessage("");

      try {
        const {
          data: { user },
        } =
          await supabase.auth.getUser();

        if (!user) {
          throw new Error(
            "Sua sessão expirou. Entre novamente.",
          );
        }

        const {
          data: memberships,
          error: membershipError,
        } = await supabase
          .from(
            "draft_room_members",
          )
          .select("*")
          .eq("user_id", user.id)
          .order("joined_at", {
            ascending: false,
          });

        if (membershipError) {
          console.error(
            "Erro ao carregar participações:",
            membershipError,
          );

          throw new Error(
            "Não foi possível carregar suas salas.",
          );
        }

        if (
          !memberships ||
          memberships.length === 0
        ) {
          setRooms([]);
          return;
        }

        const roomIds =
          memberships.map(
            (membership) =>
              membership.room_id,
          );

        const {
          data: roomData,
          error: roomError,
        } = await supabase
          .from("draft_rooms")
          .select("*")
          .in("id", roomIds)
          .order("created_at", {
            ascending: false,
          });

        if (roomError) {
          console.error(
            "Erro ao carregar salas:",
            roomError,
          );

          throw new Error(
            "Não foi possível carregar os dados das salas.",
          );
        }

        const membershipByRoom =
          new Map(
            memberships.map(
              (membership) => [
                membership.room_id,
                membership,
              ],
            ),
          );

        const combinedRooms =
          (roomData ?? [])
            .map((roomDataItem) => {
              const membership =
                membershipByRoom.get(
                  roomDataItem.id,
                );

              if (!membership) {
                return null;
              }

              return {
                room: roomDataItem,
                membership,
              };
            })
            .filter(
              (
                item,
              ): item is UserRoom =>
                item !== null,
            );

        setRooms(combinedRooms);
      } catch (error) {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Não foi possível carregar o Draft.",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [supabase],
  );

  useEffect(() => {
    void loadRooms(true);
  }, [loadRooms]);

  async function handleCreateRoom(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");

    const normalizedName =
      roomName.trim();

    const parsedParticipants =
      Number(maxParticipants);

    const parsedTimer =
      Number(bidTimer);

    if (
      normalizedName.length < 3
    ) {
      setErrorMessage(
        "Informe um nome com pelo menos três caracteres.",
      );

      return;
    }

    setCreating(true);

    const {
      data,
      error,
    } = await supabase.rpc(
      "create_draft_room",
      {
        p_name: normalizedName,
        p_mode: mode,
        p_max_participants:
          parsedParticipants,
        p_bid_timer_seconds:
          parsedTimer,
        p_formation: formation,
        p_match_format:
          matchFormat,
        p_player_pool_size:
          Number(playerPoolSize),
      },
    );

    if (error) {
      console.error(
        "Erro ao criar sala:",
        error,
      );

      setErrorMessage(
        error.message ||
          "Não foi possível criar a sala.",
      );

      setCreating(false);
      return;
    }

    const createdRoom =
      data?.[0];

    setSuccessMessage(
      createdRoom
        ? `Sala criada! Código: ${createdRoom.room_code}`
        : "Sala criada com sucesso.",
    );

    setCreating(false);

    await loadRooms(false);
  }

  async function handleJoinRoom(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");

    const normalizedCode =
      inviteCode
        .trim()
        .toUpperCase();

    if (
      normalizedCode.length !== 6
    ) {
      setErrorMessage(
        "O código precisa ter seis caracteres.",
      );

      return;
    }

    setJoining(true);

    const {
      data,
      error,
    } = await supabase.rpc(
      "join_draft_room",
      {
        p_code: normalizedCode,
      },
    );

    if (error) {
      console.error(
        "Erro ao entrar na sala:",
        error,
      );

      setErrorMessage(
        error.message ||
          "Não foi possível entrar na sala.",
      );

      setJoining(false);
      return;
    }

    const joinedRoom =
      data?.[0];

    setInviteCode("");

    setSuccessMessage(
      joinedRoom
        ? `Você entrou na sala ${joinedRoom.room_code}.`
        : "Você entrou na sala.",
    );

    setJoining(false);

    await loadRooms(false);
  }

  async function deleteRoom(
    room: DraftRoom,
  ) {
    const confirmed =
      window.confirm(
        `Excluir definitivamente a sala "${room.name}"?\n\nTodos os participantes, jogadores, lances e partidas dessa sala serão removidos.`,
      );

    if (!confirmed) {
      return;
    }

    setDeletingRoomId(
      room.id,
    );

    setErrorMessage("");
    setSuccessMessage("");

    const {
      data,
      error,
    } = await supabase.rpc(
      "delete_draft_room",
      {
        p_room_id:
          room.id,
      },
    );

    if (
      error ||
      data !== true
    ) {
      console.error(
        "Erro ao excluir sala:",
        error,
      );

      setErrorMessage(
        error?.message ||
          "Não foi possível excluir a sala.",
      );

      setDeletingRoomId(
        null,
      );

      return;
    }

    setRooms(
      (currentRooms) =>
        currentRooms.filter(
          (item) =>
            item.room.id !==
            room.id,
        ),
    );

    setSuccessMessage(
      `A sala "${room.name}" foi excluída.`,
    );

    setDeletingRoomId(
      null,
    );
  }

  async function copyRoomCode(
    code: string,
  ) {
    try {
      await navigator.clipboard.writeText(
        code,
      );

      setErrorMessage("");
      setCopiedRoomCode(code);

      window.setTimeout(() => {
        setCopiedRoomCode(
          (currentCode) =>
            currentCode === code
              ? null
              : currentCode,
        );
      }, 2500);
    } catch {
      setCopiedRoomCode(null);

      setErrorMessage(
        "Não foi possível copiar o código.",
      );
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl rounded-2xl border border-brand-border bg-brand-surface p-8 text-brand-muted">
        Carregando suas salas do Draft...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl">
      <Link
        href="/arena"
        className="text-sm font-bold text-brand-secondary transition hover:text-brand-secondary-hover"
      >
        ← Voltar para a Arena
      </Link>

      <section className="mt-6 rounded-3xl border border-brand-border bg-brand-surface p-6 sm:p-8">
        <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-brand-primary">
          DRAFT CHARQUEONS
        </span>

        <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">
          Monte sua equipe
        </h1>

        <p className="mt-3 max-w-3xl leading-7 text-brand-muted">
          Crie uma sala, convide seus amigos e
          dispute os jogadores do futebol
          paraense em um leilão.
        </p>

        <div className="mt-6 flex flex-wrap gap-3 text-xs">
          <FeatureBadge>
            2 a 4 participantes
          </FeatureBadge>

          <FeatureBadge>
            20 a 28 jogadores sorteados
          </FeatureBadge>

          <FeatureBadge>
            5 titulares por equipe
          </FeatureBadge>

          <FeatureBadge>
            PvP vale ranking
          </FeatureBadge>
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

      {successMessage && (
        <div
          role="status"
          className="mt-5 rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-4 text-sm text-emerald-300"
        >
          {successMessage}
        </div>
      )}

      <section className="mt-6 grid gap-5 lg:grid-cols-2">
        <form
          onSubmit={handleCreateRoom}
          className="rounded-2xl border border-brand-border bg-brand-surface p-6"
        >
          <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-primary">
            NOVA SALA
          </span>

          <h2 className="mt-2 text-2xl font-extrabold">
            Criar uma disputa
          </h2>

          <p className="mt-2 text-sm leading-6 text-brand-muted">
            Configure a sala e compartilhe o
            código com os outros participantes.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="mb-2 block text-sm font-bold text-slate-300">
                Nome da sala
              </span>

              <input
                value={roomName}
                onChange={(event) => {
                  setRoomName(
                    event.target.value,
                  );
                }}
                required
                minLength={3}
                maxLength={80}
                className="w-full rounded-xl border border-brand-border bg-brand-background px-4 py-3 outline-none transition focus:border-brand-primary"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-300">
                Modo
              </span>

              <select
                value={mode}
                onChange={(event) => {
                  setMode(
                    event.target
                      .value as DraftMode,
                  );
                }}
                className="w-full rounded-xl border border-brand-border bg-brand-background px-4 py-3 outline-none transition focus:border-brand-primary"
              >
                <option value="PVP">
                  Contra participantes
                </option>

                <option value="BOT">
                  Contra bots
                </option>
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-300">
                Participantes
              </span>

              <select
                value={maxParticipants}
                onChange={(event) => {
                  setMaxParticipants(
                    event.target.value,
                  );
                }}
                className="w-full rounded-xl border border-brand-border bg-brand-background px-4 py-3 outline-none transition focus:border-brand-primary"
              >
                <option value="2">
                  2 participantes
                </option>

                <option value="3">
                  3 participantes
                </option>

                <option value="4">
                  4 participantes
                </option>
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-300">
                Tempo por lote
              </span>

              <select
                value={bidTimer}
                onChange={(event) => {
                  setBidTimer(
                    event.target.value,
                  );
                }}
                className="w-full rounded-xl border border-brand-border bg-brand-background px-4 py-3 outline-none transition focus:border-brand-primary"
              >
                <option value="10">
                  10 segundos
                </option>

                <option value="15">
                  15 segundos
                </option>

                <option value="20">
                  20 segundos
                </option>

                <option value="30">
                  30 segundos
                </option>
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-300">
                Formato da disputa
              </span>

              <select
                value={matchFormat}
                onChange={(event) => {
                  setMatchFormat(
                    event.target
                      .value as DraftMatchFormat,
                  );
                }}
                className="w-full rounded-xl border border-brand-border bg-brand-background px-4 py-3 outline-none transition focus:border-brand-primary"
              >
                <option value="KNOCKOUT">
                  Mata-mata
                </option>

                <option value="LEAGUE">
                  Pontos corridos
                </option>
              </select>
            </label>

            <div className="rounded-xl border border-brand-border bg-brand-background/60 p-4">
              <span className="block text-sm font-bold text-slate-300">
                Total de lotes
              </span>

              <strong className="mt-2 block text-2xl text-brand-secondary">
                28 jogadores
              </strong>

              <span className="mt-1 block text-xs text-brand-muted">
                Quantidade padronizada para todos os Drafts.
              </span>
            </div>

            <div className="rounded-xl border border-brand-border bg-brand-background/60 p-4">
              <span className="block text-sm font-bold text-slate-300">
                Orçamento
              </span>

              <strong className="mt-2 block text-2xl text-brand-primary">
                100 moedas
              </strong>

              <span className="mt-1 block text-xs text-brand-muted">
                Valor fixo para todos.
              </span>
            </div>

            <fieldset className="sm:col-span-2">
              <legend className="mb-3 text-sm font-bold text-slate-300">
                Formação preferida
              </legend>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {formationOptions.map(
                  (option) => {
                    const selected =
                      formation ===
                      option.value;

                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => {
                          setFormation(
                            option.value,
                          );
                        }}
                        className={`rounded-xl border p-3 text-left transition ${
                          selected
                            ? "border-brand-primary bg-brand-primary/10 shadow-[inset_3px_0_0_var(--brand-primary)]"
                            : "border-brand-border bg-brand-background/60 hover:border-brand-primary/50"
                        }`}
                      >
                        <strong
                          className={
                            selected
                              ? "block text-brand-primary"
                              : "block"
                          }
                        >
                          {option.label}
                        </strong>

                        <span className="mt-1 block text-xs text-brand-muted">
                          {
                            option.description
                          }
                        </span>
                      </button>
                    );
                  },
                )}
              </div>

              <p className="mt-3 text-xs leading-5 text-brand-muted">
                Você poderá ajustar a formação
                novamente antes da partida.
              </p>
            </fieldset>
          </div>

          {mode === "BOT" && (
            <p className="mt-4 rounded-xl border border-brand-secondary/30 bg-brand-secondary/10 p-3 text-xs leading-5 text-brand-secondary">
              Os bots serão adicionados
              automaticamente em uma próxima
              etapa. Partidas contra bots não
              contarão no ranking.
            </p>
          )}

          <button
            type="submit"
            disabled={creating}
            className="mt-6 w-full rounded-xl bg-brand-primary px-5 py-3 font-extrabold text-white transition hover:bg-brand-primary-hover disabled:cursor-wait disabled:opacity-60"
          >
            {creating
              ? "Criando sala..."
              : "Criar sala"}
          </button>
        </form>

        <form
          onSubmit={handleJoinRoom}
          className="rounded-2xl border border-brand-secondary/30 bg-brand-surface p-6"
        >
          <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-secondary">
            CONVITE
          </span>

          <h2 className="mt-2 text-2xl font-extrabold">
            Entrar com código
          </h2>

          <p className="mt-2 text-sm leading-6 text-brand-muted">
            Digite o código de seis caracteres
            compartilhado pelo criador.
          </p>

          <label className="mt-6 block">
            <span className="mb-2 block text-sm font-bold text-slate-300">
              Código da sala
            </span>

            <input
              value={inviteCode}
              onChange={(event) => {
                setInviteCode(
                  event.target.value
                    .toUpperCase()
                    .replace(
                      /[^A-Z0-9]/g,
                      "",
                    )
                    .slice(0, 6),
                );
              }}
              required
              minLength={6}
              maxLength={6}
              placeholder="ABC123"
              className="w-full rounded-xl border border-brand-border bg-brand-background px-4 py-4 text-center text-2xl font-extrabold uppercase tracking-[0.35em] outline-none transition focus:border-brand-secondary"
            />
          </label>

          <button
            type="submit"
            disabled={joining}
            className="mt-5 w-full rounded-xl bg-brand-secondary px-5 py-3 font-extrabold text-white transition hover:bg-brand-secondary-hover disabled:cursor-wait disabled:opacity-60"
          >
            {joining
              ? "Entrando..."
              : "Entrar na sala"}
          </button>

          <div className="mt-6 rounded-xl border border-brand-border bg-brand-background/50 p-4">
            <strong className="block text-sm">
              Como funcionará?
            </strong>

            <ol className="mt-3 space-y-2 text-xs leading-5 text-brand-muted">
              <li>
                1. Os participantes entram na
                sala.
              </li>

              <li>
                2. O servidor sorteia 20
                jogadores.
              </li>

              <li>
                3. Todos disputam os atletas no
                leilão.
              </li>

              <li>
                4. Cada equipe monta cinco
                titulares.
              </li>
            </ol>
          </div>
        </form>
      </section>

      <section className="mt-6 rounded-2xl border border-brand-border bg-brand-surface">
        <div className="flex flex-col gap-3 border-b border-brand-border p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-extrabold">
              Minhas salas
            </h2>

            <p className="mt-1 text-sm text-brand-muted">
              {rooms.length}{" "}
              {rooms.length === 1
                ? "sala encontrada"
                : "salas encontradas"}
            </p>
          </div>

          <button
            type="button"
            disabled={refreshing}
            onClick={() => {
              void loadRooms(false);
            }}
            className="rounded-xl border border-brand-secondary/40 px-4 py-2.5 text-sm font-bold text-brand-secondary transition hover:bg-brand-secondary/10 disabled:cursor-wait disabled:opacity-50"
          >
            {refreshing
              ? "Atualizando..."
              : "Atualizar"}
          </button>
        </div>

        {rooms.length === 0 ? (
          <div className="p-8 text-center text-brand-muted">
            Você ainda não criou ou entrou em
            nenhuma sala.
          </div>
        ) : (
          <div className="grid gap-4 p-5 lg:grid-cols-2">
            {rooms.map(
              ({
                room,
                membership,
              }) => (
                <article
                  key={room.id}
                  className="rounded-xl border border-brand-border bg-brand-background/50 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-brand-muted">
                        {room.mode ===
                        "PVP"
                          ? "Sala PvP"
                          : "Contra bots"}
                      </span>

                      <h3 className="mt-1 text-lg font-extrabold">
                        {room.name}
                      </h3>

                      <p className="mt-1 text-xs text-brand-muted">
                        {room.match_format ===
                        "LEAGUE"
                          ? "Pontos corridos"
                          : "Mata-mata"}
                        {" · "}
                        {room.player_pool_size} lotes
                        {" · "}
                        Assento{" "}
                        {membership.seat_number}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-1 text-[10px] font-extrabold uppercase ${
                          statusStyles[
                            room.status
                          ] ??
                            statusStyles.WAITING
                        }`}
                      >
                        {statusLabels[
                          room.status
                        ] ??
                          room.status}
                      </span>

                      {room.created_by ===
                        membership.user_id && (
                        <button
                          type="button"
                          disabled={
                            deletingRoomId ===
                            room.id
                          }
                          onClick={() => {
                            void deleteRoom(
                              room,
                            );
                          }}
                          title="Excluir sala"
                          aria-label={`Excluir a sala ${room.name}`}
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-400/30 bg-red-400/10 text-red-300 transition hover:border-red-400/60 hover:bg-red-400/20 hover:text-red-200 disabled:cursor-wait disabled:opacity-50"
                        >
                          {deletingRoomId ===
                          room.id ? (
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-red-300 border-t-transparent" />
                          ) : (
                            <svg
                              viewBox="0 0 24 24"
                              aria-hidden="true"
                              className="h-4 w-4"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M3 6h18" />
                              <path d="M8 6V4h8v2" />
                              <path d="M19 6l-1 14H6L5 6" />
                              <path d="M10 11v5" />
                              <path d="M14 11v5" />
                            </svg>
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-brand-border pt-4">
                    <div>
                      <span className="block text-[9px] font-bold uppercase tracking-wider text-brand-muted">
                        Código
                      </span>

                      <strong className="mt-1 block text-xl tracking-[0.2em] text-brand-secondary">
                        {room.code}
                      </strong>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        void copyRoomCode(
                          room.code,
                        );
                      }}
                      aria-live="polite"
                      className={
                        copiedRoomCode === room.code
                          ? "rounded-xl border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-bold text-emerald-300 transition"
                          : "rounded-xl border border-brand-secondary/40 px-4 py-2 text-sm font-bold text-brand-secondary transition hover:bg-brand-secondary/10"
                      }
                    >
                      {copiedRoomCode === room.code
                        ? "✓ Código copiado"
                        : "Copiar código"}
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                    <div className="rounded-lg bg-brand-surface p-3">
                      <span className="text-brand-muted">
                        Orçamento
                      </span>

                      <strong className="mt-1 block">
                        {
                          membership.remaining_budget
                        } moedas
                      </strong>
                    </div>

                    <div className="rounded-lg bg-brand-surface p-3">
                      <span className="text-brand-muted">
                        Máximo
                      </span>

                      <strong className="mt-1 block">
                        {
                          room.max_participants
                        } participantes
                      </strong>
                    </div>
                  </div>
                  <Link
                    href={`/draft/salas/${room.id}`}
                    className="mt-4 flex w-full items-center justify-center rounded-xl bg-brand-primary px-4 py-3 text-sm font-extrabold text-white transition hover:bg-brand-primary-hover"
                  >
                    Abrir sala
                    <span className="ml-2">
                      →
                    </span>
                  </Link>
                </article>
              ),
            )}
          </div>
        )}
      </section>
    </div>
  );
}

function FeatureBadge({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <span className="rounded-full border border-brand-border bg-brand-background/60 px-3 py-1.5 font-bold text-brand-muted">
      {children}
    </span>
  );
}