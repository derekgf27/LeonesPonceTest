import clsx from "clsx";
import Link from "next/link";
import type { ReactNode } from "react";
import { Tx } from "@/components/ciudad/T";
import type { BoxLine, BsnGameTeam } from "@/lib/bsn-parse";

const HEAD = "text-xs font-bold tracking-[0.12em] uppercase";

/** Column label for period i: 1–4, then TE/OT (numbered when there's more than one). */
export function PeriodLabel({ overtime, i }: { overtime: boolean[]; i: number }) {
  if (!overtime[i]) return <>{overtime.slice(0, i + 1).filter((o) => !o).length}</>;
  const k = overtime.slice(0, i + 1).filter(Boolean).length;
  const n = overtime.filter(Boolean).length > 1 ? k : "";
  return <Tx es={`TE${n}`} en={`OT${n}`} />;
}

/** Score by period: one row per team, total last. */
export function PeriodTable({
  overtime,
  rows,
  caption,
  size = "sm",
}: {
  overtime: boolean[];
  rows: { name: ReactNode; values: number[]; total: number; ours?: boolean }[];
  caption: ReactNode;
  size?: "sm" | "lg";
}) {
  return (
    <table className={clsx("w-full border-collapse tabular-nums", size === "lg" ? "text-lg" : "text-sm")}>
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr className={clsx(HEAD, "border-b border-ink/30")}>
          <th scope="col" className="py-1.5 pr-2 text-left">
            <span className="sr-only">
              <Tx es="Equipo" en="Team" />
            </span>
          </th>
          {overtime.map((_, i) => (
            <th key={i} scope="col" className="w-9 py-1.5 text-center">
              <PeriodLabel overtime={overtime} i={i} />
            </th>
          ))}
          <th scope="col" className="w-11 py-1.5 text-right">
            <abbr title="Total" className="no-underline">T</abbr>
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row, r) => (
          <tr key={r} className={clsx(r < rows.length - 1 && "border-b border-ink/15")}>
            <th scope="row" className={clsx("py-1.5 pr-2 text-left font-semibold", row.ours && "text-crimson")}>
              {row.name}
            </th>
            {row.values.map((v, i) => (
              <td key={i} className="py-1.5 text-center">
                {v}
              </td>
            ))}
            <td className="py-1.5 text-right font-display text-xl leading-none">{row.total}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const pct = (m: number, a: number) => (a ? `${Math.round((m / a) * 1000) / 10}%` : "—");
const shots = (m: number, a: number) => `${m}-${a}`;

/** Side-by-side team totals (shooting, rebounds, points by type). */
export function TeamComparison({ us, them }: { us: BsnGameTeam; them: BsnGameTeam }) {
  const t = (team: BsnGameTeam) => team.totals;
  const rows: { label: ReactNode; get: (x: BsnGameTeam["totals"]) => ReactNode }[] = [
    { label: <Tx es="Tiros de campo" en="Field goals" />, get: (x) => `${shots(x.fgm, x.fga)} (${pct(x.fgm, x.fga)})` },
    { label: <Tx es="Triples" en="Three-pointers" />, get: (x) => `${shots(x.tpm, x.tpa)} (${pct(x.tpm, x.tpa)})` },
    { label: <Tx es="Tiros libres" en="Free throws" />, get: (x) => `${shots(x.ftm, x.fta)} (${pct(x.ftm, x.fta)})` },
    { label: <Tx es="Rebotes (ofe.-def.)" en="Rebounds (off.-def.)" />, get: (x) => `${x.reb} (${x.oreb}-${x.dreb})` },
    { label: <Tx es="Asistencias" en="Assists" />, get: (x) => x.ast },
    { label: <Tx es="Robos" en="Steals" />, get: (x) => x.stl },
    { label: <Tx es="Tapones" en="Blocks" />, get: (x) => x.blk },
    { label: <Tx es="Pérdidas" en="Turnovers" />, get: (x) => x.tov },
    { label: <Tx es="Faltas" en="Fouls" />, get: (x) => x.pf },
    { label: <Tx es="Puntos en la pintura" en="Points in the paint" />, get: (x) => x.paint ?? "—" },
    { label: <Tx es="Puntos de contraataque" en="Fast-break points" />, get: (x) => x.fastBreak ?? "—" },
    { label: <Tx es="Puntos de segunda oportunidad" en="Second-chance points" />, get: (x) => x.secondChance ?? "—" },
    { label: <Tx es="Puntos tras pérdidas" en="Points off turnovers" />, get: (x) => x.offTurnovers ?? "—" },
    { label: <Tx es="Puntos de la banca" en="Bench points" />, get: (x) => x.bench ?? "—" },
    { label: <Tx es="Ventaja máxima" en="Biggest lead" />, get: (x) => x.biggestLead ?? "—" },
  ];
  return (
    <table className="w-full border-collapse tabular-nums">
      <caption className="sr-only">
        <Tx es="Comparación por equipo" en="Team comparison" />
      </caption>
      <thead>
        <tr className={clsx(HEAD, "border-y-[3px] border-ink")}>
          <th scope="col" className="w-[30%] py-2.5 text-left text-crimson">{us.nickname}</th>
          <th scope="col" className="py-2.5 text-center">
            <span className="sr-only">
              <Tx es="Estadística" en="Stat" />
            </span>
          </th>
          <th scope="col" className="w-[30%] py-2.5 text-right">{them.nickname}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i} className="border-b border-ink/20">
            <td className="py-2.5 text-left font-semibold whitespace-nowrap max-sm:text-[0.9375rem]">{row.get(t(us))}</td>
            <th scope="row" className="px-2 py-2.5 text-center text-sm font-normal text-ink/80">
              {row.label}
            </th>
            <td className="py-2.5 text-right font-semibold whitespace-nowrap max-sm:text-[0.9375rem]">{row.get(t(them))}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const COLS: { key: string; es: string; en: string; title: { es: string; en: string }; get: (l: BoxLine) => ReactNode }[] = [
  { key: "min", es: "MIN", en: "MIN", title: { es: "Minutos", en: "Minutes" }, get: (l) => (l.min == null ? "—" : Math.round(l.min)) },
  { key: "pts", es: "PTS", en: "PTS", title: { es: "Puntos", en: "Points" }, get: (l) => l.pts },
  { key: "reb", es: "REB", en: "REB", title: { es: "Rebotes", en: "Rebounds" }, get: (l) => l.reb },
  { key: "ast", es: "AST", en: "AST", title: { es: "Asistencias", en: "Assists" }, get: (l) => l.ast },
  { key: "stl", es: "ROB", en: "STL", title: { es: "Robos", en: "Steals" }, get: (l) => l.stl },
  { key: "blk", es: "TAP", en: "BLK", title: { es: "Tapones", en: "Blocks" }, get: (l) => l.blk },
  { key: "tov", es: "PÉR", en: "TO", title: { es: "Pérdidas", en: "Turnovers" }, get: (l) => l.tov },
  { key: "pf", es: "FAL", en: "PF", title: { es: "Faltas", en: "Fouls" }, get: (l) => l.pf },
  { key: "fg", es: "TC", en: "FG", title: { es: "Tiros de campo", en: "Field goals" }, get: (l) => shots(l.fgm, l.fga) },
  { key: "tp", es: "3P", en: "3P", title: { es: "Triples", en: "Three-pointers" }, get: (l) => shots(l.tpm, l.tpa) },
  { key: "ft", es: "TL", en: "FT", title: { es: "Tiros libres", en: "Free throws" }, get: (l) => shots(l.ftm, l.fta) },
  {
    key: "pm",
    es: "+/-",
    en: "+/-",
    title: { es: "Más/menos", en: "Plus/minus" },
    get: (l) => (l.plusMinus == null ? "—" : l.plusMinus > 0 ? `+${l.plusMinus}` : l.plusMinus),
  },
];

/** One team's full box score: every player's line and the team totals. Scrolls sideways on phones. */
export function TeamBoxTable({ team, ours, slugs = {} }: { team: BsnGameTeam; ours?: boolean; slugs?: Record<string, string> }) {
  const players = [...team.players.filter((p) => p.played), ...team.players.filter((p) => !p.played)];
  return (
    <div
      role="region"
      aria-labelledby={`box-${team.code}`}
      tabIndex={0}
      className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      <table className="w-full min-w-[40rem] border-collapse sm:min-w-[46rem] text-left tabular-nums">
        <caption id={`box-${team.code}`} className="mb-3 text-left font-wordmark text-3xl uppercase">
          {/* Phones: as wide as the screen and fixed while the table scrolls, so a long name wraps instead of being cut off. */}
          <span className={clsx("max-sm:sticky max-sm:left-0 max-sm:block max-sm:w-[calc(100vw-2.5rem)] max-sm:leading-tight", ours && "text-crimson")}>{team.name}</span>
        </caption>
        <thead>
          <tr className={clsx(HEAD, "border-y-[3px] border-ink")}>
            <th scope="col" className="w-8 py-2.5 pr-2 sm:w-10">#</th>
            <th scope="col" className="sticky left-0 bg-bone py-2.5 pr-3">
              <Tx es="Jugador" en="Player" />
            </th>
            {COLS.map((c) => (
              <th key={c.key} scope="col" className="px-1.5 py-2.5 text-right whitespace-nowrap">
                <abbr title={c.title.es} className="no-underline">
                  <Tx es={c.es} en={c.en} />
                </abbr>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {players.map((p, i) => (
            <tr key={p.id ?? `${p.name}-${i}`} className={clsx("border-b border-ink/20", !p.played && "text-ink/70")}>
              <td className="py-2 pr-2 font-display text-lg">{p.number ?? ""}</td>
              <th scope="row" className="sticky left-0 bg-bone py-2 pr-2 leading-tight font-semibold max-sm:w-32 max-sm:min-w-32 max-sm:text-[0.9375rem] sm:pr-3 sm:whitespace-nowrap">
                {slugs[p.name] ? (
                  <Link href={`/equipo/${slugs[p.name]}`} className="-my-2 inline-block py-2 underline-offset-4 hover:underline">
                    {p.name}
                  </Link>
                ) : (
                  p.name
                )}
                {p.position ? <span className="ml-1.5 text-xs font-normal text-ink/70 max-sm:hidden">{p.position}</span> : null}
              </th>
              {p.played ? (
                COLS.map((c) => (
                  <td key={c.key} className={clsx("px-1.5 py-2 text-right whitespace-nowrap", c.key === "pts" && "font-bold")}>
                    {c.get(p.line)}
                  </td>
                ))
              ) : (
                <td colSpan={COLS.length} className="px-1.5 py-2 text-right text-sm">
                  <Tx es="No jugó" en="Did not play" />
                </td>
              )}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-y-[3px] border-ink font-bold">
            <td className="py-2.5 pr-2" />
            <th scope="row" className="sticky left-0 bg-bone py-2.5 pr-3 text-xs tracking-[0.12em] uppercase">
              <Tx es="Totales" en="Totals" />
            </th>
            {COLS.map((c) => (
              <td key={c.key} className="px-1.5 py-2.5 text-right whitespace-nowrap">
                {c.key === "min" || c.key === "pm" ? "" : c.get(team.totals)}
              </td>
            ))}
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
