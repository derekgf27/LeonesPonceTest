import type { Metadata } from "next";
import { PlayerArchCard } from "@/components/ciudad/cards";
import { CiudadShop } from "@/components/ciudad/CiudadShop";
import { PageMasthead } from "@/components/ciudad/PageMasthead";
import { CiudadHeading, ClawFill, DuoImage } from "@/components/ciudad/parts";
import { PageTabs } from "@/components/ciudad/PageTabs";
import { PlayerStatsTable } from "@/components/ciudad/PlayerStatsTable";
import { TeamStatsPanel } from "@/components/ciudad/TeamStatsPanel";
import {
  getPlayers,
  getPlayerStatLines,
  getProducts,
  getSeasonState,
  getStaff,
  getTeamStats,
} from "@/lib/data";
import { jerseyOrder } from "@/lib/jersey";
import { teamLeaders } from "@/lib/team-stats";
import { Tx } from "@/components/ciudad/T";

export const metadata: Metadata = {
  title: "Equipo",
  description:
    "Roster 2026 y cuerpo técnico de los Leones de Ponce en el Baloncesto Superior Nacional.",
  alternates: { canonical: "/equipo" },
};

export default async function EquipoPage() {
  const [players, staff, stats, lines, products, { offseason, season }] =
    await Promise.all([
      getPlayers(),
      getStaff(),
      getTeamStats(),
      getPlayerStatLines(),
      getProducts(),
      getSeasonState(),
    ]);
  // Offseason: this is last season's roster until the new one is announced.
  const past = offseason && season != null ? season : null;
  const sorted = [...players].sort(
    (a, b) => jerseyOrder(a.number) - jerseyOrder(b.number),
  );
  const imports = sorted.filter((p) => p.isImport).length;

  const rosterPanel = (
    <>
      <section
        aria-labelledby="roster-title"
        className="container-x py-14 lg:py-20"
      >
        <h2 id="roster-title" className="sr-only">
          <Tx es="Jugadores" en="Players" />
        </h2>
        {sorted.length ? (
          <ul className="grid grid-cols-2 gap-x-5 gap-y-12 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {sorted.map((p) => (
              <li key={p.slug}>
                <PlayerArchCard
                  player={p}
                  sizes="(min-width: 1280px) 230px, (min-width: 1024px) 22vw, (min-width: 640px) 30vw, 46vw"
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="border-y-[3px] border-ink py-14 text-center font-wordmark text-4xl uppercase">
            <Tx es="El roster se anuncia pronto" en="Roster coming soon" />
          </p>
        )}
      </section>

      {staff.length > 0 && (
        <section
          id="cuerpo-tecnico"
          aria-labelledby="staff-title"
          className="container-x scroll-mt-28 pb-20"
        >
          <CiudadHeading
            id="staff-title"
            kicker={<Tx es="En el banco" en="On the bench" />}
            title={<Tx es="Cuerpo técnico" en="Coaching staff" />}
          />
          <ul className="grid border-t border-ink/30 sm:grid-cols-2 lg:grid-cols-4">
            {staff.map((s) => (
              <li
                key={s.name}
                className="cd-reveal flex items-center gap-4 border-b border-ink/30 py-5 sm:pr-6"
              >
                <div className="relative h-20 w-16 shrink-0">
                  {s.photo ? (
                    <DuoImage
                      src={s.photo}
                      alt=""
                      sizes="64px"
                      quality={60}
                      className="cd-panel absolute inset-0"
                    />
                  ) : (
                    <div className="cd-panel absolute inset-0 grid place-items-center bg-crimson">
                      <ClawFill className="w-3/4 opacity-30" />
                    </div>
                  )}
                </div>
                <div>
                  <p className="font-wordmark text-2xl leading-none uppercase">
                    {s.name}
                  </p>
                  <p className="mt-2 font-heritage text-xs tracking-[0.22em] uppercase sm:text-[0.8125rem]">
                    {s.role}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );

  return (
    <>
      <PageMasthead
        title={<Tx es="La manada" en="The pride" />}
        intro={
          past != null ? (
            // Offseason: the Panel's roster is next season's (staff update it as players sign); averages are last season's.
            <Tx
              es={`Roster ${past + 1}: ${sorted.length} jugadores${imports ? `, ${imports} refuerzos` : ""}. Los promedios son de la temporada ${past}.`}
              en={`${past + 1} roster: ${sorted.length} players${imports ? `, ${imports} imports` : ""}. Averages are from the ${past} season.`}
            />
          ) : (
            <Tx
              es={`${sorted.length} jugadores${imports ? `, ${imports} refuerzos` : ""}. Un solo rugido.`}
              en={`${sorted.length} players${imports ? `, ${imports} imports` : ""}. One roar.`}
            />
          )
        }
      />

      {/* Two tabs, like BSN's team page: the players (and staff), and the numbers. */}
      {stats ? (
        <PageTabs
          label="Equipo"
          tabs={[
            {
              id: "plantilla",
              label: <Tx es="Plantilla" en="Roster" />,
              panel: rosterPanel,
            },
            {
              id: "estadisticas",
              label: <Tx es="Estadísticas" en="Stats" />,
              panel: (
                <>
                  <TeamStatsPanel
                    stats={stats}
                    leaders={teamLeaders(players)}
                  />
                  <PlayerStatsTable lines={lines} season={stats.season} />
                </>
              ),
            },
          ]}
        />
      ) : (
        rosterPanel
      )}

      <CiudadShop
        products={products}
        source="equipo"
        title={<Tx es="Viste la camiseta" en="Wear the jersey" />}
        id="equipo-shop-title"
      />
    </>
  );
}
