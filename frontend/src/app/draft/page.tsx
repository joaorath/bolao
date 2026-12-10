import type {
  Metadata,
} from "next";

import Link from "next/link";

export const metadata: Metadata = {
  title: "Draft Charqueons",
};

const draftFeatures = [
  {
    title: "Até quatro participantes",
    description:
      "Entre em uma sala PvP e dispute jogadores com outros técnicos.",
  },
  {
    title: "20 jogadores por partida",
    description:
      "O servidor sorteará 20 atletas do banco disponível para formar o leilão.",
  },
  {
    title: "Cinco jogadores por equipe",
    description:
      "Administre suas moedas e monte a melhor escalação possível.",
  },
  {
    title: "PvP vale ranking",
    description:
      "Somente partidas contra participantes reais contarão na classificação.",
  },
];

export default function DraftPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <Link
            href="/arena"
            className="inline-flex items-center gap-2 text-sm font-bold text-brand-secondary transition hover:text-brand-secondary-hover"
            >
            <span aria-hidden="true">
                ←
            </span>

            Voltar para a Arena
        </Link>

      <header className="mt-6 rounded-3xl border border-brand-primary/20 bg-brand-surface p-7 sm:p-9">
        <span className="text-xs font-extrabold tracking-[0.22em] text-red-400">
          NOVO JOGO
        </span>

        <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">
          Draft Charqueons
        </h1>

        <p className="mt-4 max-w-3xl text-base leading-7 text-slate-300">
          Dispute um leilão com outros
          participantes, administre seu orçamento
          e monte uma equipe de cinco jogadores
          do futebol paraense.
        </p>

        <div className="mt-6 inline-flex rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-amber-300">
          Em desenvolvimento
        </div>
      </header>

      <section className="mt-6 grid gap-4 sm:grid-cols-2">
        {draftFeatures.map((feature) => (
          <article
            key={feature.title}
            className="rounded-2xl border border-brand-border bg-brand-surface p-6"
          >
            <h2 className="font-extrabold">
              {feature.title}
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              {feature.description}
            </p>
          </article>
        ))}
      </section>

      <section className="mt-6 rounded-2xl border border-sky-400/20 bg-sky-400/5 p-6">
        <h2 className="text-xl font-extrabold">
          Como funcionará
        </h2>

        <ol className="mt-4 space-y-3 text-sm leading-6 text-slate-300">
          <li>
            1. Entre em uma sala ou dispute contra
            bots para treinar.
          </li>

          <li>
            2. Receba um orçamento para participar
            do leilão.
          </li>

          <li>
            3. Dispute os 20 jogadores sorteados
            para aquela partida.
          </li>

          <li>
            4. Complete sua equipe com cinco
            atletas.
          </li>

          <li>
            5. Enfrente os outros participantes e
            some pontos no ranking PvP.
          </li>
        </ol>
      </section>
    </div>
  );
}