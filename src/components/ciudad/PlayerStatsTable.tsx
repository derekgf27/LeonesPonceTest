"use client";

import clsx from "clsx";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Tx, useTx } from "@/components/ciudad/T";
import type { PlayerStatLine } from "@/lib/team-stats";

type StatCol = Exclude<
  keyof PlayerStatLine,
  "key" | "name" | "slug" | "number"
>;
type SortKey = StatCol | "name";
type Dir = "asc" | "desc";

type Col = {
  key: StatCol;
  es: string;
  en: string;
  titleEs: string;
  titleEn: string;
  whole?: boolean;
};

const COLS: Col[] = [
  {
    key: "games",
    es: "PJ",
    en: "GP",
    titleEs: "Partidos jugados",
    titleEn: "Games played",
    whole: true,
  },
  {
    key: "mpg",
    es: "MIN",
    en: "MIN",
    titleEs: "Minutos por juego",
    titleEn: "Minutes per game",
  },
  {
    key: "ppg",
    es: "PTS",
    en: "PTS",
    titleEs: "Puntos por juego",
    titleEn: "Points per game",
  },
  {
    key: "rpg",
    es: "REB",
    en: "REB",
    titleEs: "Rebotes por juego",
    titleEn: "Rebounds per game",
  },
  {
    key: "apg",
    es: "AST",
    en: "AST",
    titleEs: "Asistencias por juego",
    titleEn: "Assists per game",
  },
  {
    key: "spg",
    es: "ROB",
    en: "STL",
    titleEs: "Robos por juego",
    titleEn: "Steals per game",
  },
  {
    key: "bpg",
    es: "TAP",
    en: "BLK",
    titleEs: "Tapones por juego",
    titleEn: "Blocks per game",
  },
  {
    key: "fgPct",
    es: "TC%",
    en: "FG%",
    titleEs: "Porcentaje de tiros de campo",
    titleEn: "Field goal percentage",
  },
  {
    key: "tpPct",
    es: "3P%",
    en: "3P%",
    titleEs: "Porcentaje de triples",
    titleEn: "3-point percentage",
  },
  {
    key: "ftPct",
    es: "TL%",
    en: "FT%",
    titleEs: "Porcentaje de tiros libres",
    titleEn: "Free throw percentage",
  },
];

const cell = (n: number | null, col: Col) =>
  n == null ? "—" : col.whole ? String(Math.round(n)) : n.toFixed(1);

/** Sort by one column; players without a value always go last. Ties fall back to points. */
function sortLines(lines: PlayerStatLine[], key: SortKey, dir: Dir) {
  const sign = dir === "asc" ? 1 : -1;
  return [...lines].sort((a, b) => {
    if (key === "name") return sign * a.name.localeCompare(b.name, "es");
    const x = a[key];
    const y = b[key];
    if (x == null || y == null) return x == null ? (y == null ? 0 : 1) : -1;
    return sign * (x - y) || (b.ppg ?? -1) - (a.ppg ?? -1);
  });
}

function SortButton({
  active,
  dir,
  label,
  title,
  onClick,
  alignRight,
}: {
  active: boolean;
  dir: Dir;
  label: React.ReactNode;
  title?: string;
  onClick: () => void;
  alignRight?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={clsx(
        "inline-flex min-h-11 cursor-pointer items-center gap-1 font-bold tracking-[0.12em] uppercase hover:underline hover:underline-offset-4",
        alignRight && "flex-row-reverse",
        active && "text-crimson",
      )}
    >
      <span>{label}</span>
      <span
        aria-hidden
        className={clsx("w-2 text-[0.7rem]", !active && "opacity-0")}
      >
        {dir === "asc" ? "▲" : "▼"}
      </span>
    </button>
  );
}

/**
 * Every player's season with the Leones, like BSN's "Jugadores" table. Click a column heading to sort by it
 * (again to flip the order). Columns without data (when BSN can't be reached) are left out.
 * Scrolls sideways on phones, name column pinned.
 */
export function PlayerStatsTable({
  lines,
  season,
}: {
  lines: PlayerStatLine[];
  season: string | null;
}) {
  const tx = useTx();
  const [sort, setSort] = useState<{ key: SortKey; dir: Dir }>({
    key: "ppg",
    dir: "desc",
  });
  const cols = useMemo(
    () => COLS.filter((c) => lines.some((l) => l[c.key] != null)),
    [lines],
  );
  const rows = useMemo(
    () => sortLines(lines, sort.key, sort.dir),
    [lines, sort],
  );
  if (!lines.length) return null;

  // First click: stats high-to-low, names A–Z. Clicking the same column flips it.
  const sortBy = (key: SortKey) =>
    setSort((s) =>
      s.key === key
        ? { key, dir: s.dir === "asc" ? "desc" : "asc" }
        : { key, dir: key === "name" ? "asc" : "desc" },
    );
  const ariaSort = (key: SortKey) =>
    sort.key === key
      ? sort.dir === "asc"
        ? "ascending"
        : "descending"
      : undefined;
  const sortedCol = COLS.find((c) => c.key === sort.key);
  const sortedBy = sortedCol
    ? tx(sortedCol.titleEs, sortedCol.titleEn).toLowerCase()
    : tx("nombre", "name");

  return (
    <section
      aria-labelledby="player-stats-title"
      className="container-x py-12 lg:py-16"
    >
      <h2
        id="player-stats-title"
        className="font-wordmark text-4xl leading-none uppercase"
      >
        <Tx es="Jugadores" en="Players" />
      </h2>
      <p className="mt-2 text-sm text-ink/80">
        <Tx
          es="Toca un título para ordenar la tabla."
          en="Tap a heading to sort the table."
        />
      </p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[44rem] border-collapse text-left tabular-nums">
          <caption className="sr-only" aria-live="polite">
            {tx(
              `Promedios por juego${season ? ` de la temporada ${season}` : ""}, ordenados por ${sortedBy}`,
              `Per-game averages${season ? ` for the ${season} season` : ""}, sorted by ${sortedBy}`,
            )}
          </caption>
          <thead>
            <tr className="border-y-[3px] border-ink text-xs">
              <th
                scope="col"
                aria-sort={ariaSort("name")}
                className="sticky left-0 z-10 bg-bone py-0.5 pr-3 pl-9"
              >
                <SortButton
                  active={sort.key === "name"}
                  dir={sort.dir}
                  label={<Tx es="Jugador" en="Player" />}
                  onClick={() => sortBy("name")}
                />
              </th>
              {cols.map((c) => (
                <th
                  key={c.key}
                  scope="col"
                  aria-sort={ariaSort(c.key)}
                  className="px-2 py-0.5 text-right last:pr-2"
                >
                  <SortButton
                    active={sort.key === c.key}
                    dir={sort.dir}
                    label={tx(c.es, c.en)}
                    title={tx(c.titleEs, c.titleEn)}
                    onClick={() => sortBy(c.key)}
                    alignRight
                  />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((l) => (
              <tr key={l.key} className="border-b border-ink/25">
                <th
                  scope="row"
                  className="sticky left-0 z-10 bg-bone py-1.5 pr-3 text-left font-semibold whitespace-nowrap"
                >
                  <span className="inline-flex min-h-11 items-center gap-2.5">
                    <span className="w-7 shrink-0 text-right font-display text-lg text-ink/75">
                      {l.number ?? ""}
                    </span>
                    {l.slug ? (
                      <Link
                        href={`/equipo/${l.slug}`}
                        className="underline-offset-4 hover:underline"
                      >
                        {l.name}
                      </Link>
                    ) : (
                      l.name
                    )}
                  </span>
                </th>
                {cols.map((c) => (
                  <td
                    key={c.key}
                    className={clsx(
                      "px-2 py-1.5 text-right font-display text-lg last:pr-2",
                      sort.key === c.key && "bg-ink/[0.06]",
                    )}
                  >
                    {cell(l[c.key], c)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-ink/80">
        <Tx
          es={`Promedios por juego${season ? ` de la temporada ${season} del BSN` : ""}, solo los juegos con los Leones. Incluye jugadores que ya no están en el equipo.`}
          en={`Per-game averages${season ? ` for the ${season} BSN season` : ""}, games with the Leones only. Includes players no longer on the team.`}
        />
      </p>
    </section>
  );
}
