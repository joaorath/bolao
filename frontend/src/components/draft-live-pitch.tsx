"use client";

export type DraftLivePitchPlayer = {
  id: string;
  name: string;
  position: string;
  overall: number | null;
  photoUrl: string | null;
  lineupOrder: number;
};

type DraftLivePitchEvent = {
  event_type: string;
  match_minute: number;
  member_id: string | null;
  player_id: string | null;
  description: string;
};

type Coordinate = {
  x: number;
  y: number;
};

const formationCoordinates: Record<
  string,
  Record<number, Coordinate>
> = {
  "1-1-2": {
    1: { x: 10, y: 50 },
    2: { x: 31, y: 50 },
    3: { x: 51, y: 50 },
    4: { x: 70, y: 28 },
    5: { x: 70, y: 72 },
  },

  "1-2-1": {
    1: { x: 10, y: 50 },
    2: { x: 31, y: 50 },
    3: { x: 50, y: 31 },
    4: { x: 50, y: 69 },
    5: { x: 70, y: 50 },
  },

  "1-0-3": {
    1: { x: 10, y: 50 },
    2: { x: 31, y: 50 },
    3: { x: 67, y: 22 },
    4: { x: 71, y: 50 },
    5: { x: 67, y: 78 },
  },

  "2-0-2": {
    1: { x: 10, y: 50 },
    2: { x: 32, y: 31 },
    3: { x: 32, y: 69 },
    4: { x: 69, y: 31 },
    5: { x: 69, y: 69 },
  },

  "2-1-1": {
    1: { x: 10, y: 50 },
    2: { x: 32, y: 31 },
    3: { x: 32, y: 69 },
    4: { x: 51, y: 50 },
    5: { x: 70, y: 50 },
  },

  "3-0-1": {
    1: { x: 10, y: 50 },
    2: { x: 32, y: 22 },
    3: { x: 35, y: 50 },
    4: { x: 32, y: 78 },
    5: { x: 70, y: 50 },
  },
};

const defaultCoordinates =
  formationCoordinates["1-2-1"];

export function DraftLivePitch({
  homeMemberId,
  awayMemberId,
  homeName,
  awayName,
  homeFormation,
  awayFormation,
  homePlayers,
  awayPlayers,
  currentEvent,
}: {
  homeMemberId: string;
  awayMemberId: string;
  homeName: string;
  awayName: string;
  homeFormation: string;
  awayFormation: string;
  homePlayers: DraftLivePitchPlayer[];
  awayPlayers: DraftLivePitchPlayer[];
  currentEvent: DraftLivePitchEvent | null;
}) {
  const eventMemberId =
    currentEvent?.member_id ?? null;

  const homeHasPossession =
    eventMemberId === homeMemberId;

  const awayHasPossession =
    eventMemberId === awayMemberId;

  const activePlayerId =
    currentEvent?.player_id ?? null;

  const homePositions =
    formationCoordinates[
      homeFormation
    ] ?? defaultCoordinates;

  const awayPositions =
    formationCoordinates[
      awayFormation
    ] ?? defaultCoordinates;

  const homeMarkers =
    homePlayers.map((player) => {
      const coordinate =
        homePositions[
          player.lineupOrder
        ] ??
        defaultCoordinates[
          player.lineupOrder
        ] ?? {
          x: 45,
          y: 50,
        };

      const active =
        player.id ===
        activePlayerId;

      return {
        player,
        active,
        x: limitCoordinate(
          coordinate.x +
            (active
              ? 6
              : homeHasPossession
                ? 2
                : 0),
        ),
        y: coordinate.y,
      };
    });

  const awayMarkers =
    awayPlayers.map((player) => {
      const coordinate =
        awayPositions[
          player.lineupOrder
        ] ??
        defaultCoordinates[
          player.lineupOrder
        ] ?? {
          x: 45,
          y: 50,
        };

      const active =
        player.id ===
        activePlayerId;

      return {
        player,
        active,
        x: limitCoordinate(
          100 -
            coordinate.x -
            (active
              ? 6
              : awayHasPossession
                ? 2
                : 0),
        ),
        y: coordinate.y,
      };
    });

  const activeMarker =
    [
      ...homeMarkers,
      ...awayMarkers,
    ].find(
      (marker) =>
        marker.active,
    ) ??
    (
      homeHasPossession
        ? homeMarkers.find(
            (marker) =>
              marker.player
                .lineupOrder !==
              1,
          )
        : awayHasPossession
          ? awayMarkers.find(
              (marker) =>
                marker.player
                  .lineupOrder !==
                1,
            )
          : null
    ) ??
    null;

  const ballPosition =
    activeMarker
      ? {
          x: limitCoordinate(
            activeMarker.x +
              (
                homeHasPossession
                  ? 3
                  : -3
              ),
          ),
          y: limitCoordinate(
            activeMarker.y + 5,
          ),
        }
      : {
          x: 50,
          y: 50,
        };

  return (
    <div className="relative mt-6 aspect-[16/9] overflow-hidden rounded-2xl border-2 border-white/25 bg-[repeating-linear-gradient(90deg,#16884a_0%,#16884a_12.5%,#127d43_12.5%,#127d43_25%)] shadow-xl">
      <PitchMarkings />

      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/parazao-2027.webp"
          alt=""
          aria-hidden="true"
          className="w-[24%] rounded-lg object-contain opacity-[0.14]"
        />
      </div>

      <div className="absolute left-3 top-3 z-30 rounded-lg bg-emerald-950/85 px-3 py-2 shadow-lg">
        <span className="block text-[9px] font-bold uppercase text-white/60">
          Mandante
        </span>

        <strong className="block max-w-32 truncate text-xs text-white">
          {homeName}
        </strong>
      </div>

      <div className="absolute right-3 top-3 z-30 rounded-lg bg-blue-950/85 px-3 py-2 text-right shadow-lg">
        <span className="block text-[9px] font-bold uppercase text-white/60">
          Visitante
        </span>

        <strong className="block max-w-32 truncate text-xs text-white">
          {awayName}
        </strong>
      </div>

      {homeMarkers.map(
        ({
          player,
          active,
          x,
          y,
        }) => (
          <PlayerMarker
            key={player.id}
            player={player}
            active={active}
            side="HOME"
            x={x}
            y={y}
          />
        ),
      )}

      {awayMarkers.map(
        ({
          player,
          active,
          x,
          y,
        }) => (
          <PlayerMarker
            key={player.id}
            player={player}
            active={active}
            side="AWAY"
            x={x}
            y={y}
          />
        ),
      )}

      {currentEvent && (
        <div
          className="pointer-events-none absolute z-40 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-slate-800 bg-white shadow-[0_0_12px_rgba(255,255,255,0.9)] transition-all duration-700"
          style={{
            left: `${ballPosition.x}%`,
            top: `${ballPosition.y}%`,
          }}
        >
          <span className="absolute inset-[3px] rounded-full bg-slate-800" />
        </div>
      )}

      {currentEvent && (
        <div className="absolute inset-x-4 bottom-4 z-50 rounded-xl bg-slate-950/90 p-3 text-center shadow-xl backdrop-blur-sm sm:p-4">
          <div className="flex items-center justify-center gap-2">
            <span className="text-xs font-black text-emerald-300">
              {currentEvent.match_minute}
              &apos;
            </span>

            <span className="rounded-full bg-white/10 px-2 py-1 text-[9px] font-black uppercase text-white/70">
              {eventLabel(
                currentEvent.event_type,
              )}
            </span>
          </div>

          <p className="mt-1 truncate text-xs font-bold text-white sm:text-sm">
            {currentEvent.description}
          </p>
        </div>
      )}
    </div>
  );
}

function PlayerMarker({
  player,
  active,
  side,
  x,
  y,
}: {
  player: DraftLivePitchPlayer;
  active: boolean;
  side: "HOME" | "AWAY";
  x: number;
  y: number;
}) {
  return (
    <div
      className="absolute z-20 w-16 -translate-x-1/2 -translate-y-1/2 text-center transition-all duration-700 ease-out"
      style={{
        left: `${x}%`,
        top: `${y}%`,
      }}
    >
      <div
        className={`relative mx-auto flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border-2 text-[10px] font-black text-white shadow-xl transition-all duration-300 sm:h-12 sm:w-12 ${
          side === "HOME"
            ? "border-emerald-200 bg-emerald-900"
            : "border-blue-200 bg-blue-900"
        } ${
          active
            ? "scale-125 ring-4 ring-amber-300/70"
            : ""
        }`}
      >
        {player.photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={player.photoUrl}
            alt={player.name}
            className="h-full w-full object-cover"
          />
        ) : (
          initials(player.name)
        )}

        {player.overall !==
          null && (
          <span className="absolute -left-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-[8px] font-black text-slate-950 shadow">
            {player.overall}
          </span>
        )}
      </div>

      <span
        className={`mt-1 block truncate rounded px-1 py-0.5 text-[8px] font-black text-white shadow ${
          side === "HOME"
            ? "bg-emerald-950/90"
            : "bg-blue-950/90"
        }`}
      >
        {shortName(player.name)}
      </span>

      {active && (
        <span className="mx-auto mt-1 block h-2 w-2 animate-ping rounded-full bg-amber-300" />
      )}
    </div>
  );
}

function PitchMarkings() {
  return (
    <>
      <div className="pointer-events-none absolute inset-[5%] border border-white/40" />

      <div className="pointer-events-none absolute inset-y-[5%] left-1/2 border-l border-white/40" />

      <div className="pointer-events-none absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/40" />

      <div className="pointer-events-none absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/50" />

      <div className="pointer-events-none absolute bottom-[22%] left-[5%] top-[22%] w-[13%] border border-l-0 border-white/40" />

      <div className="pointer-events-none absolute bottom-[22%] right-[5%] top-[22%] w-[13%] border border-r-0 border-white/40" />

      <div className="pointer-events-none absolute bottom-[36%] left-[5%] top-[36%] w-[5%] border border-l-0 border-white/40" />

      <div className="pointer-events-none absolute bottom-[36%] right-[5%] top-[36%] w-[5%] border border-r-0 border-white/40" />

      <div className="pointer-events-none absolute bottom-[42%] left-[2%] top-[42%] w-[3%] border border-r-0 border-white/50" />

      <div className="pointer-events-none absolute bottom-[42%] right-[2%] top-[42%] w-[3%] border border-l-0 border-white/50" />
    </>
  );
}

function limitCoordinate(
  value: number,
) {
  return Math.min(
    92,
    Math.max(8, value),
  );
}

function initials(
  name: string,
) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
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

  if (parts.length <= 1) {
    return name;
  }

  return `${parts[0]} ${
    parts.at(-1)
  }`;
}

function eventLabel(
  eventType: string,
) {
  const labels: Record<
    string,
    string
  > = {
    GOAL: "Gol",
    SHOT: "Finalização",
    SAVE: "Defesa",
    MISS: "Para fora",
    CORNER: "Escanteio",
    FOUL: "Falta",
    KICKOFF: "Saída de bola",
    FULL_TIME: "Fim de jogo",
    PENALTY: "Pênalti",
  };

  return (
    labels[eventType] ??
    eventType.replaceAll(
      "_",
      " ",
    )
  );
}