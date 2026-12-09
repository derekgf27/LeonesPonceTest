import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { BagIcon, TicketIcon } from "@/components/icons";
import { HeroGameCard } from "@/components/ciudad/HeroGameCard";
import { T, TCount } from "@/components/ciudad/T";
import type { Game, LastGame } from "@/lib/types";

/** Tickets and Shop buttons under the team name. Hidden for now; set to true to bring them back. */
const SHOW_ACTIONS = false;

/** Full-width typographic poster: team name, titles kicker, CTAs, the game box (or the store in the offseason), city skyline. */
export function CiudadHero({
  titles,
  storeHref,
  next,
  results,
  now,
}: {
  /** Number of championships, from the data layer. */
  titles: number;
  /** null while the store is closed. */
  storeHref: string | null;
  next: Game | null;
  /** Recent results, newest first (BSN box scores, or the Panel's final scores). */
  results: LastGame[];
  now: number;
}) {
  return (
    <section
      aria-labelledby="cd-hero-title"
      className="relative flex min-h-[calc(100svh-4rem-3px-var(--announce-h)-var(--ribbon-h)-env(safe-area-inset-bottom))] flex-col overflow-x-clip lg:min-h-[calc(100svh-6rem-3px-var(--announce-h)-var(--ribbon-h)-env(safe-area-inset-bottom))]"
    >
      <div className="container-x relative z-10 flex flex-1 flex-col gap-y-8 py-8 lg:grid lg:content-center lg:gap-y-12 lg:grid-cols-12 lg:gap-x-12 lg:py-8">
        {/* Phones: the name fills the free space (centred in it) and the store sits low, just above the skyline. */}
        <div className="flex flex-1 flex-col justify-center lg:col-span-8 lg:flex-none">
          <p className="mb-6 max-w-xl font-heritage text-[clamp(0.8125rem,3.9vw,1.0625rem)] leading-relaxed font-bold tracking-[0.18em] uppercase sm:text-base sm:tracking-[0.24em] lg:text-sm lg:font-normal lg:tracking-[0.26em]">
            <TCount k="heroTitles" n={titles} stack />
          </p>

          <h1
            id="cd-hero-title"
            className="font-wordmark text-[clamp(4rem,21vw,9rem)] leading-[0.8] lg:text-[clamp(4rem,15vw,9rem)] tracking-[-0.04em] uppercase"
          >
            <span className="cd-rise">
              <span className="text-crimson">Leones</span>
            </span>
            <span className="cd-rise">
              <span
                className="flex items-baseline gap-[0.1em]"
                style={{ "--d": "0.1s" } as CSSProperties}
              >
                <span className="font-heritage text-[0.26em] tracking-[0.06em] lowercase">
                  de
                </span>
                <span>Ponce</span>
              </span>
            </span>
          </h1>

          {SHOW_ACTIONS ? (
            <div className="mt-10">
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/boletos"
                  className="inline-flex min-h-12 items-center gap-2 bg-ink px-7 py-3.5 text-sm font-bold tracking-[0.14em] text-bone uppercase shadow-[5px_5px_0_var(--color-crimson)] transition hover:-translate-y-0.5 hover:shadow-[7px_7px_0_var(--color-crimson)]"
                >
                  <TicketIcon className="size-4" />
                  <T k="tickets" />
                </Link>
                {storeHref ? (
                  <Link
                    href={storeHref}
                    className="inline-flex min-h-12 items-center gap-2 bg-crimson px-7 py-3.5 text-sm font-bold tracking-[0.14em] text-white uppercase shadow-[5px_5px_0_var(--color-ink)] transition hover:-translate-y-0.5 hover:shadow-[7px_7px_0_var(--color-ink)]"
                  >
                    <BagIcon className="size-4" />
                    <T k="shop" />
                  </Link>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>

        {/* Games in season, the team store in the offseason. */}
        <div className="lg:col-span-4 lg:self-center">
          <HeroGameCard
            next={next}
            results={results}
            now={now}
            storeHref={storeHref}
          />
        </div>
      </div>

      {/* The city under the name: edge-to-edge skyline. On wide screens its tallest landmarks (the cross,
          the lighthouse) rise into the empty band under the name and beside the game panel. */}
      <div
        aria-hidden
        className="pointer-events-none w-full select-none lg:-mt-[3vw] xl:-mt-[5vw]"
      >
        <Image
          src="/media/skyline-ponce-2026.png"
          alt=""
          width={2149}
          height={528}
          preload
          sizes="100vw"
          quality={90}
          className="block h-auto w-full"
        />
      </div>
    </section>
  );
}
