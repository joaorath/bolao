import type { Metadata } from "next";
import Link from "next/link";

import { PARAZAO_CLUBS } from "@/data/parazao-clubs";

export const metadata: Metadata = {
  title: "Arena",
};

const arenaGames = [
  {
    href: "/quiz",
    icon: "🧠",
    eyebrow: "CONHECIMENTO",
    title: "Quiz do Parazão",
    description:
      "Teste seus conhecimentos sobre os clubes, jogadores e a história do futebol paraense.",
    status: "Disponível",
    tone: "sky",
    action: "Jogar agora",
  },
  {
    href: "/draft",
    icon: "⚡",
    eyebrow: "ESTRATÉGIA",
    title: "Draft Charqueons",
    description:
      "Crie salas, dispute leilões ao vivo, monte seu elenco e enfrente participantes ou bots.",
    status: "Disponível",
    tone: "rose",
    action: "Entrar no Draft",
  },
  {
    href: "/arena/raio-x",
    icon: "🔎",
    eyebrow: "ALMANAQUE INTERATIVO",
    title: "Raio-X do Parazão",
    description:
      "Explore história, estádios, títulos, curiosidades e informações dos 12 clubes do Parazão.",
    status: "Novo",
    tone: "emerald",
    action: "Explorar os clubes",
  },
] as const;

const toneClasses = {
  sky: {
    card: "hover:border-sky-400/55",
    badge: "border-sky-400/35 bg-sky-500/15 text-sky-200",
    action: "text-sky-300",
  },
  rose: {
    card: "hover:border-rose-400/55",
    badge: "border-rose-400/35 bg-rose-500/15 text-rose-200",
    action: "text-rose-300",
  },
  emerald: {
    card: "hover:border-emerald-400/55",
    badge: "border-emerald-400/35 bg-emerald-500/15 text-emerald-200",
    action: "text-emerald-300",
  },
} as const;

export default function ArenaPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header className="liquid-glass rounded-3xl p-6 sm:p-8">
        <span className="inline-flex items-center rounded-full border border-brand-primary/40 bg-brand-primary/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.18em] text-rose-200">
          Arena Charqueons
        </span>

        <h1 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl">
          Disputas e conhecimento do Parazão
        </h1>

        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-200/85 sm:text-base">
          Teste seus conhecimentos, monte seu elenco no leilão ao vivo ou mergulhe na história dos clubes do futebol paraense.
        </p>
      </header>

      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {arenaGames.map((game) => {
          const tone = toneClasses[game.tone];

          return (
            <Link
              key={game.href}
              href={game.href}
              className={`liquid-glass group flex min-h-72 flex-col rounded-3xl p-6 transition duration-300 hover:-translate-y-1 sm:p-7 ${tone.card}`}
            >
              <div className="flex items-start justify-between gap-4">
                <span
                  aria-hidden="true"
                  className="liquid-glass-subtle flex h-14 w-14 items-center justify-center rounded-2xl text-2xl"
                >
                  {game.icon}
                </span>

                <span className={`rounded-full border px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider ${tone.badge}`}>
                  {game.status}
                </span>
              </div>

              <span className="mt-7 text-xs font-extrabold tracking-[0.2em] text-slate-300/70">
                {game.eyebrow}
              </span>

              <h2 className="mt-2 text-2xl font-black text-white">
                {game.title}
              </h2>

              <p className="mt-3 text-sm leading-7 text-slate-200/80">
                {game.description}
              </p>

              <div className={`mt-auto flex items-center justify-between border-t border-white/10 pt-5 text-sm font-extrabold ${tone.action}`}>
                <span>{game.action}</span>
                <span className="transition-transform group-hover:translate-x-1">→</span>
              </div>
            </Link>
          );
        })}
      </section>

      <section className="liquid-glass rounded-3xl p-6 sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-black text-white sm:text-xl">
              Acesso rápido por clube
            </h2>
            <p className="mt-1 text-xs text-slate-300/80 sm:text-sm">
              Abra o Raio-X diretamente com as cores e informações do clube escolhido.
            </p>
          </div>

          <Link
            href="/arena/raio-x"
            className="text-xs font-extrabold uppercase tracking-wider text-sky-300 hover:underline"
          >
            Ver todos →
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
          {PARAZAO_CLUBS.map((club) => (
            <Link
              key={club.id}
              href={`/arena/raio-x?clube=${club.slug}`}
              className="liquid-glass-subtle group flex min-w-0 items-center gap-2.5 rounded-2xl p-2.5 transition hover:-translate-y-0.5 hover:bg-white/10"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/15 bg-black/20 p-1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={club.logo}
                  alt=""
                  className="h-full w-full object-contain transition-transform group-hover:scale-105"
                />
              </span>

              <span className="min-w-0">
                <strong className="block truncate text-xs text-white">
                  {club.popularName}
                </strong>
                <span className="block truncate text-[10px] text-slate-300/70">
                  {club.city}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="liquid-glass rounded-3xl p-6">
        <span className="text-xs font-extrabold tracking-[0.2em] text-brand-secondary">
          RANKING INTEGRADO
        </span>
        <h2 className="mt-2 text-xl font-extrabold">
          Três competições, uma classificação
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300/80">
          O ranking integrado reunirá o desempenho no Bolão Geral, no Draft PvP e no Quiz. Partidas contra bots serão apenas para treinamento e não concederão pontos.
        </p>
      </section>
    </div>
  );
}
