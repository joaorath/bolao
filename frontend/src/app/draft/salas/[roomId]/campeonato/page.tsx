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

type DraftMatch =
  Database["public"]["Tables"]["draft_matches"]["Row"];

type DraftEvent =
  Database["public"]["Tables"]["draft_match_events"]["Row"];

type DraftScore =
  Database["public"]["Tables"]["draft_member_scores"]["Row"];

type DraftLineup =
  Database["public"]["Tables"]["draft_lineups"]["Row"];

type DraftRoomPlayer =
  Database["public"]["Tables"]["draft_room_players"]["Row"];

type DraftPlayer =
  Database["public"]["Tables"]["draft_players"]["Row"];

type ProfileSummary = {
  id: string;
  full_name: string;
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
        >
      | null;
  };

type PositionedPlayer =
  DraftPitchPlayer & {
    lineupOrder: number;
  };

export default function DraftChampionshipPage() {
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
    matches,
    setMatches,
  ] =
    useState<DraftMatch[]>(
      [],
    );

  const [
    events,
    setEvents,
  ] =
    useState<DraftEvent[]>(
      [],
    );

  const [
    scores,
    setScores,
  ] =
    useState<DraftScore[]>(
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
    lots,
    setLots,
  ] =
    useState<RoomLot[]>(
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
    selectedMatchId,
    setSelectedMatchId,
  ] =
    useState<string | null>(
      null,
    );

  const [
    visibleEventCount,
    setVisibleEventCount,
  ] =
    useState(1);

  const [
    speed,
    setSpeed,
  ] =
    useState<1 | 2 | 4>(
      1,
    );

  const [
    playing,
    setPlaying,
  ] =
    useState(true);

  const [
    watchedMatchIds,
    setWatchedMatchIds,
  ] =
    useState<string[]>(
        [],
    );

  const [
    loading,
    setLoading,
  ] =
    useState(true);

  const [
    starting,
    setStarting,
  ] =
    useState(false);

  const [
    errorMessage,
    setErrorMessage,
  ] =
    useState("");

  const loadChampionship =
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
            matchesResult,
            eventsResult,
            scoresResult,
            lineupsResult,
            lotsResult,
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
                )
                .order(
                  "match_order",
                ),

              supabase
                .from(
                  "draft_match_events",
                )
                .select("*")
                .eq(
                  "room_id",
                  roomId,
                )
                .order(
                  "match_minute",
                )
                .order(
                  "event_order",
                ),

              supabase
                .from(
                  "draft_member_scores",
                )
                .select("*")
                .eq(
                  "room_id",
                  roomId,
                )
                .order(
                  "placement",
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
                  "draft_room_players",
                )
                .select(`
                  *,
                  player:draft_players!draft_room_players_player_id_fkey (
                    id,
                    name,
                    position,
                    overall,
                    photo_url
                  )
                `)
                .eq(
                  "room_id",
                  roomId,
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
            matchesResult.error
          ) {
            throw matchesResult.error;
          }

          if (
            eventsResult.error
          ) {
            throw eventsResult.error;
          }

          if (
            scoresResult.error
          ) {
            throw scoresResult.error;
          }

          if (
            lineupsResult.error
          ) {
            throw lineupsResult.error;
          }

          if (
            lotsResult.error
          ) {
            throw lotsResult.error;
          }

          const loadedRoom =
            roomResult.data;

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
              "VocÃª nÃ£o participa desta sala.",
            );
          }

          if (
            loadedRoom.status ===
              "WAITING" ||
            loadedRoom.status ===
              "AUCTION" ||
            loadedRoom.status ===
              "LINEUP"
          ) {
            router.replace(
              `/draft/salas/${roomId}/pre-partida`,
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
                  full_name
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

          setMatches(
            matchesResult.data ??
              [],
          );

          setEvents(
            eventsResult.data ??
              [],
          );

          setScores(
            scoresResult.data ??
              [],
          );

          setLineups(
            lineupsResult.data ??
              [],
          );

          setLots(
            (
              lotsResult.data ??
              []
            ) as unknown as RoomLot[],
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
            "Erro ao carregar campeonato:",
            error,
          );

          setErrorMessage(
            error instanceof
              Error
              ? error.message
              : "NÃ£o foi possÃ­vel carregar o campeonato.",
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
    void loadChampionship(
      true,
    );
  }, [
    loadChampionship,
  ]);

  /*
   * O primeiro participante que entrar
   * chama a funÃ§Ã£o. As chamadas seguintes
   * recebem o mesmo resultado oficial.
   */
  useEffect(() => {
    if (
      room?.status !==
        "SCORING" ||
      starting
    ) {
      return;
    }

    async function start() {
      setStarting(
        true,
      );

      const {
        error,
      } =
        await supabase.rpc(
          "start_draft_championship",
          {
            p_room_id:
              roomId,
          },
        );

      if (error) {
        console.error(
          "Erro ao iniciar campeonato:",
          error,
        );

        setErrorMessage(
          error.message ||
            "NÃ£o foi possÃ­vel iniciar o campeonato.",
        );

        setStarting(
          false,
        );

        return;
      }

      await loadChampionship(
        false,
      );

      setStarting(
        false,
      );
    }

    void start();
  }, [
    loadChampionship,
    room?.status,
    roomId,
    starting,
    supabase,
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
      member.user_id
    ) {
      return (
        profiles[
          member.user_id
        ]?.full_name ??
        `Participante ${member.seat_number}`
      );
    }

    return `Participante ${member.seat_number}`;
  }

  function memberPlayers(
    memberId: string,
  ): PositionedPlayer[] {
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
          const lot =
            lots.find(
              (
                candidate,
              ) =>
                candidate.player_id ===
                lineup.player_id,
            );

          if (
            !lot?.player
          ) {
            return null;
          }

          return {
            id:
              lot.player.id,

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
              lineup.lineup_order,
          };
        },
      )
      .filter(
        (
          player,
        ): player is PositionedPlayer =>
          Boolean(player),
      );
  }

  const orderedMatches =
    useMemo(
      () =>
        [...matches].sort(
          (
            first,
            second,
          ) =>
            first.round_number -
              second.round_number ||
            first.match_order -
              second.match_order,
        ),
      [
        matches,
      ],
    );

  useEffect(() => {
    if (
      selectedMatchId ||
      orderedMatches.length ===
        0
    ) {
      return;
    }

    setSelectedMatchId(
        orderedMatches[0].id,
    );
  }, [
    orderedMatches,
    selectedMatchId,
  ]);

  const selectedMatch =
    useMemo(
      () =>
        orderedMatches.find(
          (
            match,
          ) =>
            match.id ===
            selectedMatchId,
        ) ??
        null,
      [
        orderedMatches,
        selectedMatchId,
      ],
    );

  const matchEvents =
    useMemo(
      () =>
        events
          .filter(
            (
              event,
            ) =>
              event.match_id ===
              selectedMatchId,
          )
          .sort(
            (
              first,
              second,
            ) =>
              first.match_minute -
                second.match_minute ||
              Number(
                first.event_order,
              ) -
                Number(
                  second.event_order,
                ),
          ),
      [
        events,
        selectedMatchId,
      ],
    );

  useEffect(() => {
    setVisibleEventCount(
      matchEvents.length >
        0
        ? 1
        : 0,
    );

    setPlaying(
      true,
    );
  }, [
    selectedMatchId,
    matchEvents.length,
  ]);

  useEffect(() => {
    if (
      !playing ||
      visibleEventCount >=
        matchEvents.length
    ) {
      return;
    }

    const timeout =
      window.setTimeout(
        () => {
          setVisibleEventCount(
            (
              current,
            ) =>
              Math.min(
                current + 1,
                matchEvents.length,
              ),
          );
        },
        1200 / speed,
      );

    return () =>
      window.clearTimeout(
        timeout,
      );
  }, [
    matchEvents.length,
    playing,
    speed,
    visibleEventCount,
  ]);

  useEffect(() => {
    if (
        !selectedMatchId ||
        matchEvents.length ===
        0 ||
        visibleEventCount <
        matchEvents.length
    ) {
        return;
    }

    setPlaying(
        false,
    );

    setWatchedMatchIds(
        (
        current,
        ) =>
        current.includes(
            selectedMatchId,
        )
            ? current
            : [
                ...current,
                selectedMatchId,
            ],
    );
    }, [
    matchEvents.length,
    selectedMatchId,
    visibleEventCount,
    ]);

  useEffect(() => {
  if (
    playing ||
    !selectedMatchId ||
    matchEvents.length ===
      0 ||
    visibleEventCount <
      matchEvents.length
  ) {
    return;
  }

  const currentIndex =
    orderedMatches.findIndex(
      (
        match,
      ) =>
        match.id ===
        selectedMatchId,
    );

  const nextMatch =
    orderedMatches[
      currentIndex + 1
    ];

  if (!nextMatch) {
    return;
  }

  const timeout =
    window.setTimeout(
      () => {
        setSelectedMatchId(
          nextMatch.id,
        );

        setVisibleEventCount(
          1,
        );

        setPlaying(
          true,
        );
      },
      1800,
    );

  return () =>
    window.clearTimeout(
      timeout,
    );
}, [
  matchEvents.length,
  orderedMatches,
  playing,
  selectedMatchId,
  visibleEventCount,
]);

  const visibleEvents =
    matchEvents.slice(
      0,
      visibleEventCount,
    );

  const currentEvent =
    visibleEvents.at(-1) ??
    null;

  const homeMember =
    members.find(
      (
        member,
      ) =>
        member.id ===
        selectedMatch
          ?.home_member_id,
    ) ??
    null;

  const awayMember =
    members.find(
      (
        member,
      ) =>
        member.id ===
        selectedMatch
          ?.away_member_id,
    ) ??
    null;

  const championScore =
    scores.find(
      (
        score,
      ) =>
        score.is_winner,
    ) ??
    null;

  const champion =
    members.find(
      (
        member,
      ) =>
        member.id ===
        championScore
          ?.member_id,
    ) ??
    null;

  const championshipRevealed =
  orderedMatches.length >
    0 &&
  orderedMatches.every(
    (
      match,
    ) =>
      watchedMatchIds.includes(
        match.id,
      ),
  );

  function selectMatch(
    matchId: string,
  ) {
    setSelectedMatchId(
      matchId,
    );

    setVisibleEventCount(
      1,
    );

    setPlaying(
      true,
    );
  }

  function restartPlayback() {
    setVisibleEventCount(
        matchEvents.length >
        0
        ? 1
        : 0,
    );

    setPlaying(
        true,
    );
  }

  if (
    loading ||
    starting
  ) {
    return (
      <div className="mx-auto max-w-7xl rounded-2xl border border-brand-border bg-brand-surface p-8 text-brand-muted">
        {starting
          ? "Gerando partidas, gols e resultados..."
          : "Carregando campeonato..."}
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
            "NÃ£o foi possÃ­vel abrir o campeonato."}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1500px]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/draft"
          className="text-sm font-bold text-brand-secondary"
        >
          â† Voltar para o
          Draft
        </Link>

        <span className="rounded-full border border-brand-border bg-brand-surface px-4 py-2 text-xs font-bold text-brand-muted">
          {room.match_format ===
          "LEAGUE"
            ? "Pontos corridos"
            : "Mata-mata"}
        </span>
      </div>

      {errorMessage && (
        <div className="mt-5 rounded-xl border border-red-400/30 bg-red-400/10 p-4 text-sm text-red-300">
          {errorMessage}
        </div>
      )}

      {champion &&
        championshipRevealed && (
        <section className="relative mt-6 overflow-hidden rounded-3xl border border-amber-300/30 bg-[radial-gradient(circle_at_top,#175c42_0%,#082338_58%,#041827_100%)] p-7 text-center sm:p-10">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(250,204,21,0.15),transparent_55%)]" />

          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/parazao-2027.webp"
              alt="ParazÃ£o 2027"
              className="mx-auto w-40 rounded-xl object-contain sm:w-52"
            />

            <span className="mt-5 block text-xs font-extrabold uppercase tracking-[0.25em] text-amber-300">
              TEMOS UM CAMPEÃƒO
            </span>

            <h1 className="mt-3 text-3xl font-black text-white sm:text-5xl">
              {memberName(
                champion,
              )}
            </h1>

            <p className="mt-2 text-sm text-white/70">
              {
                champion.selected_team_name ??
                "CampeÃ£o do Draft Charqueons"
              }
            </p>
          </div>
        </section>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-[260px_minmax(0,1fr)_330px]">
        <aside className="rounded-2xl border border-brand-border bg-brand-surface p-4">
          <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-primary">
            CONFRONTOS
          </span>

          <div className="mt-4 space-y-3">
            {orderedMatches.map(
              (
                match,
              ) => {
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

                const selected =
                  match.id ===
                  selectedMatchId;

                const watched =
                    watchedMatchIds.includes(
                        match.id,
                    );

                const displayedHomeScore =
                    watched
                        ? match.home_score ??
                        "â€”"
                        : selected
                        ? currentEvent
                            ?.home_score ??
                            0
                        : "â€”";

                const displayedAwayScore =
                    watched
                        ? match.away_score ??
                        "â€”"
                        : selected
                        ? currentEvent
                            ?.away_score ??
                            0
                        : "â€”";

                return (
                  <button
                    key={
                      match.id
                    }
                    type="button"
                    onClick={() =>
                      selectMatch(
                        match.id,
                      )
                    }
                    className={`w-full rounded-xl border p-3 text-left transition ${
                      selected
                        ? "border-emerald-400 bg-emerald-400/10"
                        : "border-brand-border bg-brand-background/50 hover:border-brand-secondary/60"
                    }`}
                  >
                    <span className="text-[9px] font-extrabold uppercase text-brand-primary">
                      {match.stage ===
                      "FINAL"
                        ? "Final"
                        : match.stage ===
                            "SEMIFINAL"
                          ? "Semifinal"
                          : `Rodada ${match.round_number}`}
                    </span>

                    <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                      <span className="truncate">
                        {home
                          ? memberName(
                              home,
                            )
                          : "A definir"}
                      </span>

                      <strong>
                        {displayedHomeScore}
                      </strong>
                    </div>

                    <div className="mt-1 flex items-center justify-between gap-2 text-xs">
                      <span className="truncate">
                        {away
                          ? memberName(
                              away,
                            )
                          : "A definir"}
                      </span>

                      <strong>
                        {displayedAwayScore}
                      </strong>
                    </div>
                  </button>
                );
              },
            )}
          </div>
        </aside>

        <main>
          {selectedMatch &&
          homeMember &&
          awayMember ? (
            <>
              <section className="rounded-2xl border border-brand-border bg-brand-surface p-5 sm:p-7">
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <span className="text-xs font-bold uppercase text-brand-muted">
                    Velocidade
                  </span>

                  {(
                    [
                      1,
                      2,
                      4,
                    ] as const
                  ).map(
                    (
                      option,
                    ) => (
                      <button
                        key={
                          option
                        }
                        type="button"
                        onClick={() =>
                          setSpeed(
                            option,
                          )
                        }
                        className={`rounded-full px-4 py-2 text-xs font-extrabold ${
                          speed ===
                          option
                            ? "bg-emerald-500 text-white"
                            : "border border-brand-border text-brand-muted"
                        }`}
                      >
                        {option}x
                      </button>
                    ),
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      setPlaying(
                        (
                          current,
                        ) =>
                          !current,
                      )
                    }
                    className="rounded-full border border-brand-border px-4 py-2 text-xs font-bold text-brand-muted"
                  >
                    {playing
                      ? "Pausar"
                      : "Continuar"}
                  </button>

                  <button
                    type="button"
                    onClick={
                      restartPlayback
                    }
                    className="rounded-full border border-brand-border px-4 py-2 text-xs font-bold text-brand-muted"
                  >
                    Reiniciar
                  </button>
                </div>

                <div className="mt-6 text-center">
                  <span className="text-sm font-bold text-emerald-300">
                    {currentEvent
                      ?.match_minute ??
                      0}
                    &apos;
                  </span>

                  <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-4">
                    <div className="text-right">
                      <strong className="block text-lg sm:text-xl">
                        {memberName(
                          homeMember,
                        )}
                      </strong>

                      <span className="text-xs text-brand-muted">
                        {
                          homeMember.selected_team_name
                        }
                      </span>
                    </div>

                    <div className="rounded-2xl bg-brand-background px-5 py-3 text-3xl font-black text-white sm:text-5xl">
                      {currentEvent
                        ?.home_score ??
                        0}
                      <span className="mx-3 text-brand-muted">
                        -
                      </span>
                      {currentEvent
                        ?.away_score ??
                        0}
                    </div>

                    <div className="text-left">
                      <strong className="block text-lg sm:text-xl">
                        {memberName(
                          awayMember,
                        )}
                      </strong>

                      <span className="text-xs text-brand-muted">
                        {
                          awayMember.selected_team_name
                        }
                      </span>
                    </div>
                  </div>
                </div>

                <div className="relative mt-6 aspect-[16/9] overflow-hidden rounded-2xl border-2 border-white/25 bg-[repeating-linear-gradient(90deg,#16884a_0%,#16884a_12.5%,#127d43_12.5%,#127d43_25%)]">
                  <div className="absolute inset-[5%] border border-white/40" />
                  <div className="absolute inset-y-[5%] left-1/2 border-l border-white/40" />
                  <div className="absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/40" />

                  <div className="absolute inset-0 flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/brand/parazao-2027.webp"
                      alt=""
                      className="w-[25%] rounded-lg opacity-20"
                    />
                  </div>

                  {currentEvent && (
                    <div className="absolute inset-x-4 bottom-4 rounded-xl bg-slate-950/85 p-4 text-center shadow-xl">
                      <span className="text-xs font-black uppercase text-emerald-300">
                        {
                          currentEvent.event_type
                        }
                      </span>

                      <p className="mt-1 text-sm font-bold text-white">
                        {
                          currentEvent.description
                        }
                      </p>
                    </div>
                  )}
                </div>

                <div className="mx-auto mt-5 grid max-w-xl grid-cols-2 gap-4 rounded-2xl border border-brand-border bg-brand-background/50 p-4">
                  <Statistic
                    home={
                      selectedMatch.home_shots ??
                      0
                    }
                    away={
                      selectedMatch.away_shots ??
                      0
                    }
                    label="FinalizaÃ§Ãµes"
                  />

                  <Statistic
                    home={
                      selectedMatch.home_possession ??
                      50
                    }
                    away={
                      selectedMatch.away_possession ??
                      50
                    }
                    label="Posse"
                    suffix="%"
                  />
                </div>
              </section>

              <section className="mt-6 rounded-2xl border border-brand-border bg-brand-surface p-5">
                <h2 className="text-xl font-extrabold">
                  NarraÃ§Ã£o
                </h2>

                <div className="mt-4 max-h-72 space-y-3 overflow-y-auto">
                  {[...visibleEvents]
                    .reverse()
                    .map(
                      (
                        event,
                      ) => (
                        <div
                          key={
                            event.id
                          }
                          className={
                            event.event_type ===
                            "GOAL"
                              ? "rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-3"
                              : "rounded-xl bg-brand-background/50 p-3"
                          }
                        >
                          <span className="mr-2 text-xs font-black text-brand-primary">
                            {
                              event.match_minute
                            }
                            &apos;
                          </span>

                          <span className="text-sm text-brand-muted">
                            {
                              event.description
                            }
                          </span>
                        </div>
                      ),
                    )}
                </div>
              </section>
            </>
          ) : (
            <div className="rounded-2xl border border-brand-border bg-brand-surface p-8 text-brand-muted">
              Escolha um
              confronto para
              assistir.
            </div>
          )}
        </main>

        <aside className="space-y-5">
          {homeMember && (
            <DraftMiniPitch
              managerName={memberName(
                homeMember,
              )}
              teamName={
                homeMember.selected_team_name ??
                "Mandante"
              }
              formation={
                homeMember.preferred_formation
              }
              budget={
                homeMember.remaining_budget
              }
              players={memberPlayers(
                homeMember.id,
              )}
              highlighted={
                homeMember.id ===
                currentMember.id
              }
            />
          )}

          {awayMember && (
            <DraftMiniPitch
              managerName={memberName(
                awayMember,
              )}
              teamName={
                awayMember.selected_team_name ??
                "Visitante"
              }
              formation={
                awayMember.preferred_formation
              }
              budget={
                awayMember.remaining_budget
              }
              players={memberPlayers(
                awayMember.id,
              )}
              highlighted={
                awayMember.id ===
                currentMember.id
              }
            />
          )}
        </aside>
      </div>

      {championshipRevealed && (
        <section className="mt-6 rounded-2xl border border-brand-border bg-brand-surface p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-primary">
                CLASSIFICAÃ‡ÃƒO FINAL
              </span>

              <h2 className="mt-1 text-2xl font-black">
                Resultado do campeonato
              </h2>
            </div>

            <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-bold text-emerald-300">
              Campeonato encerrado
            </span>
          </div>

          <div className="mt-5 overflow-hidden rounded-xl border border-brand-border">
            {[...scores]
              .sort((firstScore, secondScore) => {
                const firstPlacement =
                  firstScore.placement ??
                  999;

                const secondPlacement =
                  secondScore.placement ??
                  999;

                return (
                  firstPlacement -
                  secondPlacement
                );
              })
              .map((score, index) => {
                const member =
                  members.find(
                    (candidate) =>
                      candidate.id ===
                      score.member_id,
                  ) ?? null;

                if (!member) {
                  return null;
                }

                const placement =
                  score.placement ??
                  index + 1;

                return (
                  <div
                    key={score.id}
                    className={`flex items-center gap-4 border-b border-brand-border px-4 py-4 last:border-b-0 ${
                      score.is_winner
                        ? "bg-amber-300/10"
                        : "bg-brand-background/30"
                    }`}
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-black ${
                        score.is_winner
                          ? "bg-amber-300 text-slate-950"
                          : "bg-brand-background text-brand-muted"
                      }`}
                    >
                      {placement}Âº
                    </div>

                    <div className="min-w-0 flex-1">
                      <strong className="block truncate">
                        {memberName(member)}
                      </strong>

                      <span className="mt-1 block truncate text-xs text-brand-muted">
                        {member.selected_team_name ??
                          "Time do Draft"}
                      </span>
                    </div>

                    {score.is_winner && (
                      <span className="hidden rounded-full bg-amber-300/15 px-3 py-1 text-[10px] font-extrabold uppercase text-amber-300 sm:block">
                        CampeÃ£o
                      </span>
                    )}

                    <div className="shrink-0 text-right">
                      <strong className="block text-lg text-brand-secondary">
                        {Number(
                          score.total_points,
                        ).toFixed(1)}
                      </strong>

                      <span className="text-[9px] font-bold uppercase text-brand-muted">
                        Pontos
                      </span>
                    </div>
                  </div>
                );
              })}
          </div>
        </section>
      )}
    </div>
  );
}

function Statistic({
  home,
  away,
  label,
  suffix = "",
}: {
  home: number;
  away: number;
  label: string;
  suffix?: string;
}) {
  return (
    <div className="text-center">
      <div className="flex items-center justify-between gap-3">
        <strong className="text-emerald-300">
          {home}
          {suffix}
        </strong>

        <strong className="text-brand-secondary">
          {away}
          {suffix}
        </strong>
      </div>

      <span className="mt-1 block text-[10px] font-bold uppercase text-brand-muted">
        {label}
      </span>
    </div>
  );
}
