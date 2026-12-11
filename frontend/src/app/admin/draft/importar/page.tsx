"use client";

import Link from "next/link";

import {
  type FormEvent,
  useMemo,
  useState,
} from "react";

import { createClient } from "@/lib/supabase/client";

import type {
  Database,
} from "@/types/database.types";

type DraftPosition =
  | "GOALKEEPER"
  | "DEFENDER"
  | "MIDFIELDER"
  | "FORWARD";

type DraftPlayerInsert =
  Database["public"]["Tables"]["draft_players"]["Insert"];

type PreviewRow = {
  lineNumber: number;
  name: string;
  clubName: string;
  birthDate: string | null;
  position: DraftPosition | null;
  overall: number | null;
  photoUrl: string | null;
  error: string | null;
};

const positionLabels: Record<
  DraftPosition,
  string
> = {
  GOALKEEPER: "Goleiro",
  DEFENDER: "Defensor",
  MIDFIELDER: "Meio-campista",
  FORWARD: "Atacante",
};

const exampleCsv = `nome;clube;data_nascimento;posicao;overall;foto
João Silva;Clube Exemplo;2001-05-12;Atacante;82;
Pedro Santos;Clube Exemplo;20/09/1998;Goleiro;78;https://exemplo.com/foto.jpg
Carlos Souza;Outro Clube;;Meio-campista;;`;

function normalizeText(
  value: string,
) {
  return value
    .trim()
    .normalize("NFD")
    .replace(
      /[\u0300-\u036f]/g,
      "",
    )
    .toLocaleLowerCase("pt-BR");
}

function createPlayerKey(
  name: string,
  clubName: string,
) {
  return `${normalizeText(name)}::${normalizeText(clubName)}`;
}

function parseDelimitedLine(
  line: string,
  delimiter: string,
) {
  const values: string[] = [];

  let currentValue = "";
  let insideQuotes = false;

  for (
    let index = 0;
    index < line.length;
    index += 1
  ) {
    const character =
      line[index];

    if (character === '"') {
      const nextCharacter =
        line[index + 1];

      if (
        insideQuotes &&
        nextCharacter === '"'
      ) {
        currentValue += '"';
        index += 1;
      } else {
        insideQuotes =
          !insideQuotes;
      }

      continue;
    }

    if (
      character === delimiter &&
      !insideQuotes
    ) {
      values.push(
        currentValue.trim(),
      );

      currentValue = "";
      continue;
    }

    currentValue += character;
  }

  values.push(
    currentValue.trim(),
  );

  return values;
}

function normalizePosition(
  value: string,
): DraftPosition | null {
  const normalized = normalizeText(
    value,
  )
    .replace(
      /[^a-z0-9]/g,
      "",
    )
    .toUpperCase();

  const goalkeepers = [
    "GOL",
    "GK",
    "GOLEIRO",
    "GOALKEEPER",
  ];

  const defenders = [
    "DEF",
    "ZAG",
    "ZAGUEIRO",
    "LATERAL",
    "DEFENSOR",
    "DEFENDER",
  ];

  const midfielders = [
    "MEI",
    "MC",
    "VOL",
    "VOLANTE",
    "MEIA",
    "MEIOCAMPISTA",
    "MIDFIELDER",
  ];

  const forwards = [
    "ATA",
    "ATACANTE",
    "PONTA",
    "CENTROAVANTE",
    "FORWARD",
  ];

  if (
    goalkeepers.includes(normalized)
  ) {
    return "GOALKEEPER";
  }

  if (
    defenders.includes(normalized)
  ) {
    return "DEFENDER";
  }

  if (
    midfielders.includes(normalized)
  ) {
    return "MIDFIELDER";
  }

  if (
    forwards.includes(normalized)
  ) {
    return "FORWARD";
  }

  return null;
}

function isValidIsoDate(
  value: string,
) {
  const match = value.match(
    /^(\d{4})-(\d{2})-(\d{2})$/,
  );

  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const date = new Date(
    Date.UTC(
      year,
      month - 1,
      day,
    ),
  );

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() ===
      month - 1 &&
    date.getUTCDate() === day
  );
}

function normalizeBirthDate(
  value: string,
) {
  const trimmedValue =
    value.trim();

  if (!trimmedValue) {
    return {
      value: null,
      error: null,
    };
  }

  if (
    isValidIsoDate(
      trimmedValue,
    )
  ) {
    return {
      value: trimmedValue,
      error: null,
    };
  }

  const brazilianDate =
    trimmedValue.match(
      /^(\d{2})\/(\d{2})\/(\d{4})$/,
    );

  if (brazilianDate) {
    const normalized =
      `${brazilianDate[3]}-${brazilianDate[2]}-${brazilianDate[1]}`;

    if (isValidIsoDate(normalized)) {
      return {
        value: normalized,
        error: null,
      };
    }
  }

  return {
    value: null,
    error:
      "Data inválida. Use AAAA-MM-DD ou DD/MM/AAAA.",
  };
}

function normalizeOverall(
  value: string,
) {
  const trimmedValue =
    value.trim();

  if (!trimmedValue) {
    return {
      value: null,
      error: null,
    };
  }

  const parsedValue =
    Number(trimmedValue);

  if (
    !Number.isInteger(
      parsedValue,
    ) ||
    parsedValue < 1 ||
    parsedValue > 100
  ) {
    return {
      value: null,
      error:
        "Overall precisa ser um inteiro entre 1 e 100.",
    };
  }

  return {
    value: parsedValue,
    error: null,
  };
}

function normalizePhotoUrl(
  value: string,
) {
  const trimmedValue =
    value.trim();

  if (!trimmedValue) {
    return {
      value: null,
      error: null,
    };
  }

  try {
    const url =
      new URL(trimmedValue);

    if (
      url.protocol !== "http:" &&
      url.protocol !== "https:"
    ) {
      throw new Error();
    }

    return {
      value: trimmedValue,
      error: null,
    };
  } catch {
    return {
      value: null,
      error:
        "A URL da foto é inválida.",
    };
  }
}

function parsePlayers(
  rawData: string,
) {
  const cleanData = rawData
    .replace(/^\uFEFF/, "")
    .trim();

  if (!cleanData) {
    return [];
  }

  const lines = cleanData
    .split(/\r?\n/)
    .filter(
      (line) =>
        line.trim().length > 0,
    );

  if (lines.length === 0) {
    return [];
  }

  const semicolonCount =
    (
      lines[0].match(/;/g) ??
      []
    ).length;

  const commaCount =
    (
      lines[0].match(/,/g) ??
      []
    ).length;

  const delimiter =
    semicolonCount >= commaCount
      ? ";"
      : ",";

  const firstColumns =
    parseDelimitedLine(
      lines[0],
      delimiter,
    );

  const firstColumn =
    normalizeText(
      firstColumns[0] ?? "",
    );

  const hasHeader = [
    "nome",
    "name",
    "jogador",
    "nome do jogador",
  ].includes(firstColumn);

  const dataLines = hasHeader
    ? lines.slice(1)
    : lines;

  const rows: PreviewRow[] =
    dataLines.map(
      (line, index) => {
        const lineNumber =
          index +
          (hasHeader ? 2 : 1);

        const columns =
          parseDelimitedLine(
            line,
            delimiter,
          );

        const name =
          columns[0]?.trim() ?? "";

        const clubName =
          columns[1]?.trim() ?? "";

        const birthDateResult =
          normalizeBirthDate(
            columns[2] ?? "",
          );

        const position =
          normalizePosition(
            columns[3] ?? "",
          );

        const overallResult =
          normalizeOverall(
            columns[4] ?? "",
          );

        const photoResult =
          normalizePhotoUrl(
            columns[5] ?? "",
          );

        const errors: string[] =
          [];

        if (
          name.length < 2
        ) {
          errors.push(
            "Nome não informado.",
          );
        }

        if (
          clubName.length < 2
        ) {
          errors.push(
            "Clube não informado.",
          );
        }

        if (!position) {
          errors.push(
            "Posição inválida.",
          );
        }

        if (
          birthDateResult.error
        ) {
          errors.push(
            birthDateResult.error,
          );
        }

        if (
          overallResult.error
        ) {
          errors.push(
            overallResult.error,
          );
        }

        if (photoResult.error) {
          errors.push(
            photoResult.error,
          );
        }

        return {
          lineNumber,
          name,
          clubName,
          birthDate:
            birthDateResult.value,
          position,
          overall:
            overallResult.value,
          photoUrl:
            photoResult.value,
          error:
            errors.length > 0
              ? errors.join(" ")
              : null,
        };
      },
    );

  const seenPlayers =
    new Set<string>();

  return rows.map((row) => {
    if (
      row.error ||
      !row.name ||
      !row.clubName
    ) {
      return row;
    }

    const key =
      createPlayerKey(
        row.name,
        row.clubName,
      );

    if (
      seenPlayers.has(key)
    ) {
      return {
        ...row,
        error:
          "Jogador duplicado no arquivo.",
      };
    }

    seenPlayers.add(key);

    return row;
  });
}

export default function ImportDraftPlayersPage() {
  const supabase = useMemo(
    () => createClient(),
    [],
  );

  const [
    rawData,
    setRawData,
  ] = useState(exampleCsv);

  const [
    previewRows,
    setPreviewRows,
  ] = useState<PreviewRow[]>(
    [],
  );

  const [
    importing,
    setImporting,
  ] = useState(false);

  const [
    errorMessage,
    setErrorMessage,
  ] = useState("");

  const [
    successMessage,
    setSuccessMessage,
  ] = useState("");

  const validRows =
    previewRows.filter(
      (row) =>
        !row.error &&
        row.position,
    );

  const invalidRows =
    previewRows.filter(
      (row) => row.error,
    );

  function handlePreview(
    event?: FormEvent,
  ) {
    event?.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");

    const rows =
      parsePlayers(rawData);

    if (rows.length === 0) {
      setPreviewRows([]);

      setErrorMessage(
        "Nenhum jogador foi encontrado.",
      );

      return;
    }

    setPreviewRows(rows);
  }

  async function handleFile(
    file: File | null,
  ) {
    if (!file) {
      return;
    }

    setErrorMessage("");
    setSuccessMessage("");

    try {
      const contents =
        await file.text();

      setRawData(contents);
      setPreviewRows([]);
    } catch {
      setErrorMessage(
        "Não foi possível ler o arquivo.",
      );
    }
  }

  function downloadTemplate() {
    const template =
      `nome;clube;data_nascimento;posicao;overall;foto\r\n` +
      `Nome do Jogador;Nome do Clube;2000-01-31;Atacante;80;\r\n`;

    const blob = new Blob(
      [template],
      {
        type:
          "text/csv;charset=utf-8",
      },
    );

    const url =
      URL.createObjectURL(blob);

    const link =
      document.createElement("a");

    link.href = url;
    link.download =
      "modelo-jogadores-draft.csv";

    document.body.appendChild(
      link,
    );

    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  }

  async function importPlayers() {
    setErrorMessage("");
    setSuccessMessage("");

    if (
      previewRows.length === 0
    ) {
      setErrorMessage(
        "Gere a prévia antes de importar.",
      );

      return;
    }

    if (
      invalidRows.length > 0
    ) {
      setErrorMessage(
        "Corrija as linhas inválidas antes de importar.",
      );

      return;
    }

    setImporting(true);

    try {
      const {
        data: { user },
      } =
        await supabase.auth.getUser();

      if (!user) {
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

      if (
        profileError ||
        !profile?.is_admin
      ) {
        throw new Error(
          "Você não possui permissão para importar jogadores.",
        );
      }

      const {
        data: existingPlayers,
        error: existingError,
      } = await supabase
        .from("draft_players")
        .select(
          "name, club_name",
        );

      if (existingError) {
        console.error(
          "Erro ao verificar jogadores existentes:",
          existingError,
        );

        throw new Error(
          "Não foi possível verificar os jogadores existentes.",
        );
      }

      const existingKeys =
        new Set(
          (existingPlayers ?? []).map(
            (player) =>
              createPlayerKey(
                player.name,
                player.club_name,
              ),
          ),
        );

      const newRows =
        validRows.filter(
          (row) =>
            !existingKeys.has(
              createPlayerKey(
                row.name,
                row.clubName,
              ),
            ),
        );

      const skippedCount =
        validRows.length -
        newRows.length;

      if (
        newRows.length === 0
      ) {
        setSuccessMessage(
          `Nenhum jogador novo foi importado. ${skippedCount} já estavam cadastrados.`,
        );

        setImporting(false);
        return;
      }

      const payload:
        DraftPlayerInsert[] =
        newRows.map((row) => ({
          name: row.name,
          club_name:
            row.clubName,
          birth_date:
            row.birthDate,
          position:
            row.position!,
          overall: row.overall,
          photo_url:
            row.photoUrl,
          source: "BULK_IMPORT",
          active: true,
        }));

      const batchSize = 100;

      let importedCount = 0;

      for (
        let startIndex = 0;
        startIndex <
        payload.length;
        startIndex += batchSize
      ) {
        const batch =
          payload.slice(
            startIndex,
            startIndex +
              batchSize,
          );

        const { error } =
          await supabase
            .from(
              "draft_players",
            )
            .insert(batch);

        if (error) {
          console.error(
            "Erro ao importar lote:",
            error,
          );

          throw new Error(
            `A importação parou após ${importedCount} jogadores. ${error.message}`,
          );
        }

        importedCount +=
          batch.length;
      }

      setSuccessMessage(
        `${importedCount} jogadores importados com sucesso.${
          skippedCount > 0
            ? ` ${skippedCount} duplicados foram ignorados.`
            : ""
        }`,
      );

      setPreviewRows([]);
      setRawData("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Não foi possível importar os jogadores.",
      );
    } finally {
      setImporting(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-wrap gap-4">
        <Link
          href="/admin"
          className="text-sm font-bold text-brand-secondary transition hover:text-brand-secondary-hover"
        >
          ← Central de administração
        </Link>

        <Link
          href="/admin/draft/jogadores"
          className="text-sm font-bold text-brand-muted transition hover:text-white"
        >
          Banco de jogadores
        </Link>
      </div>

      <section className="mt-6 rounded-3xl border border-brand-border bg-brand-surface p-6 sm:p-8">
        <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-brand-primary">
          ADMINISTRAÇÃO DO DRAFT
        </span>

        <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">
          Importar jogadores
        </h1>

        <p className="mt-3 max-w-3xl leading-7 text-brand-muted">
          Carregue um CSV ou cole os dados dos
          jogadores. Nenhum registro será salvo
          antes da validação e da confirmação.
        </p>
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
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-extrabold">
              Arquivo de jogadores
            </h2>

            <p className="mt-1 text-sm text-brand-muted">
              Recomendamos CSV separado por
              ponto e vírgula.
            </p>
          </div>

          <button
            type="button"
            onClick={downloadTemplate}
            className="rounded-xl border border-brand-secondary/40 px-4 py-2.5 text-sm font-bold text-brand-secondary transition hover:bg-brand-secondary/10"
          >
            Baixar modelo CSV
          </button>
        </div>

        <label className="mt-6 block cursor-pointer rounded-xl border border-dashed border-brand-secondary/50 bg-brand-secondary/5 p-6 text-center transition hover:bg-brand-secondary/10">
          <strong className="block text-brand-secondary">
            Selecionar arquivo CSV
          </strong>

          <span className="mt-2 block text-sm text-brand-muted">
            O conteúdo também poderá ser editado
            antes da importação.
          </span>

          <input
            type="file"
            accept=".csv,text/csv"
            onChange={(event) => {
              void handleFile(
                event.target
                  .files?.[0] ??
                  null,
              );
            }}
            className="sr-only"
          />
        </label>

        <form
          onSubmit={handlePreview}
          className="mt-5"
        >
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-slate-300">
              Dados para importação
            </span>

            <textarea
              value={rawData}
              onChange={(event) => {
                setRawData(
                  event.target.value,
                );

                setPreviewRows([]);
                setSuccessMessage("");
              }}
              rows={12}
              spellCheck={false}
              className="w-full resize-y rounded-xl border border-brand-border bg-brand-background px-4 py-3 font-mono text-sm leading-6 outline-none transition focus:border-brand-primary"
            />
          </label>

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="submit"
              className="rounded-xl bg-brand-primary px-5 py-3 font-extrabold text-white transition hover:bg-brand-primary-hover"
            >
              Validar e gerar prévia
            </button>

            <button
              type="button"
              onClick={() => {
                setRawData("");
                setPreviewRows([]);
                setErrorMessage("");
                setSuccessMessage("");
              }}
              className="rounded-xl border border-brand-border px-5 py-3 font-bold text-brand-muted transition hover:border-brand-primary hover:text-white"
            >
              Limpar
            </button>
          </div>
        </form>
      </section>

      {previewRows.length > 0 && (
        <section className="mt-6 overflow-hidden rounded-2xl border border-brand-border bg-brand-surface">
          <div className="flex flex-col gap-4 border-b border-brand-border p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-extrabold">
                Prévia da importação
              </h2>

              <p className="mt-1 text-sm text-brand-muted">
                {validRows.length} válidos
                {" · "}
                {invalidRows.length} inválidos
              </p>
            </div>

            <button
              type="button"
              disabled={
                importing ||
                invalidRows.length > 0
              }
              onClick={() => {
                void importPlayers();
              }}
              className="rounded-xl bg-brand-primary px-5 py-3 font-extrabold text-white transition hover:bg-brand-primary-hover disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
            >
              {importing
                ? "Importando..."
                : `Importar ${validRows.length} jogadores`}
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-brand-background/60 text-xs uppercase tracking-wider text-brand-muted">
                <tr>
                  <th className="px-4 py-3">
                    Linha
                  </th>

                  <th className="px-4 py-3">
                    Jogador
                  </th>

                  <th className="px-4 py-3">
                    Clube
                  </th>

                  <th className="px-4 py-3">
                    Posição
                  </th>

                  <th className="px-4 py-3">
                    Overall
                  </th>

                  <th className="px-4 py-3">
                    Situação
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-brand-border">
                {previewRows.map(
                  (row) => (
                    <tr
                      key={
                        row.lineNumber
                      }
                      className={
                        row.error
                          ? "bg-red-400/5"
                          : ""
                      }
                    >
                      <td className="px-4 py-4 text-brand-muted">
                        {row.lineNumber}
                      </td>

                      <td className="px-4 py-4 font-bold">
                        {row.name || "—"}

                        {row.birthDate && (
                          <span className="mt-1 block text-xs font-normal text-brand-muted">
                            {
                              row.birthDate
                            }
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-4">
                        {row.clubName ||
                          "—"}
                      </td>

                      <td className="px-4 py-4">
                        {row.position
                          ? positionLabels[
                              row
                                .position
                            ]
                          : "—"}
                      </td>

                      <td className="px-4 py-4">
                        {row.overall ??
                          "Pendente"}
                      </td>

                      <td className="max-w-xs px-4 py-4">
                        {row.error ? (
                          <span className="text-xs leading-5 text-red-300">
                            {row.error}
                          </span>
                        ) : (
                          <span className="rounded-full bg-emerald-400/10 px-2.5 py-1 text-[10px] font-extrabold uppercase text-emerald-300">
                            Válido
                          </span>
                        )}
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}