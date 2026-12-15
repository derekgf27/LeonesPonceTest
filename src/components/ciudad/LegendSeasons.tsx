import clsx from "clsx";
import { Tx } from "@/components/ciudad/T";
import { LEGEND_SEASONS_SOURCE, type LegendSeason } from "@/content/legend-seasons";

const isPonce = (s: LegendSeason) => s.team === "Leones de Ponce";
const avg = (n: number, g: number) => (g ? (n / g).toFixed(1) : "—");
const pct = (m: number | null, a: number | null) => (m == null || a == null || a === 0 ? "—" : `${((m / a) * 100).toFixed(1)}`);
const fmt = (n: number) => n.toLocaleString("en-US");

type Totals = { g: number; pts: number; reb: number; ast: number; fg2m: number; fg2a: number; fg3m: number | null; fg3a: number | null; ftm: number | null; fta: number | null };

/** Sums; a shooting split only counts seasons that have it (null when none do). */
function total(list: LegendSeason[]): Totals {
  const sum = (k: keyof LegendSeason) => list.reduce((n, s) => n + ((s[k] as number | null) ?? 0), 0);
  const some = (k: keyof LegendSeason) => list.some((s) => s[k] != null);
  return {
    g: sum("g"),
    pts: sum("pts"),
    reb: sum("reb"),
    ast: sum("ast"),
    fg2m: sum("fg2m"),
    fg2a: sum("fg2a"),
    fg3m: some("fg3m") ? sum("fg3m") : null,
    fg3a: some("fg3a") ? sum("fg3a") : null,
    ftm: some("ftm") ? sum("ftm") : null,
    fta: some("fta") ? sum("fta") : null,
  };
}

const HEAD = [
  { es: "JJ", en: "GP", title: ["Juegos jugados", "Games played"] },
  { es: "PTS", en: "PTS", title: ["Puntos", "Points"] },
  { es: "PPJ", en: "PPG", title: ["Puntos por juego", "Points per game"] },
  { es: "REB", en: "REB", title: ["Rebotes", "Rebounds"] },
  { es: "RPJ", en: "RPG", title: ["Rebotes por juego", "Rebounds per game"] },
  { es: "AST", en: "AST", title: ["Asistencias", "Assists"] },
  { es: "APJ", en: "APG", title: ["Asistencias por juego", "Assists per game"] },
  { es: "2P%", en: "2P%", title: ["Tiros de 2", "2-point shooting"] },
  { es: "3P%", en: "3P%", title: ["Tiros de 3", "3-point shooting"] },
  { es: "TL%", en: "FT%", title: ["Tiros libres", "Free throws"] },
] as const;

function Cells({ s, mark }: { s: Totals; mark?: string }) {
  return (
    <>
      <td>{s.g}</td>
      <td>{fmt(s.pts)}</td>
      <td>{avg(s.pts, s.g)}</td>
      <td>{fmt(s.reb)}</td>
      <td>{avg(s.reb, s.g)}</td>
      <td>{fmt(s.ast)}</td>
      <td>{avg(s.ast, s.g)}</td>
      <td>{pct(s.fg2m, s.fg2a)}</td>
      <td>{pct(s.fg3m, s.fg3a)}</td>
      <td>
        {pct(s.ftm, s.fta)}
        {mark}
      </td>
    </>
  );
}

/** A legend's season-by-season table (every BSN team; the Leones seasons stand out), with totals. */
export function LegendSeasons({ seasons }: { seasons: LegendSeason[] }) {
  if (!seasons.length) return null;
  const ponce = seasons.filter(isPonce);
  const elsewhere = seasons.length > ponce.length;
  const missingFt = seasons.filter((s) => s.ftm == null).map((s) => s.year);
  const ponceMark = ponce.some((s) => missingFt.includes(s.year)) ? "*" : undefined;
  const careerMark = missingFt.length ? "*" : undefined;
  const sticky = "sticky left-0 z-[1] bg-bone";

  return (
    <section aria-labelledby="temporadas-title" className="container-x mt-14 lg:mt-20">
      <h2 id="temporadas-title" className="font-wordmark text-3xl uppercase">
        <Tx es="Temporada por temporada" en="Season by season" />
      </h2>
      <p className="mt-1 text-sm text-ink/75">
        <Tx es={LEGEND_SEASONS_SOURCE.es} en={LEGEND_SEASONS_SOURCE.en} />
        {elsewhere ? <Tx es=". En rojo, sus temporadas con los Leones." en=". Leones seasons in red." /> : "."}
      </p>

      <div className="-mx-5 mt-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
        <table className="w-full min-w-[46rem] border-t-[3px] border-ink text-right text-sm tabular-nums [&_td]:px-2.5 [&_td]:py-2 [&_th]:px-2.5 [&_th]:py-2">
          <thead>
            <tr className="border-b-2 border-ink text-xs font-bold tracking-[0.08em] uppercase">
              <th scope="col" className={clsx(sticky, "text-left")}>
                <Tx es="Año" en="Year" />
              </th>
              <th scope="col" className="text-left">
                <Tx es="Equipo" en="Team" />
              </th>
              {HEAD.map((h) => (
                <th key={h.es} scope="col">
                  <abbr title={h.title[0]} className="no-underline">
                    <Tx es={h.es} en={h.en} />
                  </abbr>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {seasons.map((s) => {
              const ours = isPonce(s);
              return (
                <tr key={`${s.year}-${s.team}`} className={clsx("border-b border-ink/15", ours ? "font-semibold" : "text-ink/60")}>
                  <th scope="row" className={clsx(sticky, "text-left font-display text-base", ours && "text-crimson")}>
                    {s.year}
                  </th>
                  <td className="text-left whitespace-nowrap">{s.team}</td>
                  <Cells s={s} mark={missingFt.includes(s.year) ? "*" : undefined} />
                </tr>
              );
            })}
          </tbody>
          <tfoot className="font-bold">
            <tr className="border-t-2 border-ink bg-crimson/10">
              <th scope="row" colSpan={2} className={clsx(sticky, "bg-[color-mix(in_srgb,var(--color-crimson)_10%,var(--color-bone))] text-left whitespace-nowrap uppercase")}>
                <Tx es={`Con los Leones · ${ponce.length} temp.`} en={`With the Leones · ${ponce.length} seasons`} />
              </th>
              <Cells s={total(ponce)} mark={ponceMark} />
            </tr>
            {elsewhere ? (
              <tr className="border-t border-ink/30">
                <th scope="row" colSpan={2} className={clsx(sticky, "text-left whitespace-nowrap uppercase")}>
                  <Tx es={`Carrera en el BSN · ${seasons.length} temp.`} en={`BSN career · ${seasons.length} seasons`} />
                </th>
                <Cells s={total(seasons)} mark={careerMark} />
              </tr>
            ) : null}
          </tfoot>
        </table>
      </div>
      {missingFt.length ? (
        <p className="mt-3 text-xs text-ink/70">
          <Tx
            es={`* Faltan los tiros libres de ${missingFt.join(", ")} en el archivo; los totales de TL% no los incluyen.`}
            en={`* Free throws for ${missingFt.join(", ")} are missing from the archive; FT% totals leave them out.`}
          />
        </p>
      ) : null}
    </section>
  );
}
