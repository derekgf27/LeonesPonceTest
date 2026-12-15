import { LegacyStats } from "@/components/ciudad/CiudadHistory";
import { CiudadHeading } from "@/components/ciudad/parts";
import { Tx } from "@/components/ciudad/T";
import { FRANCHISE_SOURCE, franchiseLeaders, franchiseNumbers, runnerUpFinals } from "@/content/franchise-records";

const fmt = (n: number) => n.toLocaleString("en-US");

function Source() {
  return (
    <p className="mt-8 text-sm text-ink/70">
      <Tx es={FRANCHISE_SOURCE.es} en={FRANCHISE_SOURCE.en} />
    </p>
  );
}

/** The finals the Leones reached and lost, so the page tells all of them, not only the titles. */
export function RunnerUpFinals({ titles }: { titles: number }) {
  const total = titles + runnerUpFinals.length;
  return (
    <section id="finales" aria-labelledby="finales-title" className="container-x scroll-mt-24 pb-14 sm:pb-20 lg:scroll-mt-32 lg:pb-28">
      <CiudadHeading
        id="finales-title"
        kicker={<Tx es="Finales" en="Finals" />}
        title={<Tx es={`${total} finales, ${runnerUpFinals.length} subcampeonatos`} en={`${total} finals, ${runnerUpFinals.length} runner-up finishes`} />}
      />
      <p className="-mt-4 mb-10 max-w-xl text-lg text-ink/80">
        <Tx
          es={`Además de sus ${titles} campeonatos, los Leones llegaron a la serie final otras ${runnerUpFinals.length} veces.`}
          en={`Besides their ${titles} championships, the Leones reached the Finals ${runnerUpFinals.length} more times.`}
        />
      </p>
      <ol className="grid border-t-[3px] border-ink sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-10">
        {runnerUpFinals.map((f) => (
          <li key={f.year} className="flex items-baseline gap-4 border-b border-ink/25 py-4">
            <span className="font-display text-4xl leading-none tabular-nums">{f.year}</span>
            <span className="text-sm text-ink/70">vs.</span>
            <span className="font-semibold">{f.opponent}</span>
          </li>
        ))}
      </ol>
      <Source />
    </section>
  );
}

/** Career leaders (points, rebounds, assists) and the franchise in numbers. */
export function FranchiseLeaders() {
  return (
    <section id="records" aria-labelledby="lideres-title" className="container-x scroll-mt-24 pb-14 sm:pb-20 lg:scroll-mt-32 lg:pb-28">
      <CiudadHeading
        id="lideres-title"
        kicker={<Tx es="Récords" en="Records" />}
        title={<Tx es="Líderes de la franquicia" en="Franchise leaders" />}
      />
      <LegacyStats stats={franchiseNumbers} className="mb-14" />
      <div className="grid gap-10 lg:grid-cols-3">
        {franchiseLeaders.map((cat) => (
          <div key={cat.key}>
            <h3 className="border-b-[3px] border-ink pb-2 font-wordmark text-2xl uppercase">
              <Tx es={cat.es} en={cat.en} />
            </h3>
            <ol>
              {cat.rows.map((row, i) => (
                <li key={row.name} className="flex items-center gap-4 border-b border-ink/25 py-3">
                  <span className={`w-5 font-display text-2xl leading-none ${i === 0 ? "text-crimson" : "text-ink/60"}`}>{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold leading-tight">{row.name}</span>
                    <span className="block text-sm text-ink/70">
                      {row.years} · <Tx es={`${row.seasons} temporadas`} en={`${row.seasons} seasons`} />
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="font-display text-3xl leading-none tabular-nums">{fmt(row.value)}</span>
                    <span className="ml-1 text-xs text-ink/70">{cat.unit}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
      <p className="mt-8 text-sm text-ink/70">
        <Tx
          es="Totales de serie regular con los Leones. Las estadísticas por jugador empiezan en 1956."
          en="Regular-season totals with the Leones. Per-player stats start in 1956."
        />{" "}
        <Tx es={FRANCHISE_SOURCE.es} en={FRANCHISE_SOURCE.en} />
      </p>
    </section>
  );
}
