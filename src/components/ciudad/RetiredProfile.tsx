import Link from "next/link";
import { ArrowIcon } from "@/components/icons";
import { LegendCard } from "@/components/ciudad/LegendCard";
import { LegendSeasons } from "@/components/ciudad/LegendSeasons";
import { RetiredBanner } from "@/components/ciudad/RetiredBanner";
import { Tx } from "@/components/ciudad/T";
import type { LegendSeason } from "@/content/legend-seasons";
import type { Legend } from "@/lib/retired-shared";

/** A legend's page: the same card as the pop-up on /historia, the season-by-season table, then the other banners. */
export function RetiredProfile({ r, all, seasons }: { r: Legend; all: Legend[]; seasons: LegendSeason[] }) {
  const others = all.filter((o) => o.id !== r.id);

  return (
    <div className="pb-16 lg:pb-24">
      <div className="container-x pt-8 lg:pt-12">
        <Link
          href="/historia#retirados"
          className="group inline-flex min-h-11 items-center gap-2 border-2 border-ink px-4 text-sm font-bold tracking-[0.14em] uppercase transition hover:bg-ink hover:text-bone"
        >
          <ArrowIcon className="size-4 rotate-180 transition group-hover:-translate-x-1" />
          <Tx es="Números retirados" en="Retired numbers" />
        </Link>
      </div>

      <div className="container-x mt-8 lg:mt-10">
        <LegendCard legend={r} heading="h1" preload bordered />
      </div>

      <LegendSeasons seasons={seasons} />

      {others.length ? (
        <section aria-labelledby="otros-title" className="cd-dark mt-16 bg-ink py-12 text-bone lg:mt-24 lg:py-16">
          <div className="container-x">
            <h2 id="otros-title" className="mb-8 font-wordmark text-3xl uppercase">
              <Tx es="Otros números retirados" en="Other retired numbers" />
            </h2>
            <ul className="flex flex-wrap gap-x-4 gap-y-8 sm:gap-x-6">
              {others.map((o) => (
                <li key={o.id} className="w-[calc(33.333%-0.7rem)] max-w-36 sm:w-36">
                  <Link href={`/historia/retirados/${o.number}`} className="group block focus-visible:outline-offset-4">
                    <RetiredBanner number={o.number} name={o.name} years={o.years} className="transition duration-300 group-hover:-translate-y-1" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </div>
  );
}
