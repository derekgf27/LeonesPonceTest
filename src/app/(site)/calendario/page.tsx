import type { Metadata } from "next";
import { RuledStandings } from "@/components/ciudad/cards";
import { CiudadShop } from "@/components/ciudad/CiudadShop";
import { PageMasthead } from "@/components/ciudad/PageMasthead";
import { CiudadHeading } from "@/components/ciudad/parts";
import { ScheduleViews } from "@/components/schedule/ScheduleViews";
import { getGames, getLeonesRecord, getNow, getProducts, getRecentResults, getStandings, record } from "@/lib/data";
import { seasonState } from "@/lib/offseason";
import { Tx } from "@/components/ciudad/T";

export const metadata: Metadata = {
  title: "Calendario",
  description: "Calendario, resultados y tabla de posiciones de los Leones de Ponce en el BSN.",
  alternates: { canonical: "/calendario" },
};

export default async function CalendarioPage() {
  const [games, standings, products, now, results, bsnRecord] = await Promise.all([
    getGames(),
    getStandings(),
    getProducts(),
    getNow(),
    getRecentResults(),
    getLeonesRecord(),
  ]);
  // Offseason: everything below is last season's, and every label says so.
  const { offseason, season } = seasonState(games, results, now);
  const past = offseason && season != null ? season : null;
  const yr = past != null ? ` ${past}` : "";

  const leonesRow = standings.flatMap((t) => t.rows).find((r) => r.team.slug === "leones");
  // BSN's numbers when available: the Panel's schedule may be missing games.
  const rec = bsnRecord ?? (leonesRow ? { w: leonesRow.w, l: leonesRow.l } : record(games));
  const homeRec = bsnRecord?.home ?? record(games.filter((g) => g.home));
  const played = bsnRecord ? bsnRecord.w + bsnRecord.l : games.length;
  const tables = standings.filter((t) => t.rows.length > 0);

  const figures = [
    rec.w + rec.l > 0 ? { es: `Récord${yr}`, en: `Record${yr}`, value: `${rec.w}–${rec.l}` } : null,
    homeRec.w + homeRec.l > 0 ? { es: `En casa${yr}`, en: `Home${yr}`, value: `${homeRec.w}–${homeRec.l}` } : null,
    played ? { es: `Juegos${yr}`, en: `Games${yr}`, value: String(played) } : null,
  ].filter((f): f is { es: string; en: string; value: string } => Boolean(f));

  return (
    <>
      <PageMasthead
        title={<Tx es="Calendario" en="Schedule" />}
        intro={
          past != null ? (
            <Tx
              es={`La temporada ${past} terminó. Aquí quedan sus juegos, resultados y posiciones finales; el calendario de la próxima temporada se publica aquí en cuanto el BSN lo anuncie.`}
              en={`The ${past} season is over. Its games, results and final standings stay here; next season's schedule is posted here as soon as the BSN announces it.`}
            />
          ) : (
            <Tx es="Cada juego, cada resultado, cada noche en el Auditorio Juan Pachín Vicéns." en="Every game, every result, every night at the Auditorio Juan Pachín Vicéns." />
          )
        }
      >
        {figures.length ? (
          // Fixed columns on phones: when the display font loads the numbers widen, and a wrapping row would jump.
          <dl className="grid grid-cols-[repeat(3,auto)] justify-start gap-x-6 gap-y-4 sm:flex sm:flex-wrap sm:gap-x-10">
            {figures.map((f) => (
              <div key={f.es}>
                <dt className="font-heritage text-xs tracking-[0.24em] uppercase sm:text-[0.8125rem]">
                  <Tx es={f.es} en={f.en} />
                </dt>
                <dd className="font-display text-[clamp(2.25rem,10vw,3.75rem)] leading-[0.85] whitespace-nowrap tabular-nums">{f.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </PageMasthead>

      <div className="container-x py-14 lg:py-20">
        <ScheduleViews games={games} now={now} pastSeason={past} />
      </div>

      {tables.length > 0 && (
        <section aria-labelledby="standings-title" className="border-y-[3px] border-ink bg-[var(--cd-paper-deep)] py-16 lg:py-20">
          <div className="container-x">
            <CiudadHeading
              id="standings-title"
              kicker="BSN"
              title={past != null ? <Tx es={`Posiciones finales ${past}`} en={`${past} final standings`} /> : <Tx es="Posiciones" en="Standings" />}
            />
            <div className="grid gap-12 md:grid-cols-2">
              {tables.map((t) => (
                <RuledStandings key={t.name} table={t} caption />
              ))}
            </div>
          </div>
        </section>
      )}

      <CiudadShop products={products} source="calendario" title={<Tx es="Llega con la melena" en="Wear the mane to the game" />} id="calendario-shop-title" />
    </>
  );
}
