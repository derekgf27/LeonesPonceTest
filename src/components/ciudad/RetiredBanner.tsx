import clsx from "clsx";
import type { ReactNode } from "react";
import { Tx } from "@/components/ciudad/T";
import { yearRanges } from "@/lib/retired-shared";

/**
 * Rafter banners in the club's own design (the "Bobby Joe 3x3 padre e hijo" graphic): brushed silver,
 * dark red border with a thin red rule inside, the Ponce Leones logo, then the big number or year in black
 * outlined in red. Sizes are in container units, so a banner looks the same at any width.
 *
 * A retired number: number, name and years.
 */
export function RetiredBanner({ number, name, years, className }: { number: string; name: string; years: string | null; className?: string }) {
  return (
    <BannerFrame className={className}>
      <span className="mt-[3%] block font-display text-[50cqw] leading-[0.82] tracking-[-0.01em] text-ink tabular-nums [paint-order:stroke_fill] [-webkit-text-stroke:2.2cqw_var(--color-crimson)]">
        {number}
      </span>
      <span className="mt-[9%] block font-display text-[8.5cqw] leading-[1.05] font-extrabold tracking-[0.1em] text-balance text-ink uppercase">
        {name}
      </span>
      {yearRanges(years).map((y) => (
        <span key={y} className="mt-[2%] block font-display text-[9cqw] leading-none font-extrabold tracking-[0.06em] text-ink tabular-nums">
          {y}
        </span>
      ))}
    </BannerFrame>
  );
}

/**
 * A championship banner, Celtics-style: the same club frame as the retired numbers (one look for the
 * rafters), with the year in the big outlined type, then CAMPEONES and BSN.
 */
export function ChampionBanner({ year, className }: { year: number; className?: string }) {
  return (
    <BannerFrame light className={className}>
      <span className="mt-[8%] block font-display text-[33cqw] leading-[0.85] tracking-[-0.01em] text-ink tabular-nums [paint-order:stroke_fill] [-webkit-text-stroke:1.8cqw_var(--color-crimson)]">
        {year}
      </span>
      <span className="mt-[10%] block font-display text-[12cqw] leading-none font-black tracking-[0.06em] text-ink uppercase">
        <Tx es="Campeones" en="Champions" />
      </span>
      <span aria-hidden className="mx-auto mt-[8%] block h-[0.9cqw] w-1/4 bg-crimson" />
      <span className="mt-[8%] block font-display text-[10cqw] leading-none font-extrabold tracking-[0.3em] text-ink/80">BSN</span>
    </BannerFrame>
  );
}

/** The first banner of the row: names the wall, in the same frame. */
export function TitleBanner() {
  return (
    <BannerFrame>
      <span className="mt-[6%] block font-display text-[19cqw] leading-[0.86] font-black tracking-[0.02em] text-ink uppercase">
        <Tx es={<>Números<br />retirados</>} en={<>Retired<br />numbers</>} />
      </span>
      <span aria-hidden className="mx-auto mt-[9%] block h-[0.9cqw] w-1/3 bg-crimson" />
      <span className="mt-[9%] block text-[7cqw] leading-snug font-bold tracking-[0.14em] text-ink/80 uppercase">
        <Tx es="Toca un número" en="Tap a number" />
      </span>
    </BannerFrame>
  );
}

function BannerFrame({ children, className, light = false }: { children: ReactNode; className?: string; light?: boolean }) {
  return (
    <span
      className={clsx(
        "@container block aspect-[5/8] bg-[#5c0b12] p-[3.2%]",
        // On the dark stage a deep shadow; on paper (the championship rafter) a soft one.
        light ? "shadow-[0_10px_22px_-10px_rgb(0_0_0/0.5)]" : "shadow-[0_18px_40px_-12px_rgb(0_0_0/0.8)]",
        className,
      )}
    >
      <span className="relative flex size-full flex-col items-center border-[0.9cqw] border-crimson bg-[linear-gradient(90deg,#77797d_0%,#b9bbbe_14%,#e6e7e8_34%,#f7f7f7_50%,#e6e7e8_66%,#b9bbbe_86%,#77797d_100%)] px-[7%] pt-[9%] text-center">
        {/* eslint-disable-next-line @next/next/no-img-element -- small decorative logo, same file on every banner */}
        <img src="/brand/logo-leones.png" alt="" className="w-[46%] drop-shadow-[0_1px_0_rgb(0_0_0/0.25)]" />
        {children}
      </span>
    </span>
  );
}
