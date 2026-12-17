"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { CSSProperties } from "react";

import { PARAZAO_CLUBS, type ParazaoClub } from "@/data/parazao-clubs";

type SectionTab = "historia" | "estadio-titulos" | "parazao-gestao" | "curiosidades-fontes";

function ClubCrest({
  club,
  size = "md",
}: {
  club: ParazaoClub;
  size?: "sm" | "md" | "lg";
}) {
  const [imageError, setImageError] = useState(false);

  const dimensions =
    size === "sm"
      ? "h-11 w-11 text-xs"
      : size === "lg"
        ? "h-24 w-24 sm:h-28 sm:w-28 text-2xl"
        : "h-14 w-14 text-sm";

  if (imageError) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center rounded-2xl border font-black tracking-tight shadow-lg ${dimensions}`}
        style={{
          background: `linear-gradient(135deg, ${club.theme.primary}, ${club.theme.secondary})`,
          color: club.theme.badgeText,
          borderColor: "rgba(255,255,255,0.28)",
        }}
      >
        {club.acronym}
      </div>
    );
  }

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-black/25 p-1.5 backdrop-blur-md ${dimensions}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={club.logo}
        alt={`Escudo do ${club.popularName}`}
        onError={() => setImageError(true)}
        className="h-full w-full object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)]"
      />
    </div>
  );
}

type ParazaoRaioXProps = {
  initialClubSlug?: string;
};

export function ParazaoRaioX({ initialClubSlug }: ParazaoRaioXProps) {
  const defaultClub = useMemo(() => {
    if (!initialClubSlug) return PARAZAO_CLUBS[0];
    return (
      PARAZAO_CLUBS.find((c) => c.slug === initialClubSlug.toLowerCase()) ??
      PARAZAO_CLUBS[0]
    );
  }, [initialClubSlug]);

  const [selectedSlug, setSelectedSlug] = useState<string>(defaultClub.slug);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<SectionTab>("historia");

  const activeIndex = useMemo(() => {
    const idx = PARAZAO_CLUBS.findIndex((c) => c.slug === selectedSlug);
    return idx >= 0 ? idx : 0;
  }, [selectedSlug]);

  const club = PARAZAO_CLUBS[activeIndex];

  const filteredClubs = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    if (!term) return PARAZAO_CLUBS;

    return PARAZAO_CLUBS.filter(
      (item) =>
        item.popularName.toLowerCase().includes(term) ||
        item.officialName.toLowerCase().includes(term) ||
        item.city.toLowerCase().includes(term) ||
        item.nicknames.some((nick) => nick.toLowerCase().includes(term)),
    );
  }, [searchQuery]);

  const dynamicThemeVars = {
    "--club-primary": club.theme.primary,
    "--club-secondary": club.theme.secondary,
    "--club-accent": club.theme.accent,
    "--club-glow": club.theme.glow,
    "--club-tint": club.theme.surfaceTint,
  } as CSSProperties;

  const goPreviousClub = () => {
    const prevIndex =
      (activeIndex - 1 + PARAZAO_CLUBS.length) % PARAZAO_CLUBS.length;
    setSelectedSlug(PARAZAO_CLUBS[prevIndex].slug);
  };

  const goNextClub = () => {
    const nextIndex = (activeIndex + 1) % PARAZAO_CLUBS.length;
    setSelectedSlug(PARAZAO_CLUBS[nextIndex].slug);
  };

  return (
    <div style={dynamicThemeVars} className="relative space-y-6">
      {/* Camada atmosférica dinâmica nas cores do clube selecionado */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 transition-all duration-700"
        style={{
          background: `
            radial-gradient(circle at 18% 12%, ${club.theme.glow} 0%, transparent 46%),
            radial-gradient(circle at 86% 24%, color-mix(in srgb, ${club.theme.secondary} 22%, transparent) 0%, transparent 48%),
            linear-gradient(180deg, ${club.theme.surfaceTint} 0%, rgba(3, 18, 34, 0.35) 100%)
          `,
        }}
      />

      {/* Barra superior de navegação */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/arena"
          className="liquid-glass-subtle inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider text-white/90 transition hover:bg-white/10"
        >
          <span aria-hidden="true">←</span>
          Voltar para Arena
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPreviousClub}
            className="liquid-glass-subtle rounded-full px-3.5 py-2 text-xs font-bold text-white/90 transition hover:bg-white/10"
          >
            ← Anterior
          </button>
          <span
            className="rounded-full border px-3 py-1.5 text-xs font-extrabold tracking-wide transition-colors duration-500"
            style={{
              backgroundColor: "color-mix(in srgb, var(--club-primary) 22%, rgba(4, 20, 38, 0.72))",
              borderColor: "color-mix(in srgb, var(--club-primary) 55%, rgba(255,255,255,0.2))",
              color: "#ffffff",
            }}
          >
            {activeIndex + 1} / {PARAZAO_CLUBS.length} clubes
          </span>
          <button
            type="button"
            onClick={goNextClub}
            className="liquid-glass-subtle rounded-full px-3.5 py-2 text-xs font-bold text-white/90 transition hover:bg-white/10"
          >
            Próximo →
          </button>
        </div>
      </div>

      {/* Cabeçalho + Seletor visual dos 12 clubes */}
      <section
        className="liquid-glass relative z-10 rounded-3xl p-5 transition-all duration-500 sm:p-7"
        style={{
          borderColor: "color-mix(in srgb, var(--club-primary) 42%, rgba(255,255,255,0.16))",
          boxShadow: "0 20px 44px -18px var(--club-glow), inset 0 1px 0 rgba(255,255,255,0.18)",
        }}
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span
              className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.18em] transition-colors duration-500"
              style={{
                backgroundColor: "color-mix(in srgb, var(--club-primary) 24%, rgba(3,18,34,0.6))",
                borderColor: "color-mix(in srgb, var(--club-primary) 55%, transparent)",
                color: "#ffffff",
              }}
            >
              Almanaque interativo • Parazão 2027
            </span>
            <h1 className="mt-2.5 text-2xl font-black tracking-tight text-white sm:text-4xl">
              Raio-X do Parazão
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-200/85">
              Escolha um dos 12 clubes para explorar história, estádio, títulos, curiosidades e a preparação para a temporada 2027 com as cores de cada camisa.
            </p>
          </div>

          <div className="w-full md:w-72">
            <label htmlFor="club-search" className="sr-only">
              Buscar clube, cidade ou apelido
            </label>
            <input
              id="club-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar clube, cidade ou apelido..."
              className="liquid-glass-input w-full rounded-2xl px-4 py-2.5 text-sm text-white placeholder:text-slate-300/60 focus:outline-none focus:ring-2 focus:ring-white/40"
            />
          </div>
        </div>

        {/* Grade de escudos */}
        <div className="mt-6 grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-6">
          {filteredClubs.map((item) => {
            const isSelected = item.slug === club.slug;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedSlug(item.slug)}
                className={`group flex flex-col items-center gap-2 rounded-2xl border p-3 text-center transition-all duration-300 ${
                  isSelected
                    ? "-translate-y-0.5 bg-white/14 shadow-lg"
                    : "border-white/10 bg-white/[0.04] hover:border-white/25 hover:bg-white/[0.09]"
                }`}
                style={
                  isSelected
                    ? {
                        borderColor: item.theme.primary,
                        boxShadow: `0 10px 26px -8px ${item.theme.glow}, inset 0 1px 0 rgba(255,255,255,0.26)`,
                      }
                    : undefined
                }
              >
                <ClubCrest club={item} size="sm" />
                <div className="min-w-0 w-full">
                  <span className="block truncate text-xs font-extrabold text-white">
                    {item.popularName}
                  </span>
                  <span className="block truncate text-[10px] font-medium text-slate-300/75">
                    {item.city}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Hero do Clube Selecionado (transformado nas cores do escudo) */}
      <section
        className="liquid-glass relative z-10 overflow-hidden rounded-3xl p-6 transition-all duration-500 sm:p-8"
        style={{
          borderColor: "color-mix(in srgb, var(--club-primary) 55%, rgba(255,255,255,0.18))",
          background: "linear-gradient(135deg, color-mix(in srgb, var(--club-primary) 26%, rgba(7, 29, 52, 0.72)) 0%, color-mix(in srgb, var(--club-secondary) 16%, rgba(4, 20, 38, 0.76)) 100%)",
          boxShadow: "0 24px 52px -18px var(--club-glow), inset 0 1px 0 rgba(255,255,255,0.24)",
        }}
      >
        {/* Faixa decorativa superior nas cores primária e secundária do clube */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1.5 transition-all duration-500"
          style={{
            background: "linear-gradient(90deg, var(--club-primary) 0%, var(--club-secondary) 55%, var(--club-accent) 100%)",
          }}
        />

        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <ClubCrest club={club} size="lg" />

            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="rounded-lg px-2.5 py-1 text-xs font-black uppercase tracking-wider shadow-sm transition-colors duration-500"
                  style={{
                    backgroundColor: club.theme.primary,
                    color: club.theme.badgeText,
                  }}
                >
                  {club.acronym}
                </span>
                <span className="rounded-lg border border-white/15 bg-black/25 px-2.5 py-1 text-xs font-semibold text-white/90">
                  {club.city} • PA
                </span>
                <span className="rounded-lg border border-white/15 bg-black/25 px-2.5 py-1 text-xs font-semibold text-white/90">
                  Fundação: {club.founded}
                </span>
              </div>

              <div>
                <h2 className="text-2xl font-black tracking-tight text-white sm:text-4xl">
                  {club.officialName}
                </h2>
                <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-slate-100/90 sm:text-base">
                  {club.headline}
                </p>
              </div>

              {club.nicknames.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  {club.nicknames.map((nick) => (
                    <span
                      key={nick}
                      className="rounded-full border border-white/15 bg-white/10 px-3 py-0.5 text-xs font-semibold text-white"
                    >
                      “{nick}”
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Paleta visual do clube */}
          <div className="liquid-glass-subtle flex shrink-0 flex-col gap-2.5 rounded-2xl p-4 lg:w-64">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-300/80">
              Identidade & Cores
            </span>
            <p className="text-xs font-medium text-white/90">
              {club.colorsDescription}
            </p>
            <div className="flex flex-wrap gap-2 pt-0.5">
              {club.theme.swatches.map((swatch) => (
                <div
                  key={swatch.name}
                  className="flex items-center gap-1.5 rounded-full border border-white/15 bg-black/25 px-2.5 py-1 text-[11px] font-semibold text-white"
                >
                  <span
                    className="h-3 w-3 rounded-full border border-white/40"
                    style={{ backgroundColor: swatch.hex }}
                  />
                  {swatch.name}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Ficha rápida em 4 blocos */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="liquid-glass-subtle rounded-2xl p-3.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300/75">
              Estádio Principal
            </span>
            <strong className="mt-1 block text-sm font-extrabold text-white">
              {club.stadium.popularName}
            </strong>
            <span className="block text-xs text-slate-300/80">
              {club.stadium.capacity}
            </span>
          </div>

          <div className="liquid-glass-subtle rounded-2xl p-3.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300/75">
              Mascote / Símbolo
            </span>
            <strong className="mt-1 block text-sm font-extrabold text-white">
              {club.mascot}
            </strong>
            {club.symbol && (
              <span className="block text-xs text-slate-300/80">
                Símbolo: {club.symbol}
              </span>
            )}
          </div>

          <div className="liquid-glass-subtle rounded-2xl p-3.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300/75">
              Torcida & Rivalidade
            </span>
            <strong className="mt-1 block text-sm font-extrabold text-white">
              {club.supporters}
            </strong>
            <span className="block text-xs text-slate-300/80">
              Rival: {club.rival} ({club.derby})
            </span>
          </div>

          <div className="liquid-glass-subtle rounded-2xl p-3.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300/75">
              Comando Técnico 2027
            </span>
            <strong className="mt-1 block text-sm font-extrabold text-white">
              {club.administration.coach2027}
            </strong>
            <span className="block text-xs text-slate-300/80">
              Pres.: {club.administration.president}
            </span>
          </div>
        </div>
      </section>

      {/* Abas internas da ficha editorial */}
      <div className="relative z-10 flex flex-wrap gap-2">
        {(
          [
            { id: "historia", label: "História & Identidade" },
            { id: "estadio-titulos", label: "Estádio & Conquistas" },
            { id: "parazao-gestao", label: "Parazão 2027 & Diretoria" },
            { id: "curiosidades-fontes", label: "Curiosidades & Fontes" },
          ] as { id: SectionTab; label: string }[]
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-2xl border px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider transition-all duration-300 sm:text-sm ${
                active
                  ? "shadow-lg"
                  : "liquid-glass-subtle border-white/12 text-slate-200/85 hover:bg-white/10 hover:text-white"
              }`}
              style={
                active
                  ? {
                      backgroundColor: club.theme.primary,
                      borderColor: club.theme.primary,
                      color: club.theme.badgeText,
                      boxShadow: `0 10px 24px -8px ${club.theme.glow}`,
                    }
                  : undefined
              }
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Conteúdo da Aba Selecionada */}
      {activeTab === "historia" && (
        <div className="relative z-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <article
            className="liquid-glass rounded-3xl p-6 sm:p-8 lg:col-span-2"
            style={{
              borderColor: "color-mix(in srgb, var(--club-primary) 35%, rgba(255,255,255,0.14))",
            }}
          >
            <span
              className="text-xs font-extrabold uppercase tracking-[0.16em]"
              style={{ color: club.theme.accent }}
            >
              Trajetória do Clube
            </span>
            <h3 className="mt-1 text-xl font-black text-white sm:text-2xl">
              História do {club.popularName}
            </h3>

            <div className="mt-5 space-y-4 text-sm leading-relaxed text-slate-100/90 sm:text-base">
              {club.history.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </article>

          <aside
            className="liquid-glass rounded-3xl p-6"
            style={{
              borderColor: "color-mix(in srgb, var(--club-primary) 35%, rgba(255,255,255,0.14))",
            }}
          >
            <span
              className="text-xs font-extrabold uppercase tracking-[0.16em]"
              style={{ color: club.theme.accent }}
            >
              Ficha de Identificação
            </span>
            <h3 className="mt-1 text-lg font-black text-white">
              Dados Gerais
            </h3>

            <dl className="mt-4 space-y-3 text-sm">
              <div className="liquid-glass-subtle rounded-xl p-3">
                <dt className="text-[11px] font-bold uppercase text-slate-300/75">Nome Oficial</dt>
                <dd className="mt-0.5 font-bold text-white">{club.officialName}</dd>
              </div>
              <div className="liquid-glass-subtle rounded-xl p-3">
                <dt className="text-[11px] font-bold uppercase text-slate-300/75">Fundação</dt>
                <dd className="mt-0.5 font-bold text-white">{club.founded}</dd>
              </div>
              <div className="liquid-glass-subtle rounded-xl p-3">
                <dt className="text-[11px] font-bold uppercase text-slate-300/75">Cidade / Região</dt>
                <dd className="mt-0.5 font-bold text-white">
                  {club.city} ({club.region})
                </dd>
                {club.originNote && (
                  <p className="mt-1 text-xs text-slate-300/80">{club.originNote}</p>
                )}
              </div>
              <div className="liquid-glass-subtle rounded-xl p-3">
                <dt className="text-[11px] font-bold uppercase text-slate-300/75">Clássico / Rival</dt>
                <dd className="mt-0.5 font-bold text-white">
                  {club.derby} • {club.rival}
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      )}

      {activeTab === "estadio-titulos" && (
        <div className="relative z-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section
            className="liquid-glass rounded-3xl p-6 sm:p-7"
            style={{
              borderColor: "color-mix(in srgb, var(--club-primary) 35%, rgba(255,255,255,0.14))",
            }}
          >
            <span
              className="text-xs font-extrabold uppercase tracking-[0.16em]"
              style={{ color: club.theme.accent }}
            >
              Casa do Clube
            </span>
            <h3 className="mt-1 text-xl font-black text-white sm:text-2xl">
              {club.stadium.popularName}
            </h3>
            <p className="mt-0.5 text-xs font-semibold text-slate-300/80">
              {club.stadium.officialName}
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="liquid-glass-subtle rounded-2xl p-3.5">
                <span className="text-[11px] font-bold uppercase text-slate-300/75">Localização</span>
                <p className="mt-1 text-sm font-bold text-white">{club.stadium.location}</p>
              </div>
              <div className="liquid-glass-subtle rounded-2xl p-3.5">
                <span className="text-[11px] font-bold uppercase text-slate-300/75">Capacidade</span>
                <p className="mt-1 text-sm font-bold text-white">{club.stadium.capacity}</p>
              </div>
              <div className="liquid-glass-subtle rounded-2xl p-3.5 sm:col-span-2">
                <span className="text-[11px] font-bold uppercase text-slate-300/75">Inauguração / Registro</span>
                <p className="mt-1 text-sm font-bold text-white">{club.stadium.inauguration}</p>
              </div>
            </div>

            <div className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-100/90">
              {club.stadium.notes.map((note, idx) => (
                <p key={idx}>{note}</p>
              ))}
            </div>

            {club.stadium.secondaryVenue && (
              <div className="liquid-glass-subtle mt-5 rounded-2xl p-4">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-300/80">
                  Estádio para Grandes Públicos
                </span>
                <strong className="mt-1 block text-base font-black text-white">
                  {club.stadium.secondaryVenue.popularName} ({club.stadium.secondaryVenue.name})
                </strong>
                <p className="mt-1 text-xs text-slate-200/85">
                  {club.stadium.secondaryVenue.location} • {club.stadium.secondaryVenue.capacity}
                </p>
                <p className="mt-1.5 text-xs text-slate-300/85">
                  {club.stadium.secondaryVenue.note}
                </p>
              </div>
            )}
          </section>

          <section
            className="liquid-glass rounded-3xl p-6 sm:p-7"
            style={{
              borderColor: "color-mix(in srgb, var(--club-primary) 35%, rgba(255,255,255,0.14))",
            }}
          >
            <span
              className="text-xs font-extrabold uppercase tracking-[0.16em]"
              style={{ color: club.theme.accent }}
            >
              Galeria de Troféus
            </span>
            <h3 className="mt-1 text-xl font-black text-white sm:text-2xl">
              Principais Conquistas
            </h3>

            <div
              className="mt-4 rounded-2xl border p-4 text-sm font-semibold text-white"
              style={{
                backgroundColor: "color-mix(in srgb, var(--club-primary) 22%, rgba(4, 20, 38, 0.55))",
                borderColor: "color-mix(in srgb, var(--club-primary) 50%, rgba(255,255,255,0.16))",
              }}
            >
              {club.achievements.highlight}
            </div>

            <ul className="mt-4 space-y-2.5">
              {club.achievements.titles.map((title) => (
                <li
                  key={title}
                  className="liquid-glass-subtle flex items-start gap-3 rounded-2xl p-3.5 text-sm font-semibold text-white"
                >
                  <span
                    className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: club.theme.primary }}
                  />
                  <span>{title}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}

      {activeTab === "parazao-gestao" && (
        <div className="relative z-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section
            className="liquid-glass rounded-3xl p-6 sm:p-7"
            style={{
              borderColor: "color-mix(in srgb, var(--club-primary) 35%, rgba(255,255,255,0.14))",
            }}
          >
            <span
              className="text-xs font-extrabold uppercase tracking-[0.16em]"
              style={{ color: club.theme.accent }}
            >
              Temporada 2027
            </span>
            <h3 className="mt-1 text-xl font-black text-white sm:text-2xl">
              Participação no Parazão 2027
            </h3>

            <div className="mt-4 space-y-3">
              <div className="liquid-glass-subtle rounded-2xl p-4">
                <span className="text-[11px] font-bold uppercase text-slate-300/75">Situação</span>
                <p className="mt-1 text-sm font-extrabold text-white">{club.parazao2027.status}</p>
                {club.parazao2027.group && (
                  <p className="mt-1 text-xs font-semibold text-slate-200/85">
                    Chave: {club.parazao2027.group}
                  </p>
                )}
              </div>

              <div className="liquid-glass-subtle rounded-2xl p-4">
                <span className="text-[11px] font-bold uppercase text-slate-300/75">
                  Competições Previstas em 2027
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {club.parazao2027.otherCompetitions.map((comp) => (
                    <span
                      key={comp}
                      className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold text-white"
                    >
                      {comp}
                    </span>
                  ))}
                </div>
              </div>

              {club.parazao2027.firstPhaseMatches && (
                <div className="liquid-glass-subtle rounded-2xl p-4">
                  <span className="text-[11px] font-bold uppercase text-slate-300/75">
                    Jogos da Primeira Fase (Tabela FPF)
                  </span>
                  <ul className="mt-2.5 space-y-2 text-sm text-white/95">
                    {club.parazao2027.firstPhaseMatches.map((match) => (
                      <li
                        key={match}
                        className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 font-medium"
                      >
                        {match}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {club.parazao2027.recentTimeline && (
                <div className="liquid-glass-subtle rounded-2xl p-4">
                  <span className="text-[11px] font-bold uppercase text-slate-300/75">
                    Linha do Tempo Recente
                  </span>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-200/90">
                    {club.parazao2027.recentTimeline.map((step) => (
                      <li key={step}>• {step}</li>
                    ))}
                  </ul>
                </div>
              )}

              {club.parazao2027.notes?.map((note, idx) => (
                <p key={idx} className="text-xs leading-relaxed text-slate-200/85">
                  {note}
                </p>
              ))}
            </div>
          </section>

          <section
            className="liquid-glass rounded-3xl p-6 sm:p-7"
            style={{
              borderColor: "color-mix(in srgb, var(--club-primary) 35%, rgba(255,255,255,0.14))",
            }}
          >
            <span
              className="text-xs font-extrabold uppercase tracking-[0.16em]"
              style={{ color: club.theme.accent }}
            >
              Bastidores & Comando
            </span>
            <h3 className="mt-1 text-xl font-black text-white sm:text-2xl">
              Informações Administrativas
            </h3>

            <dl className="mt-4 space-y-3 text-sm">
              <div className="liquid-glass-subtle rounded-2xl p-4">
                <dt className="text-[11px] font-bold uppercase text-slate-300/75">Presidente</dt>
                <dd className="mt-1 font-extrabold text-white">{club.administration.president}</dd>
                {club.administration.mandate && (
                  <p className="mt-0.5 text-xs text-slate-300/80">
                    Mandato: {club.administration.mandate}
                  </p>
                )}
              </div>

              {club.administration.vicePresidents && (
                <div className="liquid-glass-subtle rounded-2xl p-4">
                  <dt className="text-[11px] font-bold uppercase text-slate-300/75">
                    Vice-Presidentes
                  </dt>
                  <dd className="mt-1 font-bold text-white">
                    {club.administration.vicePresidents}
                  </dd>
                </div>
              )}

              <div className="liquid-glass-subtle rounded-2xl p-4">
                <dt className="text-[11px] font-bold uppercase text-slate-300/75">
                  Técnico para 2027
                </dt>
                <dd className="mt-1 font-extrabold text-white">
                  {club.administration.coach2027}
                </dd>
                {club.administration.staffNotes?.map((note) => (
                  <p key={note} className="mt-1 text-xs text-slate-300/85">
                    {note}
                  </p>
                ))}
              </div>

              {club.administration.contact && (
                <div className="liquid-glass-subtle rounded-2xl p-4">
                  <dt className="text-[11px] font-bold uppercase text-slate-300/75">Contato</dt>
                  <dd className="mt-1 font-semibold text-white">{club.administration.contact}</dd>
                </div>
              )}

              {(club.administration.website || club.administration.instagram) && (
                <div className="flex flex-wrap gap-2.5 pt-2">
                  {club.administration.website && (
                    <a
                      href={club.administration.website}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-xl px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider transition hover:opacity-90"
                      style={{
                        backgroundColor: club.theme.primary,
                        color: club.theme.badgeText,
                      }}
                    >
                      Site Oficial ↗️
                    </a>
                  )}
                  {club.administration.instagram && (
                    <a
                      href={club.administration.instagram}
                      target="_blank"
                      rel="noreferrer"
                      className="liquid-glass-subtle rounded-xl px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-white/15"
                    >
                      Instagram Oficial ↗️
                    </a>
                  )}
                </div>
              )}
            </dl>
          </section>
        </div>
      )}

      {activeTab === "curiosidades-fontes" && (
        <div className="relative z-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section
            className="liquid-glass rounded-3xl p-6 sm:p-7"
            style={{
              borderColor: "color-mix(in srgb, var(--club-primary) 35%, rgba(255,255,255,0.14))",
            }}
          >
            <span
              className="text-xs font-extrabold uppercase tracking-[0.16em]"
              style={{ color: club.theme.accent }}
            >
              Almanaque & Fatos
            </span>
            <h3 className="mt-1 text-xl font-black text-white sm:text-2xl">
              Curiosidades do {club.popularName}
            </h3>

            <ul className="mt-4 space-y-3">
              {club.curiosities.map((item, idx) => (
                <li
                  key={idx}
                  className="liquid-glass-subtle flex items-start gap-3 rounded-2xl p-4 text-sm leading-relaxed text-slate-100/95"
                >
                  <span
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-black"
                    style={{
                      backgroundColor: club.theme.primary,
                      color: club.theme.badgeText,
                    }}
                  >
                    {idx + 1}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section
            className="liquid-glass rounded-3xl p-6 sm:p-7"
            style={{
              borderColor: "color-mix(in srgb, var(--club-primary) 35%, rgba(255,255,255,0.14))",
            }}
          >
            <span
              className="text-xs font-extrabold uppercase tracking-[0.16em]"
              style={{ color: club.theme.accent }}
            >
              Referências Documentais
            </span>
            <h3 className="mt-1 text-xl font-black text-white sm:text-2xl">
              Fontes de Pesquisa
            </h3>

            <ul className="mt-4 space-y-2.5">
              {club.sources.map((source) => (
                <li key={source.url}>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noreferrer"
                    className="liquid-glass-subtle group flex items-center justify-between gap-3 rounded-2xl p-3.5 transition hover:bg-white/12"
                  >
                    <div className="min-w-0">
                      <span
                        className="inline-block rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider"
                        style={{
                          backgroundColor:
                            source.category === "Oficial"
                              ? "rgba(16, 185, 129, 0.22)"
                              : "rgba(56, 189, 248, 0.22)",
                          color:
                            source.category === "Oficial" ? "#6ee7b7" : "#7dd3fc",
                        }}
                      >
                        {source.category}
                      </span>
                      <p className="mt-1 truncate text-sm font-bold text-white group-hover:underline">
                        {source.label}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-bold text-slate-300 group-hover:text-white">
                      ↗️
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}
