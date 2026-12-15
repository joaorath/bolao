"use client";

export type DraftPitchPlayer = {
  id: string;
  name: string;
  position: string;
  overall: number | null;
  photoUrl: string | null;
  lineupOrder?: number | null;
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

const formationSlots: Record<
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
      left: 28,
    },
    {
      order: 4,
      role: "MIDFIELDER",
      top: 45,
      left: 72,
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

export function DraftMiniPitch({
  teamName,
  managerName,
  formation,
  budget,
  players,
  highlighted = false,
}: {
  teamName: string;
  managerName: string;
  formation: string;
  budget: number;
  players: DraftPitchPlayer[];
  highlighted?: boolean;
}) {
  const slots = [
    goalkeeperSlot,
    ...(
      formationSlots[formation] ??
      formationSlots["1-2-1"]
    ),
  ];

  const assignedPlayers =
    assignPlayersToSlots(
      players,
      slots,
    );

  const assignedIds =
    new Set(
      assignedPlayers
        .map(
          (item) =>
            item.player?.id,
        )
        .filter(
          (
            id,
          ): id is string =>
            Boolean(id),
        ),
    );

  const waitingPlayers =
    players.filter(
      (player) =>
        !assignedIds.has(
          player.id,
        ),
    );
  const ratedPlayers =
    players.filter(
      (
        player,
      ): player is DraftPitchPlayer & {
        overall: number;
      } =>
        player.overall !==
        null,
    );

  const teamAverage =
    ratedPlayers.length > 0
      ? ratedPlayers.reduce(
          (
            total,
            player,
          ) =>
            total +
            player.overall,
          0,
        ) /
        ratedPlayers.length
      : 0;


  return (
    <article
      className={`rounded-2xl border p-4 ${
        highlighted
          ? "border-brand-primary/50 bg-brand-primary/5"
          : "border-brand-border bg-brand-surface"
      }`}
    >
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <strong className="break-words text-sm">
              {managerName}
            </strong>

            {highlighted && (
              <span className="rounded-full bg-brand-secondary/10 px-2 py-0.5 text-[9px] font-extrabold uppercase text-brand-secondary">
                Você
              </span>
            )}
          </div>

          <span className="mt-1 block break-words text-xs text-brand-muted">
            {teamName}
            {" · "}
            {formation}
            {" · "}
            Média{" "}
            {teamAverage.toFixed(
              1,
            )}
          </span>
        </div>

        <div className="shrink-0 text-right">
          <span className="block text-[9px] font-bold uppercase text-brand-muted">
            Saldo
          </span>

          <strong className="text-sm text-brand-secondary">
            {budget}
          </strong>
        </div>
      </header>

      <div className="mt-3 flex h-16 items-center justify-center overflow-hidden rounded-lg bg-white px-4 py-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/parazao-2027.webp"
          alt="Parazão 2027"
          className="h-full w-full object-contain"
        />
      </div>

      <div className="relative mt-2 aspect-[3/4] overflow-hidden rounded-xl border-2 border-white/30 bg-[linear-gradient(180deg,#159447_0%,#0f7c3c_100%)]">
        <PitchMarkings />

                <div className="pointer-events-none absolute left-[2%] top-1/2 z-[2] -translate-y-1/2 rounded-lg bg-white/10 p-1.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/parazao-2027.webp"
            alt=""
            aria-hidden="true"
            className="w-9 select-none rounded object-contain opacity-35"
          />
        </div>

        {assignedPlayers.map(
          ({
            slot,
            player,
          }) => (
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
              {player ? (
                <PitchPlayer
                  player={
                    player
                  }
                />
              ) : (
                <EmptySlot
                  role={
                    slot.role
                  }
                />
              )}
            </div>
          ),
        )}
      </div>

      <div className="mt-2 flex h-16 items-center justify-center overflow-hidden rounded-lg bg-white px-4 py-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/uniesamaz-negativo.png"
          alt="Uniesamaz"
          className="h-full w-full object-contain"
        />
      </div>

      <div className="mt-3 flex items-center justify-between text-xs">
        <span className="text-brand-muted">
          Jogadores adquiridos
        </span>

        <strong>
          {players.length}/5
        </strong>
      </div>

      {waitingPlayers.length >
        0 && (
        <section className="mt-3 border-t border-brand-border pt-3">
          <span className="text-[9px] font-bold uppercase tracking-wider text-brand-muted">
            Aguardando escalação
          </span>

          <div className="mt-2 flex flex-wrap gap-2">
            {waitingPlayers.map(
              (
                player,
              ) => (
                <span
                  key={
                    player.id
                  }
                  className="rounded-full border border-brand-border bg-brand-background/50 px-2 py-1 text-[10px]"
                >
                  {
                    player.name
                  }
                </span>
              ),
            )}
          </div>
        </section>
      )}
    </article>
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
}: {
  player: DraftPitchPlayer;
}) {
  return (
    <div className="w-20">
      <div className="relative mx-auto w-14">
        <div className="mx-auto flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-slate-950 text-xs font-extrabold shadow-lg">
          {player.photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={player.photoUrl}
              alt={player.name}
              className="h-full w-full object-cover"
            />
          ) : (
            getInitials(
              player.name,
            )
          )}
        </div>

        {player.overall !==
          null && (
          <span className="absolute -right-1 -top-2 z-20 flex h-6 min-w-6 items-center justify-center rounded-full border-2 border-emerald-700 bg-white px-1 text-[9px] font-black text-emerald-800 shadow-lg">
            {player.overall}
          </span>
        )}
      </div>

      <span className="mt-1 block truncate rounded-md border border-white/10 bg-slate-950/90 px-1.5 py-1 text-[8px] font-extrabold text-white shadow-lg">
        {shortName(
          player.name,
        )}
      </span>
    </div>
  );
}

function EmptySlot({
  role,
}: {
  role: string;
}) {
  const labels:
    Record<
      string,
      string
    > = {
      GOALKEEPER:
        "GOL",

      DEFENDER:
        "DEF",

      MIDFIELDER:
        "MEI",

      FORWARD:
        "ATA",
    };

  return (
    <div className="w-14">
      <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border-2 border-dashed border-white/60 bg-slate-950/20 text-lg font-bold text-white/70">
        +
      </span>

      <span className="mt-1 block rounded bg-slate-950/60 px-1 py-0.5 text-[8px] font-bold text-white/80">
        {
          labels[role] ??
          role
        }
      </span>
    </div>
  );
}

function assignPlayersToSlots(
  players: DraftPitchPlayer[],
  slots: PitchSlot[],
) {
  const hasSavedLineup =
    players.some(
      (
        player,
      ) =>
        player.lineupOrder !==
          null &&
        player.lineupOrder !==
          undefined,
    );

  /*
   * Quando existir uma escalação salva,
   * usamos exatamente a vaga escolhida
   * pelo usuário.
   */
  if (
    hasSavedLineup
  ) {
    return slots.map(
      (
        slot,
      ) => {
        const player =
          players.find(
            (
              candidate,
            ) =>
              candidate.lineupOrder ===
                slot.order &&
              candidate.position ===
                slot.role,
          ) ??
          null;

        return {
          slot,
          player,
        };
      },
    );
  }

  /*
   * Durante o leilão ainda pode não
   * existir uma escalação salva.
   *
   * Nesse caso, fazemos apenas uma
   * prévia por posição. Nunca colocamos
   * um jogador em uma posição errada.
   */
  const available = [
    ...players,
  ];

  return slots.map(
    (
      slot,
    ) => {
      const index =
        available.findIndex(
          (
            player,
          ) =>
            player.position ===
            slot.role,
        );

      const player =
        index >= 0
          ? available.splice(
              index,
              1,
            )[0]
          : null;

      return {
        slot,
        player,
      };
    },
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
    parts.length <= 1
  ) {
    return name;
  }

  return `${parts[0]} ${
    parts.at(-1)
  }`;
}