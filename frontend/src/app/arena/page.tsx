import type {
  Metadata,
} from "next";

import Link from "next/link";

export const metadata: Metadata = {
  title: "Arena",
};

const arenaGames = [
  {
    href: "/quiz",
    icon: "🧠",
    eyebrow:
      "CONHECIMENTO",
    title:
      "Quiz do Parazão",
    description:
      "Teste seus conhecimentos sobre os clubes, jogadores e a história do futebol paraense.",
    status:
      "Disponível",

    statusClassName:
      "border-brand-secondary/30 bg-brand-secondary/10 text-brand-secondary",

    accentClassName:
      "border-brand-secondary/30 hover:border-brand-secondary/70",

    buttonClassName:
      "bg-brand-secondary text-slate-950 hover:bg-brand-secondary-hover",

    buttonText:
      "Jogar agora",
  },
  {
    href: "/draft",
    icon: "⚡",
    eyebrow:
      "ESTRATÉGIA",
    title:
      "Draft Charqueons",
    description:
      "Dispute leilões, monte uma equipe de cinco jogadores e enfrente outros participantes.",
    status:
      "Em preparação",

    statusClassName:
      "border-brand-primary/30 bg-brand-primary/10 text-brand-primary",

    accentClassName:
      "border-brand-primary/30 hover:border-brand-primary/70",

    buttonClassName:
      "bg-brand-primary text-white hover:bg-brand-primary-hover",

    buttonText:
      "Conhecer o Draft",
  },
];

export default function ArenaPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <header>
        <span className="text-xs font-extrabold tracking-[0.22em] text-brand-primary">
          JOGOS CHARQUEONS
        </span>

        <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">
          Arena
        </h1>

        <p className="mt-3 max-w-2xl text-slate-400">
          Mostre seu conhecimento, monte sua
          equipe e dispute posições nos rankings
          da Charqueons League.
        </p>
      </header>

      <section className="mt-8 grid gap-5 lg:grid-cols-2">
        {arenaGames.map((game) => (
          <article
            key={game.href}
            className={`group flex min-h-80 flex-col rounded-3xl border bg-brand-surface p-6 transition sm:p-7 ${game.accentClassName}`}
          >
            <div className="flex items-start justify-between gap-4">
              <span
                aria-hidden="true"
                className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-background/70 text-2xl"
              >
                {game.icon}
              </span>

              <span
                className={`rounded-full border px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider ${game.statusClassName}`}
              >
                {game.status}
              </span>
            </div>

            <span className="mt-7 text-xs font-extrabold tracking-[0.2em] text-slate-500">
              {game.eyebrow}
            </span>

            <h2 className="mt-2 text-2xl font-extrabold">
              {game.title}
            </h2>

            <p className="mt-3 leading-7 text-slate-400">
              {game.description}
            </p>

            <div className="mt-auto pt-7">
              <Link
                href={game.href}
                className={`inline-flex w-full items-center justify-center rounded-xl px-5 py-3 font-extrabold transition sm:w-auto ${game.buttonClassName}`}
              >
                {game.buttonText}
              </Link>
            </div>
          </article>
        ))}
      </section>

      <section className="mt-6 rounded-2xl border border-brand-secondary/20 bg-brand-surface p-6">
        <span className="text-xs font-extrabold tracking-[0.2em] text-brand-secondary">
          RANKING INTEGRADO
        </span>

        <h2 className="mt-2 text-xl font-extrabold">
          Três competições, uma classificação
        </h2>

        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">
          O ranking integrado reunirá o desempenho
          no Bolão Geral, no Draft PvP e no Quiz.
          Partidas contra bots serão apenas para
          treinamento e não concederão pontos.
        </p>
      </section>
    </div>
  );
}