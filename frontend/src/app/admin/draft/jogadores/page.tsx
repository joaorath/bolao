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

type DraftPlayer =
  Database["public"]["Tables"]["draft_players"]["Row"];

type DraftPosition =
  | "GOALKEEPER"
  | "DEFENDER"
  | "MIDFIELDER"
  | "FORWARD";

const positionOptions: {
  value: DraftPosition;
  label: string;
}[] = [
  {
    value: "GOALKEEPER",
    label: "Goleiro",
  },
  {
    value: "DEFENDER",
    label: "Defensor",
  },
  {
    value: "MIDFIELDER",
    label: "Meio-campista",
  },
  {
    value: "FORWARD",
    label: "Atacante",
  },
];

const positionLabels: Record<
  string,
  string
> = {
  GOALKEEPER: "Goleiro",
  DEFENDER: "Defensor",
  MIDFIELDER: "Meio-campista",
  FORWARD: "Atacante",
};

function getAge(
  birthDate: string | null,
) {
  if (!birthDate) {
    return "Idade não informada";
  }

  const [
    year,
    month,
    day,
  ] = birthDate
    .split("-")
    .map(Number);

  if (
    !year ||
    !month ||
    !day
  ) {
    return "Idade indisponível";
  }

  const today = new Date();

  let age =
    today.getFullYear() - year;

  const birthdayHasNotOccurred =
    today.getMonth() + 1 < month ||
    (
      today.getMonth() + 1 === month &&
      today.getDate() < day
    );

  if (birthdayHasNotOccurred) {
    age -= 1;
  }

  return `${age} anos`;
}

export default function DraftPlayersAdminPage() {
  const supabase = useMemo(
    () => createClient(),
    [],
  );

  const [
    players,
    setPlayers,
  ] = useState<DraftPlayer[]>([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    refreshing,
    setRefreshing,
  ] = useState(false);

  const [
    saving,
    setSaving,
  ] = useState(false);

  const [
    isAdmin,
    setIsAdmin,
  ] = useState(false);

  const [
    errorMessage,
    setErrorMessage,
  ] = useState("");

  const [
    successMessage,
    setSuccessMessage,
  ] = useState("");

  const [
    searchTerm,
    setSearchTerm,
  ] = useState("");

  const [
    editingId,
    setEditingId,
  ] = useState<string | null>(null);

  const [
    name,
    setName,
  ] = useState("");

  const [
    clubName,
    setClubName,
  ] = useState("");

  const [
    birthDate,
    setBirthDate,
  ] = useState("");

  const [
    position,
    setPosition,
  ] =
    useState<DraftPosition>(
      "GOALKEEPER",
    );

  const [
    overall,
    setOverall,
  ] = useState("");

  const [
    photoUrl,
    setPhotoUrl,
  ] = useState("");

  const [
    active,
    setActive,
  ] = useState(true);

  const loadPage = useCallback(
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
          setIsAdmin(false);

          throw new Error(
            "Sua sessão expirou. Entre novamente.",
          );
        }

        const {
          data: profile,
          error: profileError,
        } = await supabase
          .from("profiles")
          .select("is_admin")
          .eq("id", user.id)
          .maybeSingle();

        if (profileError) {
          console.error(
            "Erro ao verificar administrador:",
            profileError,
          );

          throw new Error(
            "Não foi possível verificar sua permissão.",
          );
        }

        if (!profile?.is_admin) {
          setIsAdmin(false);
          return;
        }

        setIsAdmin(true);

        const {
          data,
          error,
        } = await supabase
          .from("draft_players")
          .select("*")
          .order("club_name", {
            ascending: true,
          })
          .order("name", {
            ascending: true,
          });

        if (error) {
          console.error(
            "Erro ao carregar jogadores:",
            error,
          );

          throw new Error(
            "Não foi possível carregar os jogadores.",
          );
        }

        setPlayers(data ?? []);
      } catch (error) {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Não foi possível carregar o painel.",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [supabase],
  );

  useEffect(() => {
    void loadPage(true);
  }, [loadPage]);

  function resetForm() {
    setEditingId(null);
    setName("");
    setClubName("");
    setBirthDate("");
    setPosition("GOALKEEPER");
    setOverall("");
    setPhotoUrl("");
    setActive(true);
  }

  function startEditing(
    player: DraftPlayer,
  ) {
    setEditingId(player.id);
    setName(player.name);
    setClubName(player.club_name);
    setBirthDate(
      player.birth_date ?? "",
    );
    setPosition(
      player.position as DraftPosition,
    );
    setOverall(
      player.overall === null
        ? ""
        : String(player.overall),
    );
    setPhotoUrl(
      player.photo_url ?? "",
    );
    setActive(player.active);

    setErrorMessage("");
    setSuccessMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");

    const normalizedName =
      name.trim();

    const normalizedClubName =
      clubName.trim();

    const normalizedPhotoUrl =
      photoUrl.trim();

    if (
      normalizedName.length < 2
    ) {
      setErrorMessage(
        "Informe o nome do jogador.",
      );

      return;
    }

    if (
      normalizedClubName.length < 2
    ) {
      setErrorMessage(
        "Informe o clube do jogador.",
      );

      return;
    }

    const normalizedOverall =
      overall.trim()
        ? Number(overall)
        : null;

    if (
      normalizedOverall !== null &&
      (
        !Number.isInteger(
          normalizedOverall,
        ) ||
        normalizedOverall < 1 ||
        normalizedOverall > 100
      )
    ) {
      setErrorMessage(
        "O overall precisa ser um número inteiro entre 1 e 100.",
      );

      return;
    }

    setSaving(true);

    const payload = {
      name: normalizedName,
      club_name:
        normalizedClubName,
      birth_date:
        birthDate || null,
      position,
      overall:
        normalizedOverall,
      photo_url:
        normalizedPhotoUrl ||
        null,
      source: "MANUAL",
      active,
    };

    let saveError:
      | {
          message: string;
        }
      | null = null;

    if (editingId) {
      const { error } =
        await supabase
          .from("draft_players")
          .update(payload)
          .eq("id", editingId);

      saveError = error;
    } else {
      const { error } =
        await supabase
          .from("draft_players")
          .insert(payload);

      saveError = error;
    }

    if (saveError) {
      console.error(
        "Erro ao salvar jogador:",
        saveError,
      );

      setErrorMessage(
        saveError.message ||
          "Não foi possível salvar o jogador.",
      );

      setSaving(false);
      return;
    }

    const wasEditing =
      Boolean(editingId);

    resetForm();

    setSuccessMessage(
      wasEditing
        ? "Jogador atualizado com sucesso."
        : "Jogador cadastrado com sucesso.",
    );

    setSaving(false);

    await loadPage(false);
  }

  async function togglePlayerStatus(
    player: DraftPlayer,
  ) {
    const newStatus =
      !player.active;

    const actionLabel =
      newStatus
        ? "reativar"
        : "desativar";

    if (
      !window.confirm(
        `Deseja ${actionLabel} ${player.name}?`,
      )
    ) {
      return;
    }

    setErrorMessage("");
    setSuccessMessage("");

    const { error } =
      await supabase
        .from("draft_players")
        .update({
          active: newStatus,
        })
        .eq("id", player.id);

    if (error) {
      console.error(
        "Erro ao alterar jogador:",
        error,
      );

      setErrorMessage(
        "Não foi possível alterar o jogador.",
      );

      return;
    }

    setPlayers(
      (currentPlayers) =>
        currentPlayers.map(
          (currentPlayer) =>
            currentPlayer.id ===
            player.id
              ? {
                  ...currentPlayer,
                  active: newStatus,
                }
              : currentPlayer,
        ),
    );

    setSuccessMessage(
      newStatus
        ? "Jogador reativado."
        : "Jogador desativado.",
    );
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl rounded-2xl border border-brand-border bg-brand-surface p-8 text-brand-muted">
        Carregando jogadores do Draft...
      </div>
    );
  }

  if (!isAdmin) {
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

  const normalizedSearchTerm =
    searchTerm
      .trim()
      .toLocaleLowerCase(
        "pt-BR",
      );

  const filteredPlayers =
    players.filter((player) => {
      if (!normalizedSearchTerm) {
        return true;
      }

      return (
        player.name
          .toLocaleLowerCase(
            "pt-BR",
          )
          .includes(
            normalizedSearchTerm,
          ) ||
        player.club_name
          .toLocaleLowerCase(
            "pt-BR",
          )
          .includes(
            normalizedSearchTerm,
          ) ||
        (
          positionLabels[
            player.position
          ] ?? player.position
        )
          .toLocaleLowerCase(
            "pt-BR",
          )
          .includes(
            normalizedSearchTerm,
          )
      );
    });

  const activePlayers =
    players.filter(
      (player) => player.active,
    ).length;

  const pendingOveralls =
    players.filter(
      (player) =>
        player.overall === null,
    ).length;

  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/admin"
          className="text-sm font-bold text-brand-secondary transition hover:text-brand-secondary-hover"
        >
          ← Central de administração
        </Link>

        <Link
          href="/draft"
          className="text-sm font-bold text-brand-muted transition hover:text-white"
        >
          Ver página do Draft
        </Link>

        <Link
            href="/admin/draft/importar"
            className="text-sm font-bold text-brand-primary transition hover:text-brand-primary-hover"
            >
            Importar jogadores
        </Link>
      </div>

      <section className="mt-5 rounded-3xl border border-brand-border bg-brand-surface p-6 sm:p-8">
        <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-brand-primary">
          ADMINISTRAÇÃO DO DRAFT
        </span>

        <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">
          Jogadores
        </h1>

        <p className="mt-3 max-w-3xl leading-7 text-brand-muted">
          Cadastre os atletas que poderão ser
          sorteados para os leilões do Draft
          Charqueons.
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <SummaryCard
            label="Cadastrados"
            value={players.length}
          />

          <SummaryCard
            label="Ativos"
            value={activePlayers}
          />

          <SummaryCard
            label="Sem overall"
            value={pendingOveralls}
          />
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

      <section className="mt-6 rounded-2xl border border-brand-border bg-brand-surface p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold">
              {editingId
                ? "Editar jogador"
                : "Cadastrar jogador"}
            </h2>

            <p className="mt-1 text-sm text-brand-muted">
              O overall e a foto podem ser
              adicionados posteriormente.
            </p>
          </div>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border border-brand-border px-4 py-2 text-sm font-bold text-brand-muted transition hover:border-brand-primary hover:text-white"
            >
              Cancelar edição
            </button>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-6 grid gap-5 md:grid-cols-2"
        >
          <FieldLabel label="Nome do jogador">
            <input
              value={name}
              onChange={(event) => {
                setName(
                  event.target.value,
                );
              }}
              type="text"
              required
              minLength={2}
              maxLength={120}
              placeholder="Nome completo"
              className="w-full rounded-xl border border-brand-border bg-brand-background px-4 py-3 outline-none transition focus:border-brand-primary"
            />
          </FieldLabel>

          <FieldLabel label="Clube">
            <input
              value={clubName}
              onChange={(event) => {
                setClubName(
                  event.target.value,
                );
              }}
              type="text"
              required
              minLength={2}
              maxLength={120}
              placeholder="Nome do clube"
              className="w-full rounded-xl border border-brand-border bg-brand-background px-4 py-3 outline-none transition focus:border-brand-primary"
            />
          </FieldLabel>

          <FieldLabel label="Data de nascimento">
            <input
              value={birthDate}
              onChange={(event) => {
                setBirthDate(
                  event.target.value,
                );
              }}
              type="date"
              className="w-full rounded-xl border border-brand-border bg-brand-background px-4 py-3 outline-none transition focus:border-brand-primary"
            />
          </FieldLabel>

          <FieldLabel label="Posição">
            <select
              value={position}
              onChange={(event) => {
                setPosition(
                  event.target
                    .value as DraftPosition,
                );
              }}
              className="w-full rounded-xl border border-brand-border bg-brand-background px-4 py-3 outline-none transition focus:border-brand-primary"
            >
              {positionOptions.map(
                (option) => (
                  <option
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </option>
                ),
              )}
            </select>
          </FieldLabel>

          <FieldLabel label="Overall">
            <input
              value={overall}
              onChange={(event) => {
                setOverall(
                  event.target.value,
                );
              }}
              type="number"
              min={1}
              max={100}
              step={1}
              placeholder="Aguardando avaliação"
              className="w-full rounded-xl border border-brand-border bg-brand-background px-4 py-3 outline-none transition focus:border-brand-primary"
            />
          </FieldLabel>

          <FieldLabel label="URL da foto">
            <input
              value={photoUrl}
              onChange={(event) => {
                setPhotoUrl(
                  event.target.value,
                );
              }}
              type="url"
              placeholder="https://..."
              className="w-full rounded-xl border border-brand-border bg-brand-background px-4 py-3 outline-none transition focus:border-brand-primary"
            />
          </FieldLabel>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-brand-border bg-brand-background/60 p-4 md:col-span-2">
            <input
              checked={active}
              onChange={(event) => {
                setActive(
                  event.target.checked,
                );
              }}
              type="checkbox"
              className="mt-1 h-5 w-5 accent-brand-primary"
            />

            <span>
              <strong className="block text-sm">
                Jogador ativo
              </strong>

              <span className="mt-1 block text-xs leading-5 text-brand-muted">
                Apenas jogadores ativos poderão
                participar dos sorteios.
              </span>
            </span>
          </label>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-xl bg-brand-primary px-6 py-3 font-extrabold text-white transition hover:bg-brand-primary-hover disabled:cursor-wait disabled:opacity-60 sm:w-auto"
            >
              {saving
                ? "Salvando..."
                : editingId
                  ? "Salvar alterações"
                  : "Cadastrar jogador"}
            </button>
          </div>
        </form>
      </section>

      <section className="mt-6 rounded-2xl border border-brand-border bg-brand-surface">
        <div className="flex flex-col gap-4 border-b border-brand-border p-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-extrabold">
              Banco de jogadores
            </h2>

            <p className="mt-1 text-sm text-brand-muted">
              {filteredPlayers.length} de{" "}
              {players.length} jogadores
              exibidos.
            </p>
          </div>

          <div className="flex w-full gap-3 sm:w-auto">
            <input
              value={searchTerm}
              onChange={(event) => {
                setSearchTerm(
                  event.target.value,
                );
              }}
              type="search"
              placeholder="Buscar jogador ou clube"
              className="min-w-0 flex-1 rounded-xl border border-brand-border bg-brand-background px-4 py-2.5 outline-none transition focus:border-brand-primary sm:w-64"
            />

            <button
              type="button"
              disabled={refreshing}
              onClick={() => {
                void loadPage(false);
              }}
              className="shrink-0 rounded-xl border border-brand-secondary/40 px-4 py-2.5 text-sm font-bold text-brand-secondary transition hover:bg-brand-secondary/10 disabled:cursor-wait disabled:opacity-50"
            >
              {refreshing
                ? "Atualizando..."
                : "Atualizar"}
            </button>
          </div>
        </div>

        {filteredPlayers.length === 0 ? (
          <div className="p-8 text-center text-brand-muted">
            {players.length === 0
              ? "Nenhum jogador cadastrado."
              : "Nenhum jogador encontrado nessa busca."}
          </div>
        ) : (
          <div className="divide-y divide-brand-border">
            {filteredPlayers.map(
              (player) => (
                <article
                  key={player.id}
                  className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-brand-border bg-brand-background text-lg font-extrabold text-brand-secondary">
                    {player.photo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={
                          player.photo_url
                        }
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      player.name
                        .split(/\s+/)
                        .filter(Boolean)
                        .slice(0, 2)
                        .map(
                          (part) =>
                            part[0],
                        )
                        .join("")
                        .toUpperCase()
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <strong className="truncate text-lg">
                        {player.name}
                      </strong>

                      <span
                        className={
                          player.active
                            ? "rounded-full bg-emerald-400/10 px-2.5 py-1 text-[10px] font-extrabold uppercase text-emerald-300"
                            : "rounded-full bg-slate-400/10 px-2.5 py-1 text-[10px] font-extrabold uppercase text-slate-400"
                        }
                      >
                        {player.active
                          ? "Ativo"
                          : "Inativo"}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-brand-muted">
                      {player.club_name}
                      {" · "}
                      {positionLabels[
                        player.position
                      ] ??
                        player.position}
                      {" · "}
                      {getAge(
                        player.birth_date,
                      )}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="min-w-16 rounded-xl border border-brand-border bg-brand-background px-3 py-2 text-center">
                      <span className="block text-[9px] font-bold uppercase text-brand-muted">
                        Overall
                      </span>

                      <strong className="mt-1 block text-lg text-brand-primary">
                        {player.overall ??
                          "—"}
                      </strong>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        startEditing(
                          player,
                        );
                      }}
                      className="rounded-xl border border-brand-secondary/40 px-4 py-2.5 text-sm font-bold text-brand-secondary transition hover:bg-brand-secondary/10"
                    >
                      Editar
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        void togglePlayerStatus(
                          player,
                        );
                      }}
                      className={
                        player.active
                          ? "rounded-xl border border-amber-400/40 px-4 py-2.5 text-sm font-bold text-amber-300 transition hover:bg-amber-400/10"
                          : "rounded-xl border border-emerald-400/40 px-4 py-2.5 text-sm font-bold text-emerald-300 transition hover:bg-emerald-400/10"
                      }
                    >
                      {player.active
                        ? "Desativar"
                        : "Reativar"}
                    </button>
                  </div>
                </article>
              ),
            )}
          </div>
        )}
      </section>
    </div>
  );
}

function SummaryCard({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <article className="rounded-xl border border-brand-border bg-brand-background/50 p-4">
      <span className="text-[10px] font-extrabold uppercase tracking-wider text-brand-muted">
        {label}
      </span>

      <strong className="mt-2 block text-2xl">
        {value}
      </strong>
    </article>
  );
}

function FieldLabel({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-slate-300">
        {label}
      </span>

      {children}
    </label>
  );
}