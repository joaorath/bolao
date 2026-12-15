"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

export type DraftLineupEditorPlayer = {
  id: string;
  name: string;
  position: string;
  secondaryPositions: string[];
  overall: number | null;
  photoUrl: string | null;
  lineupOrder: number | null;
};

type PitchSlot = {
  order: number;
  role: string;
  top: number;
  left: number;
};

const goalkeeperSlot: PitchSlot = {
  order: 1,
  role: "GOALKEEPER",
  top: 84,
  left: 50,
};

const formationSlots:
  Record<
    string,
    PitchSlot[]
  > = {
    "1-1-2": [
      {
        order: 2,
        role: "DEFENDER",
        top: 67,
        left: 50,
      },
      {
        order: 3,
        role: "MIDFIELDER",
        top: 45,
        left: 50,
      },
      {
        order: 4,
        role: "FORWARD",
        top: 20,
        left: 28,
      },
      {
        order: 5,
        role: "FORWARD",
        top: 20,
        left: 72,
      },
    ],

    "1-2-1": [
      {
        order: 2,
        role: "DEFENDER",
        top: 68,
        left: 50,
      },
      {
        order: 3,
        role: "MIDFIELDER",
        top: 45,
        left: 22,
      },
      {
        order: 4,
        role: "MIDFIELDER",
        top: 45,
        left: 78,
      },
      {
        order: 5,
        role: "FORWARD",
        top: 19,
        left: 50,
      },
    ],

    "1-0-3": [
      {
        order: 2,
        role: "DEFENDER",
        top: 68,
        left: 50,
      },
      {
        order: 3,
        role: "FORWARD",
        top: 20,
        left: 18,
      },
      {
        order: 4,
        role: "FORWARD",
        top: 20,
        left: 50,
      },
      {
        order: 5,
        role: "FORWARD",
        top: 20,
        left: 82,
      },
    ],

    "2-0-2": [
      {
        order: 2,
        role: "DEFENDER",
        top: 66,
        left: 30,
      },
      {
        order: 3,
        role: "DEFENDER",
        top: 66,
        left: 70,
      },
      {
        order: 4,
        role: "FORWARD",
        top: 22,
        left: 30,
      },
      {
        order: 5,
        role: "FORWARD",
        top: 22,
        left: 70,
      },
    ],

    "2-1-1": [
      {
        order: 2,
        role: "DEFENDER",
        top: 68,
        left: 28,
      },
      {
        order: 3,
        role: "DEFENDER",
        top: 68,
        left: 72,
      },
      {
        order: 4,
        role: "MIDFIELDER",
        top: 44,
        left: 50,
      },
      {
        order: 5,
        role: "FORWARD",
        top: 19,
        left: 50,
      },
    ],

    "3-0-1": [
      {
        order: 2,
        role: "DEFENDER",
        top: 67,
        left: 18,
      },
      {
        order: 3,
        role: "DEFENDER",
        top: 67,
        left: 50,
      },
      {
        order: 4,
        role: "DEFENDER",
        top: 67,
        left: 82,
      },
      {
        order: 5,
        role: "FORWARD",
        top: 19,
        left: 50,
      },
    ],
  };

const positionLabels:
  Record<
    string,
    string
  > = {
    GOALKEEPER: "Goleiro",
    DEFENDER: "Defensor",
    MIDFIELDER: "Meio-campista",
    FORWARD: "Atacante",
  };

const shortPositionLabels:
  Record<
    string,
    string
  > = {
    GOALKEEPER: "GOL",
    DEFENDER: "DEF",
    MIDFIELDER: "MEI",
    FORWARD: "ATA",
  };

function playerPositions(
  player: DraftLineupEditorPlayer,
) {
  return Array.from(
    new Set([
      player.position,
      ...player.secondaryPositions,
    ]),
  );
}

function playerCanPlay(
  player: DraftLineupEditorPlayer,
  role: string,
) {
  return playerPositions(
    player,
  ).includes(role);
}

export function DraftLineupEditor({
  formation,
  players,
  saving,
  placementPlayerId = null,
  allowRemoval = true,
  onPlace,
  onRemove,
}: {
  formation: string;
  players: DraftLineupEditorPlayer[];
  saving: boolean;
  placementPlayerId?: string | null;
  allowRemoval?: boolean;
  onPlace: (
    playerId: string,
    lineupOrder: number,
  ) => Promise<boolean>;
  onRemove: (
    playerId: string,
  ) => Promise<boolean>;
}) {
  const [
    selectedPlayerId,
    setSelectedPlayerId,
  ] =
    useState<string | null>(
      placementPlayerId,
    );

  useEffect(() => {
    if (placementPlayerId) {
      setSelectedPlayerId(
        placementPlayerId,
      );
    }
  }, [
    placementPlayerId,
  ]);

  const slots =
    useMemo(
      () => [
        goalkeeperSlot,
        ...(
          formationSlots[
            formation
          ] ??
          formationSlots[
            "1-2-1"
          ]
        ),
      ],
      [
        formation,
      ],
    );

  const selectedPlayer =
    players.find(
      (
        player,
      ) =>
        player.id ===
        selectedPlayerId,
    ) ??
    null;

  const starters =
    players.filter(
      (
        player,
      ) =>
        player.lineupOrder !==
        null,
    );

  const available =
    players.filter(
      (
        player,
      ) =>
        player.lineupOrder ===
        null,
    );

  async function placeSelectedPlayer(
    slot: PitchSlot,
  ) {
    if (
      !selectedPlayer ||
      saving ||
      !playerCanPlay(
        selectedPlayer,
        slot.role,
      )
    ) {
      return;
    }

    const saved =
      await onPlace(
        selectedPlayer.id,
        slot.order,
      );

    if (saved) {
      setSelectedPlayerId(
        null,
      );
    }
  }

  async function removePlayer(
    playerId: string,
  ) {
    if (saving) {
      return;
    }

    const removed =
      await onRemove(
        playerId,
      );

    if (
      removed &&
      selectedPlayerId ===
        playerId
    ) {
      setSelectedPlayerId(
        null,
      );
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(320px,520px)_minmax(0,1fr)]">
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-primary">
              SUA FORMAÇÃO
            </span>

            <h2 className="mt-1 text-2xl font-extrabold">
              {formation}
            </h2>
          </div>

          <div className="rounded-xl border border-brand-border bg-brand-background/50 px-4 py-3 text-right">
            <span className="block text-[9px] font-bold uppercase text-brand-muted">
              Titulares
            </span>

            <strong
              className={
                starters.length ===
                5
                  ? "text-emerald-300"
                  : "text-brand-secondary"
              }
            >
              {starters.length}/5
            </strong>
          </div>
        </div>

        <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border-2 border-white/30 bg-[linear-gradient(180deg,#159447_0%,#0f7c3c_100%)] shadow-xl">
          <PitchMarkings />

          <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/parazao-2027.webp"
              alt=""
              aria-hidden="true"
              className="w-[32%] select-none object-contain opacity-70"
            />
          </div>

          {slots.map(
            (
              slot,
            ) => {
              const player =
                players.find(
                  (
                    candidate,
                  ) =>
                    candidate.lineupOrder ===
                    slot.order,
                ) ??
                null;

              const compatible =
                Boolean(
                  selectedPlayer &&
                    playerCanPlay(
                      selectedPlayer,
                      slot.role,
                    ) &&
                    !player,
                );

              return (
                <div
                  key={
                    slot.order
                  }
                  className="absolute z-10 -translate-x-1/2 -translate-y-1/2 text-center"
                  style={{
                    top: `${slot.top}%`,
                    left: `${slot.left}%`,
                  }}
                >
                  <button
                    type="button"
                    disabled={
                      !compatible ||
                      saving
                    }
                    onClick={() =>
                      void placeSelectedPlayer(
                        slot,
                      )
                    }
                    className={`group w-20 rounded-xl p-1 transition ${
                      compatible
                        ? "cursor-pointer bg-emerald-300/20 ring-2 ring-emerald-300 hover:scale-105"
                        : "cursor-default"
                    }`}
                  >
                    {player ? (
                      <PitchPlayer
                        player={
                          player
                        }
                        selected={
                          player.id ===
                          selectedPlayerId
                        }
                      />
                    ) : (
                      <EmptySlot
                        role={
                          slot.role
                        }
                        compatible={
                          compatible
                        }
                      />
                    )}
                  </button>

                  {player &&
                    allowRemoval && (
                    <button
                      type="button"
                      disabled={
                        saving
                      }
                      onClick={() =>
                        void removePlayer(
                          player.id,
                        )
                      }
                      className="mt-1 rounded-full bg-slate-950/80 px-2 py-0.5 text-[8px] font-bold text-red-300 transition hover:bg-red-400 hover:text-white disabled:opacity-50"
                    >
                      Retirar
                    </button>
                  )}
                </div>
              );
            },
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-brand-border bg-brand-surface p-5 sm:p-6">
        <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-primary">
          JOGADORES ADQUIRIDOS
        </span>

        <h2 className="mt-2 text-2xl font-extrabold">
          {placementPlayerId
            ? "Posicione o jogador contratado"
            : "Escolha onde cada jogador ficará"}
        </h2>

        <p className="mt-2 text-sm text-brand-muted">
          {placementPlayerId
            ? "Clique em uma das vagas compatíveis destacadas no campo para continuar o leilão."
            : "Selecione um atleta e depois clique em uma das posições destacadas no campo."}
        </p>

        {selectedPlayer ? (
          <div className="mt-5 rounded-xl border border-emerald-400/40 bg-emerald-400/10 p-4">
            <span className="text-[10px] font-bold uppercase text-emerald-300">
              Jogador selecionado
            </span>

            <strong className="mt-1 block">
              {
                selectedPlayer.name
              }
            </strong>

            <span className="mt-1 block text-xs text-brand-muted">
              Pode atuar como{" "}
              {playerPositions(
                selectedPlayer,
              )
                .map(
                  (position) =>
                    positionLabels[
                      position
                    ] ?? position,
                )
                .join(" ou ")}
              . As vagas compatíveis estão destacadas.
            </span>
          </div>
        ) : (
          <div className="mt-5 rounded-xl border border-brand-border bg-brand-background/50 p-4 text-sm text-brand-muted">
            Selecione um jogador
            abaixo para começar.
          </div>
        )}

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {players.map(
            (
              player,
            ) => {
              const selected =
                player.id ===
                selectedPlayerId;

              return (
                <button
                  key={
                    player.id
                  }
                  type="button"
                  disabled={
                    saving ||
                    Boolean(
                      placementPlayerId &&
                        player.id !==
                          placementPlayerId,
                    )
                  }
                  onClick={() =>
                    setSelectedPlayerId(
                      selected &&
                        !placementPlayerId
                        ? null
                        : player.id,
                    )
                  }
                  className={`flex items-center gap-3 rounded-xl border p-3 text-left transition disabled:opacity-60 ${
                    selected
                      ? "border-emerald-400 bg-emerald-400/10 ring-2 ring-emerald-400/20"
                      : "border-brand-border bg-brand-background/40 hover:border-brand-secondary/60"
                  }`}
                >
                  <PlayerAvatar
                    player={
                      player
                    }
                  />

                  <div className="min-w-0 flex-1">
                    <strong className="block truncate text-sm">
                      {
                        player.name
                      }
                    </strong>

                    <span className="mt-1 block text-xs text-brand-muted">
                      {playerPositions(
                        player,
                      )
                        .map(
                          (position) =>
                            positionLabels[
                              position
                            ] ?? position,
                        )
                        .join(" / ")}

                      {player.overall !==
                      null
                        ? ` · Overall ${player.overall}`
                        : ""}
                    </span>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-extrabold uppercase ${
                      player.lineupOrder !==
                      null
                        ? "bg-emerald-400/10 text-emerald-300"
                        : "bg-brand-secondary/10 text-brand-secondary"
                    }`}
                  >
                    {player.lineupOrder !==
                    null
                      ? "Em campo"
                      : "Disponível"}
                  </span>
                </button>
              );
            },
          )}
        </div>

        {players.length ===
          0 && (
          <div className="mt-5 rounded-xl border border-brand-border bg-brand-background/50 p-5 text-sm text-brand-muted">
            Você ainda não
            adquiriu jogadores
            neste leilão.
          </div>
        )}

        {available.length >
          0 &&
          starters.length >
            0 && (
            <p className="mt-5 text-xs text-brand-muted">
              {
                available.length
              }{" "}
              jogador
              {available.length ===
              1
                ? ""
                : "es"}{" "}
              aguardando
              posicionamento.
            </p>
          )}
      </section>
    </div>
  );
}

function PitchMarkings() {
  return (
    <>
      <div className="pointer-events-none absolute inset-x-[8%] top-[3%] z-[1] h-[94%] border border-white/35" />

      <div className="pointer-events-none absolute inset-x-[8%] top-1/2 z-[1] border-t border-white/35" />

      <div className="pointer-events-none absolute left-1/2 top-1/2 z-[1] h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/35" />

      <div className="pointer-events-none absolute left-1/2 top-[3%] z-[1] h-[12%] w-[42%] -translate-x-1/2 border border-t-0 border-white/35" />

      <div className="pointer-events-none absolute bottom-[3%] left-1/2 z-[1] h-[12%] w-[42%] -translate-x-1/2 border border-b-0 border-white/35" />
    </>
  );
}

function PitchPlayer({
  player,
  selected,
}: {
  player: DraftLineupEditorPlayer;
  selected: boolean;
}) {
  return (
    <div className="mx-auto w-16">
      <div
        className={`relative mx-auto flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border-2 bg-slate-950 text-xs font-extrabold shadow-lg ${
          selected
            ? "border-emerald-300"
            : "border-white"
        }`}
      >
        {player.photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={
              player.photoUrl
            }
            alt={
              player.name
            }
            className="h-full w-full object-cover"
          />
        ) : (
          getInitials(
            player.name,
          )
        )}
      </div>

      <span className="mt-1 block truncate rounded bg-slate-950/80 px-1 py-0.5 text-[8px] font-bold text-white">
        {shortName(
          player.name,
        )}
      </span>
    </div>
  );
}

function EmptySlot({
  role,
  compatible,
}: {
  role: string;
  compatible: boolean;
}) {
  return (
    <div className="mx-auto w-14">
      <span
        className={`mx-auto flex h-10 w-10 items-center justify-center rounded-full border-2 border-dashed text-lg font-bold ${
          compatible
            ? "border-emerald-200 bg-emerald-300/20 text-emerald-100"
            : "border-white/60 bg-slate-950/20 text-white/70"
        }`}
      >
        +
      </span>

      <span className="mt-1 block rounded bg-slate-950/70 px-1 py-0.5 text-[8px] font-bold text-white/90">
        {shortPositionLabels[
          role
        ] ??
          role}
      </span>
    </div>
  );
}

function PlayerAvatar({
  player,
}: {
  player: DraftLineupEditorPlayer;
}) {
  return (
    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-brand-border bg-slate-950 text-xs font-extrabold">
      {player.photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={
            player.photoUrl
          }
          alt={
            player.name
          }
          className="h-full w-full object-cover"
        />
      ) : (
        getInitials(
          player.name,
        )
      )}
    </div>
  );
}

function getInitials(
  name: string,
) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(
      (
        part,
      ) =>
        part[0],
    )
    .join("")
    .toUpperCase();
}

function shortName(
  name: string,
) {
  const parts =
    name
      .split(/\s+/)
      .filter(Boolean);

  if (
    parts.length <=
    1
  ) {
    return name;
  }

  return `${parts[0]} ${
    parts.at(-1)
  }`;
}
