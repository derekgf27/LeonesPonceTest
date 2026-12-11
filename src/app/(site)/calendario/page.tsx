import type { Metadata } from "next";
import type { ReactNode } from "react";
import { RuledStandings } from "@/components/ciudad/cards";
import { CiudadShop } from "@/components/ciudad/CiudadShop";
import { PageMasthead } from "@/components/ciudad/PageMasthead";
import { CiudadHeading } from "@/components/ciudad/parts";
import { ScheduleViews } from "@/components/schedule/ScheduleViews";
import { FacebookIcon, InstagramIcon, XIcon, YoutubeIcon } from "@/components/icons";
import { getGames, getLeonesRecord, getNow, getProducts, getRecentResults, getSettings, getStandings, record } from "@/lib/data";
import { seasonState } from "@/lib/offseason";
import { Tx } from "@/components/ciudad/T";

export const metadata: Metadata = {
  title: "Calendario",
  description: "Calendario, resultados y tabla de posiciones de los Leones de Ponce en el BSN.",
  alternates: { canonical: "/calendario" },
};

export default async function CalendarioPage() {
  const [games, standings, products, now, results, bsnRecord, settings] = await Promise.all([
    getGames(),
    getStandings(),
    getProducts(),
    getNow(),
    getRecentResults(),
    getLeonesRecord(),
    getSettings(),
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

  // The group place as BSN shows it ("4to") → 4.º / 4th.
  const place = Number(bsnRecord?.group?.place.match(/\d+/)?.[0] ?? NaN);
  const placeEn = (n: number) => `${n}${n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th"}`;
  const group = bsnRecord?.group && Number.isFinite(place) ? { name: bsnRecord.group.name, place } : null;

  type Figure = { es: string; en: string; value: ReactNode };
  // Offseason: the season's final line (record, group place, home record) instead of running totals.
  const figures = (
    (past != null
      ? [
          rec.w + rec.l > 0 ? { es: `Récord final${yr}`, en: `Final record${yr}`, value: `${rec.w}–${rec.l}` } : null,
          group
            ? {
                es: group.name,
                en: group.name.replace("Grupo", "Group"),
                value: <Tx es={`${group.place}.º`} en={placeEn(group.place)} />,
              }
            : null,
          homeRec.w + homeRec.l > 0 ? { es: `En casa${yr}`, en: `Home${yr}`, value: `${homeRec.w}–${homeRec.l}` } : null,
        ]
      : [
          rec.w + rec.l > 0 ? { es: `Récord${yr}`, en: `Record${yr}`, value: `${rec.w}–${rec.l}` } : null,
          homeRec.w + homeRec.l > 0 ? { es: `En casa${yr}`, en: `Home${yr}`, value: `${homeRec.w}–${homeRec.l}` } : null,
          played ? { es: `Juegos${yr}`, en: `Games${yr}`, value: String(played) } : null,
        ]) as (Figure | null)[]
  ).filter((f): f is Figure => Boolean(f));

  const social = [
    { href: settings.social.instagram, label: "Instagram", Icon: InstagramIcon },
    { href: settings.social.facebook, label: "Facebook", Icon: FacebookIcon },
    { href: settings.social.x, label: "X", Icon: XIcon },
    { href: settings.social.youtube, label: "YouTube", Icon: YoutubeIcon },
  ].filter((s) => s.href);

  return (
    <>
      <PageMasthead
        title={<Tx es="Calendario" en="Schedule" />}
        intro={
          past != null ? (
            <Tx
              es={`Así terminó la temporada ${past}: cada resultado con su box score, la postemporada y las posiciones finales.`}
              en={`How the ${past} season ended: every result with its box score, the playoffs and the final standings.`}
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
              <div key={f.es} className="flex flex-col justify-between gap-1.5">
                <dt className="font-heritage text-xs tracking-[0.24em] uppercase sm:text-[0.8125rem]">
                  <Tx es={f.es} en={f.en} />
                </dt>
                <dd className="font-display text-[clamp(2.25rem,10vw,3.75rem)] leading-[0.85] whitespace-nowrap tabular-nums">{f.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </PageMasthead>

      {past != null ? (
        // Offseason: what's next comes first; last season's results follow as the recap.
        <section aria-labelledby="next-season-title" className="cd-dark bg-ink text-bone">
          <div className="container-x flex flex-col gap-6 py-10 lg:flex-row lg:items-center lg:justify-between lg:py-12">
            <div className="max-w-2xl">
              <p className="font-heritage text-xs tracking-[0.28em] text-gold uppercase sm:text-[0.8125rem]">
                <Tx es={`Temporada ${past + 1}`} en={`${past + 1} season`} />
              </p>
              <h2 id="next-season-title" className="mt-2 font-wordmark text-[clamp(2rem,5vw,3.25rem)] leading-[0.95] text-ember uppercase">
                <Tx es="El calendario viene pronto" en="The schedule is coming soon" />
              </h2>
            </div>
            {social.length ? (
              <ul className="flex shrink-0 gap-2">
                {social.map(({ href, label, Icon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener"
                      aria-label={label}
                      className="grid size-12 place-items-center border border-bone/30 transition hover:border-crimson hover:bg-crimson"
                    >
                      <Icon className="size-5" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </section>
      ) : null}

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
            {/* From 2027 the BSN has a single table of 12 teams; 2026 and earlier had two groups. */}
            <div className={tables.length > 1 ? "grid gap-12 md:grid-cols-2" : "max-w-4xl"}>
              {tables.map((t) => (
                <RuledStandings key={t.name} table={t} caption={tables.length > 1} />
              ))}
            </div>
          </div>
        </section>
      )}

      <CiudadShop products={products} source="calendario" title={<Tx es="Llega con la melena" en="Wear the mane to the game" />} id="calendario-shop-title" />
    </>
  );
}
