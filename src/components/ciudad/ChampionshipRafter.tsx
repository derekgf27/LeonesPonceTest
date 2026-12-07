"use client";

import clsx from "clsx";
import { ChevronDown } from "lucide-react";
import { MotionConfig, motion, type Variants } from "motion/react";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { bannerSway, rafterKeyTarget } from "@/lib/ciudad";
import { useLocale } from "@/lib/i18n/LocaleProvider";

function Star({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className}>
      <path fill="currentColor" d="m12 2 2.9 6.6 7.1.6-5.4 4.7 1.6 7.1L12 17.3 5.8 21l1.6-7.1L2 9.2l7.1-.6L12 2Z" />
    </svg>
  );
}

const BANNER: Variants = {
  hidden: { y: "-115%", rotate: 0 },
  shown: (i: number) => {
    const { delay, angle } = bannerSway(i);
    return {
      y: "0%",
      rotate: [0, angle, -angle * 0.55, angle * 0.25, 0],
      transition: {
        y: { type: "spring", stiffness: 140, damping: 16, delay },
        rotate: { duration: 2.6, ease: "easeInOut", delay: delay + 0.35 },
      },
    };
  },
};

export type ChampionshipDetail = {
  year: number;
  opponent: string | null;
  seriesResult: string | null;
  verified: boolean;
  finalsMvp: string | null;
  coach: string | null;
  /** `slots`: players laid out so repeat champions keep the same cell every year (null = empty cell). */
  roster: { players: string[]; slots: (string | null)[]; staff: { role: string; name: string }[]; note: string | null } | null;
};

/**
 * Championship banners hanging from a rafter; they drop and sway once when scrolled into view.
 * With `details`, each banner is a tab that opens a ruled "box score" for that final.
 */
export function ChampionshipRafter({ years, details }: { years: number[]; details?: ChampionshipDetail[] }) {
  const { t } = useLocale();
  const interactive = Boolean(details?.length);
  const [selected, setSelected] = useState(years.length - 1);
  const [rosterOpen, setRosterOpen] = useState(false);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const uid = useId();
  const panelId = `${uid}-panel`;
  const rosterId = `${uid}-roster`;
  const tabId = (i: number) => `${uid}-tab-${i}`;

  const year = years[selected];
  const detail = details?.find((d) => d.year === year) ?? null;

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    const next = rafterKeyTarget(e.key, i, years.length);
    if (next == null) return;
    e.preventDefault();
    setSelected(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <div>
      <div
        role={interactive ? undefined : "region"}
        tabIndex={interactive ? undefined : 0}
        aria-label={interactive ? undefined : t.ciudad.bannersLabel}
        className="scrollbar-hide relative -mx-5 overflow-x-auto overflow-y-hidden px-5 sm:-mx-8 sm:px-8 lg:mx-0 lg:overflow-visible lg:px-0"
      >
        <div className="relative min-w-max pt-6 lg:min-w-0">
          {/* Rafter beam */}
          <div aria-hidden className="absolute inset-x-0 top-0 h-6">
            <div className="h-[3px] bg-ink" />
            <div className="mt-[3px] h-px bg-ink" />
            <div className="mt-1 h-3 bg-[repeating-linear-gradient(90deg,var(--color-ink)_0_2px,transparent_2px_22px)] opacity-60" />
          </div>

          <MotionConfig reducedMotion="user">
            <motion.ol
              role={interactive ? "tablist" : undefined}
              aria-label={interactive ? t.ciudad.bannersLabel : undefined}
              className="relative flex justify-between gap-3 overflow-hidden pt-1 pb-6 lg:gap-2"
              initial="hidden"
              whileInView="shown"
              viewport={{ once: true, amount: 0.3 }}
            >
              {years.map((y, i) => {
                const active = interactive && i === selected;
                const banner = (
                  <>
                    {/* Hanging cords */}
                    <span aria-hidden className="mx-auto flex h-4 w-1/2 justify-between">
                      <span className="w-px bg-ink" />
                      <span className="w-px bg-ink" />
                    </span>
                    <span
                      className={clsx(
                        "cd-banner cd-dark flex aspect-[5/9] flex-col items-center px-1 pt-3 text-white transition duration-300",
                        active ? "translate-y-2 bg-ink" : "bg-crimson",
                        interactive && !active && "group-hover:translate-y-1",
                      )}
                    >
                      <span aria-hidden className={clsx("h-1 w-full", active ? "bg-crimson" : "bg-ink")} />
                      <Star className="mt-3 size-4 text-gold" />
                      <span className="mt-2 font-heritage text-[0.75rem] tracking-[0.12em] uppercase">BSN</span>
                      <span className="mt-auto mb-[38%] font-display text-[1.75rem] leading-none tracking-tight tabular-nums sm:text-[2rem]">
                        <span className="sr-only">{t.ciudad.championYear} </span>
                        {y}
                      </span>
                    </span>
                  </>
                );
                return (
                  <motion.li
                    key={y}
                    custom={i}
                    variants={BANNER}
                    role={interactive ? "presentation" : undefined}
                    className="relative w-[4.5rem] shrink-0 origin-top sm:w-20 lg:w-auto lg:max-w-24 lg:flex-1"
                  >
                    {interactive ? (
                      <button
                        ref={(el) => {
                          tabRefs.current[i] = el;
                        }}
                        type="button"
                        role="tab"
                        id={tabId(i)}
                        aria-selected={active}
                        aria-controls={panelId}
                        tabIndex={active ? 0 : -1}
                        onClick={() => setSelected(i)}
                        onKeyDown={(e) => onKeyDown(e, i)}
                        className="group block w-full cursor-pointer text-left focus-visible:outline-offset-4"
                      >
                        {banner}
                      </button>
                    ) : (
                      banner
                    )}
                  </motion.li>
                );
              })}
            </motion.ol>
          </MotionConfig>
        </div>
      </div>

      {interactive ? <p className="mt-1 text-sm text-ink/80">{t.ciudad.pickYear}</p> : null}

      {interactive && year != null ? (
        <div
          role="tabpanel"
          id={panelId}
          aria-labelledby={tabId(selected)}
          aria-live="polite"
          className="mt-6"
        >


          <div className="grid items-center gap-x-6 gap-y-3 pb-6 sm:grid-cols-[1fr_auto_1fr]">
            <p className="font-wordmark text-2xl leading-none uppercase sm:text-right sm:text-3xl">Leones de Ponce</p>
            <p className="font-display text-[clamp(3.5rem,8vw,5.5rem)] leading-[0.85] text-crimson tabular-nums">
              {detail?.seriesResult ?? <span className="font-wordmark text-[0.6em]">vs</span>}
            </p>
            <p className="font-wordmark text-2xl leading-none text-ink/80 uppercase sm:text-3xl">{detail?.opponent ?? "—"}</p>
          </div>

          <dl className="mx-auto grid max-w-2xl grid-cols-2 text-center">
            <div className="py-2 pr-4">
              <dt className="font-heritage text-xs tracking-[0.22em] uppercase sm:text-[0.8125rem]">{t.ciudad.finalsMvp}</dt>
              <dd className="mt-1 font-wordmark text-2xl uppercase">{detail?.finalsMvp ?? "—"}</dd>
            </div>
            <div className="border-l border-ink/30 py-2 pl-4">
              <dt className="font-heritage text-xs tracking-[0.22em] uppercase sm:text-[0.8125rem]">{t.ciudad.coach}</dt>
              <dd className="mt-1 font-wordmark text-2xl uppercase">{detail?.coach ?? "—"}</dd>
            </div>
          </dl>

          {detail && !detail.verified ? (
            <p className="mt-4 text-center text-sm text-ink/80">{t.ciudad.unconfirmedNote}</p>
          ) : null}

          {detail?.roster && detail.roster.players.length > 0 ? (
            <div className="mt-8">
              <div className="flex justify-center">
                <button
                  type="button"
                  aria-expanded={rosterOpen}
                  aria-controls={rosterId}
                  onClick={() => setRosterOpen((o) => !o)}
                  className="inline-flex min-h-12 items-center gap-3 border-2 border-ink px-6 text-sm font-bold tracking-[0.12em] uppercase transition hover:bg-ink hover:text-bone"
                >
                  {rosterOpen ? t.ciudad.hideRoster : t.ciudad.showRoster}
                  <span className="font-display text-base tracking-normal tabular-nums">
                    ({detail.roster.players.length} {t.ciudad.players})
                  </span>
                  <ChevronDown aria-hidden className={clsx("size-4 transition-transform", rosterOpen && "rotate-180")} />
                </button>
              </div>

              <div id={rosterId} hidden={!rosterOpen} className="mt-6">
                <h3 className="sr-only">
                  {t.ciudad.showRoster} {year}
                </h3>
                {/* Row-major grid with equal two-line rows: a slot index is the same cell in every year, so repeat champions line up when switching banners. */}
                <ol className="grid auto-rows-[minmax(3.625rem,auto)] grid-cols-2 gap-x-5 sm:auto-rows-[minmax(4rem,auto)] sm:grid-cols-3 sm:gap-x-8 lg:grid-cols-4">
                  {detail.roster.slots.map((name, i) =>
                    name ? (
                      <li key={name} className="flex items-end border-b border-ink/15 py-2 font-wordmark text-base leading-tight uppercase sm:text-lg">
                        {name}
                      </li>
                    ) : (
                      <li key={`empty-${i}`} aria-hidden="true" />
                    ),
                  )}
                </ol>
                {detail.roster.staff.length > 0 ? (
                  <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
                    <dt className="sr-only">{t.ciudad.rosterStaff}</dt>
                    {detail.roster.staff.map((s) => (
                      <dd key={s.role} className="text-base">
                        <span className="mr-2 font-heritage text-xs tracking-[0.2em] uppercase sm:text-[0.8125rem]">{s.role}</span>
                        <span className="font-semibold">{s.name}</span>
                      </dd>
                    ))}
                  </dl>
                ) : null}
                {detail.roster.note ? <p className="mt-4 text-sm text-ink/80">{detail.roster.note}</p> : null}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
