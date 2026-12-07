from pathlib import Path

Path(r"c:\Users\19392\LeonesBSN\src\components\historia\StadiumBanners.tsx").write_text(
    r'''"use client";

import { useEffect, useId, useState, type CSSProperties } from "react";
import { championshipBanners, type ChampionshipBanner } from "@/content/banners";
import { cn } from "@/lib/utils";

/** Hall of banners — championship pennants hung from the arena rafter. */
export function StadiumBanners() {
  const banners = championshipBanners;
  const [selected, setSelected] = useState(banners[banners.length - 1]?.year ?? null);
  const [reduce, setReduce] = useState(false);
  const labelId = useId();

  useEffect(() => {
    setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  const active = banners.find((b) => b.year === selected) ?? banners[banners.length - 1]!;
  const titleIndex = indexOfTitle(active.year);

  return (
    <section
      aria-labelledby={labelId}
      className="relative overflow-x-clip border-y border-white/[0.06] bg-[#070708] py-16 lg:py-24"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgb(122_10_28/0.35),transparent_58%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-black via-black/40 to-transparent" />
      <div className="grain pointer-events-none absolute inset-0 opacity-[0.05] mix-blend-overlay" />

      <div className="container-x relative">
        <header className="mx-auto mb-12 max-w-2xl text-center lg:mb-16">
          <p className="mb-4 font-heritage text-[0.7rem] tracking-[0.28em] text-gold/90 uppercase sm:text-xs">
            Desde 1952
          </p>
          <h2
            id={labelId}
            className="font-heritage text-4xl leading-[1.05] font-normal tracking-[0.04em] text-bone uppercase sm:text-5xl lg:text-[3.25rem]"
          >
            Los banderines
            <span className="mt-2 block font-display text-5xl tracking-normal text-white sm:text-6xl lg:text-7xl">
              de la melena
            </span>
          </h2>
          <div className="mx-auto mt-6 h-px w-16 bg-gold/50" />
          <p className="mx-auto mt-6 max-w-lg text-base leading-relaxed text-bone/65 sm:text-lg">
            Catorce coronas del Baloncesto Superior Nacional. Colgadas bajo el techo del Juan Pachín Vicéns,
            guardan cada temporada en que Ponce fue campeón.
          </p>
        </header>

        <div className="relative">
          <Rafter />

          <ul
            className={cn(
              "relative z-10 flex items-start gap-2.5 overflow-x-auto px-1 pt-1 pb-8 sm:gap-3 sm:px-2 lg:justify-between lg:gap-2 lg:overflow-visible lg:px-3",
              "scrollbar-hide",
            )}
          >
            {banners.map((banner, i) => {
              const tilt = i % 2 === 0 ? -1.8 : 1.6;
              const isActive = banner.year === active.year;

              return (
                <li
                  key={banner.year}
                  className={cn(
                    "relative flex w-[4.75rem] shrink-0 flex-col items-center sm:w-[5.5rem] lg:w-auto lg:flex-1 lg:max-w-[5.75rem]",
                    !reduce && "animate-banner-rise",
                  )}
                  style={{ animationDelay: reduce ? "0s" : `${0.05 * i}s` }}
                >
                  <span
                    aria-hidden
                    className="block h-9 w-px bg-gradient-to-b from-white/30 to-white/10 sm:h-11"
                  />
                  <span
                    aria-hidden
                    className="absolute top-8 size-1 rounded-full bg-bone/50 sm:top-10"
                  />

                  <button
                    type="button"
                    aria-pressed={isActive}
                    aria-label={banner.label}
                    onClick={() => setSelected(banner.year)}
                    className={cn(
                      "group relative w-full origin-top transition duration-500 ease-out",
                      "focus-visible:outline-offset-4",
                      isActive ? "z-10" : "opacity-85 hover:opacity-100",
                    )}
                    style={{ transform: `rotate(${isActive ? 0 : tilt}deg)` } as CSSProperties}
                  >
                    <Pennant banner={banner} featured={isActive} />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <FeaturedBanner banner={active} titleIndex={titleIndex} />
      </div>
    </section>
  );
}

function Rafter() {
  return (
    <div className="relative mx-auto mb-0 h-4 w-[min(100%,72rem)] sm:h-5" aria-hidden>
      <div className="absolute inset-x-0 top-1/2 h-2.5 -translate-y-1/2 bg-gradient-to-b from-[#2c2626] via-[#1a1515] to-[#0e0c0c] shadow-[0_10px_30px_rgba(0,0,0,0.65)] ring-1 ring-white/[0.08] sm:h-3" />
      <div className="absolute inset-x-8 top-[calc(50%-0.3rem)] h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
      <div className="absolute top-1/2 left-0 h-3.5 w-3 -translate-y-1/2 -translate-x-0.5 bg-[#1f1a1a] ring-1 ring-white/10 sm:h-4 sm:w-3.5" />
      <div className="absolute top-1/2 right-0 h-3.5 w-3 -translate-y-1/2 translate-x-0.5 bg-[#1f1a1a] ring-1 ring-white/10 sm:h-4 sm:w-3.5" />
    </div>
  );
}

function Pennant({ banner, featured }: { banner: ChampionshipBanner; featured: boolean }) {
  const [photo, setPhoto] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const img = new window.Image();
    img.onload = () => {
      if (!cancelled) setPhoto(banner.src);
    };
    img.onerror = () => {
      if (!cancelled) setPhoto(null);
    };
    img.src = banner.src;
    return () => {
      cancelled = true;
    };
  }, [banner.src]);

  return (
    <span
      className={cn(
        "relative block aspect-[3/5] w-full overflow-hidden shadow-[0_16px_32px_rgba(0,0,0,0.6)] transition duration-500",
        featured ? "ring-1 ring-gold/60" : "ring-1 ring-white/12 group-hover:ring-white/25",
      )}
    >
      <span className="absolute inset-0 bg-gradient-to-b from-[#5c0c18] via-[#8a1024] to-[#0b0b0c]" />
      {photo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} alt="" className="absolute inset-0 size-full object-cover" draggable={false} />
      )}
      <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-black/35" />
      <span className="absolute inset-x-0 top-2 text-center font-heritage text-[0.5rem] tracking-[0.22em] text-gold/85 uppercase sm:text-[0.55rem]">
        BSN
      </span>
      <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center font-heritage text-xl leading-none tracking-wide text-white sm:text-2xl">
        {banner.year}
      </span>
      <span className="absolute inset-x-1 bottom-2.5 text-center font-heritage text-[0.45rem] tracking-[0.16em] text-bone/55 uppercase sm:text-[0.5rem]">
        Campeón
      </span>
    </span>
  );
}

function FeaturedBanner({
  banner,
  titleIndex,
}: {
  banner: ChampionshipBanner;
  titleIndex: number | string;
}) {
  const [photo, setPhoto] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setPhoto(null);
    const img = new window.Image();
    img.onload = () => {
      if (!cancelled) setPhoto(banner.src);
    };
    img.onerror = () => {
      if (!cancelled) setPhoto(null);
    };
    img.src = banner.src;
    return () => {
      cancelled = true;
    };
  }, [banner.src]);

  return (
    <div className="mx-auto mt-2 max-w-4xl border-t border-white/10 pt-10 sm:mt-4 lg:pt-12">
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,15rem)_1fr] lg:gap-14">
        <div className="relative mx-auto aspect-[3/4] w-40 overflow-hidden shadow-[0_24px_48px_rgba(0,0,0,0.55)] ring-1 ring-white/15 sm:w-48 lg:mx-0 lg:w-full">
          <div className="absolute inset-0 bg-gradient-to-b from-[#5c0c18] via-[#8a1024] to-[#0b0b0c]" />
          {photo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photo}
              alt={`Banderín ${banner.year}`}
              className="absolute inset-0 size-full object-cover"
            />
          )}
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-t from-black/85 via-transparent to-black/25 p-5 text-center">
            <p className="font-heritage text-[0.65rem] tracking-[0.24em] text-gold/90 uppercase">
              Campeón BSN
            </p>
            <p className="mt-4 font-heritage text-6xl leading-none tracking-wide text-white">{banner.year}</p>
            <div className="mt-5 h-px w-10 bg-gold/40" />
            <p className="mt-4 font-heritage text-[0.65rem] tracking-[0.18em] text-bone/70 uppercase">
              Leones de Ponce
            </p>
          </div>
        </div>

        <div className="text-center lg:text-left">
          <p className="font-heritage text-xs tracking-[0.24em] text-gold/85 uppercase">
            Título {typeof titleIndex === "number" ? toRoman(titleIndex) : titleIndex}
          </p>
          <p className="mt-3 font-heritage text-5xl leading-none tracking-wide text-white sm:text-6xl">
            {banner.year}
          </p>
          <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-bone/65 sm:text-lg lg:mx-0">
            {banner.label}. Parte del legado que sostiene a la franquicia desde su primer campeonato en 1952.
          </p>
        </div>
      </div>
    </div>
  );
}

function indexOfTitle(year: number) {
  const i = championshipBanners.findIndex((b) => b.year === year);
  return i >= 0 ? i + 1 : "—";
}

function toRoman(n: number) {
  const map: [number, string][] = [
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ];
  let remaining = n;
  let out = "";
  for (const [value, numeral] of map) {
    while (remaining >= value) {
      out += numeral;
      remaining -= value;
    }
  }
  return out;
}
'''
open(r'c:\Users\19392\LeonesBSN\src\components\historia\StadiumBanners.tsx','w',encoding='utf-8',newline='\n').write(content)
print('ok', content.count('export function StadiumBanners'), 'len', len(content))
"