import type {
  Metadata,
} from "next";

import Link from "next/link";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Administração",
};

export default async function AdminPage() {
  const supabase =
    await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(
      "/login?next=%2Fadmin",
    );
  }

  const {
    data: profile,
    error,
  } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .maybeSingle();

  if (
    error ||
    !profile?.is_admin
  ) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-red-400/30 bg-red-400/10 p-8 text-center">
        <h1 className="text-2xl font-extrabold text-red-300">
          Acesso restrito
        </h1>

        <p className="mt-3 text-brand-muted">
          Esta página está disponível apenas
          para administradores.
        </p>

        <Link
          href="/palpites"
          className="mt-6 inline-block rounded-xl bg-brand-primary px-5 py-3 font-extrabold text-white transition hover:bg-brand-primary-hover"
        >
          Voltar para os palpites
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl">
      <section className="rounded-3xl border border-brand-border bg-brand-surface p-6 sm:p-8">
        <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-brand-primary">
          PAINEL RESTRITO
        </span>

        <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">
          Administração
        </h1>

        <p className="mt-3 max-w-3xl leading-7 text-brand-muted">
          Gerencie partidas, resultados,
          integrações e os recursos dos jogos
          da Arena Charqueons.
        </p>
      </section>

      <section className="mt-6 grid gap-5 md:grid-cols-2">
        <AdminCard
          href="/admin/partidas"
          icon="⚽"
          eyebrow="BOLÃO"
          title="Partidas e resultados"
          description="Cadastre partidas, atualize placares, acompanhe a API e processe os rankings dos bolões."
          action="Gerenciar partidas"
          color="primary"
        />

        <AdminCard
          href="/admin/draft/jogadores"
          icon="🎮"
          eyebrow="DRAFT"
          title="Banco de jogadores"
          description="Cadastre atletas, defina posições, atualize overalls e controle quem participa dos sorteios."
          action="Gerenciar jogadores"
          color="secondary"
        />
      </section>

      <section className="mt-6 rounded-2xl border border-brand-border bg-brand-surface p-6">
        <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-secondary">
          PRÓXIMAS FERRAMENTAS
        </span>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <FutureTool
            title="Importação em lote"
            description="Cadastrar vários jogadores de uma só vez."
          />

          <FutureTool
            title="Salas do Draft"
            description="Acompanhar salas, participantes e leilões."
          />

          <FutureTool
            title="Pontuação"
            description="Registrar notas e calcular os duelos PvP."
          />
        </div>
      </section>
    </div>
  );
}

function AdminCard({
  href,
  icon,
  eyebrow,
  title,
  description,
  action,
  color,
}: {
  href: string;
  icon: string;
  eyebrow: string;
  title: string;
  description: string;
  action: string;
  color: "primary" | "secondary";
}) {
  const accentClasses =
    color === "primary"
      ? "border-brand-primary/30 hover:border-brand-primary"
      : "border-brand-secondary/30 hover:border-brand-secondary";

  const iconClasses =
    color === "primary"
      ? "bg-brand-primary/10 text-brand-primary"
      : "bg-brand-secondary/10 text-brand-secondary";

  const actionClasses =
    color === "primary"
      ? "text-brand-primary"
      : "text-brand-secondary";

  return (
    <Link
      href={href}
      className={`group flex min-h-64 flex-col rounded-2xl border bg-brand-surface p-6 transition hover:-translate-y-1 hover:shadow-2xl ${accentClasses}`}
    >
      <span
        aria-hidden="true"
        className={`flex h-14 w-14 items-center justify-center rounded-2xl text-2xl ${iconClasses}`}
      >
        {icon}
      </span>

      <span className="mt-6 text-xs font-extrabold uppercase tracking-[0.18em] text-brand-muted">
        {eyebrow}
      </span>

      <h2 className="mt-2 text-2xl font-extrabold">
        {title}
      </h2>

      <p className="mt-3 flex-1 leading-6 text-brand-muted">
        {description}
      </p>

      <span className={`mt-6 font-extrabold ${actionClasses}`}>
        {action} →
      </span>
    </Link>
  );
}

function FutureTool({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <article className="rounded-xl border border-brand-border bg-brand-background/50 p-4">
      <strong className="block">
        {title}
      </strong>

      <p className="mt-2 text-sm leading-6 text-brand-muted">
        {description}
      </p>
    </article>
  );
}