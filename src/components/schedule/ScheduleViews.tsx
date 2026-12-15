"use client";

import clsx from "clsx";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { TicketIcon } from "@/components/icons";
import { TeamLogo } from "@/components/ui/TeamLogo";
import { useTx } from "@/components/ciudad/T";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { Game } from "@/lib/types";

type View = "list" | "calendar";

/** Phones open on the list: the month grid's day cells are too narrow to read there. */
const PHONE = "(max-width: 47.99rem)";
function subscribePhone(onChange: () => void) {
  const mq = window.matchMedia(PHONE);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}
const usePhone = () =>
  useSyncExternalStore(subscribePhone, () => window.matchMedia(PHONE).matches, () => false);
type MonthCursor = { year: number; month: number };

type Locale = "es" | "en";
const intlLocale = (l: Locale) => (l === "en" ? "en-US" : "es-PR");

function fmtDate(l: Locale, iso: string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }) {
  return new Intl.DateTimeFormat(intlLocale(l), { timeZone: "America/Puerto_Rico", ...opts })
    .format(new Date(iso))
    .replace(/[    ]/g, " ");
}

function fmtTime(l: Locale, iso: string) {
  return fmtDate(l, iso, { hour: "numeric", minute: "2-digit" });
}

/** Sunday-first short weekday names (4 Jan 2026 is a Sunday). */
function weekdays(l: Locale) {
  return Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(intlLocale(l), { weekday: "short", timeZone: "UTC" }).format(new Date(Date.UTC(2026, 0, 4 + i, 12))),
  );
}
const TZ = "America/Puerto_Rico";
const WD_INDEX: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

function prParts(iso: string | number | Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(iso));
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
  const year = Number(get("year"));
  const month = Number(get("month"));
  const day = Number(get("day"));
  return {
    year,
    month,
    day,
    key: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
  };
}

/** Stable noon-in-PR instant for a calendar date (avoids DST edge cases). */
function prNoon(year: number, month: number, day: number) {
  return new Date(`${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}T12:00:00-04:00`);
}

function monthLabel(l: Locale, year: number, month: number) {
  return new Intl.DateTimeFormat(intlLocale(l), { month: "long", year: "numeric", timeZone: TZ }).format(
    prNoon(year, month, 15),
  );
}

function daysInMonth(year: number, month: number) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function firstWeekdaySunday(year: number, month: number) {
  const wd = new Intl.DateTimeFormat("en-US", { timeZone: TZ, weekday: "short" }).format(prNoon(year, month, 1));
  return WD_INDEX[wd] ?? 0;
}

function shift(cursor: MonthCursor, delta: number): MonthCursor {
  let month = cursor.month + delta;
  let year = cursor.year;
  if (month < 1) {
    month = 12;
    year -= 1;
  } else if (month > 12) {
    month = 1;
    year += 1;
  }
  return { year, month };
}

function cmpMonth(a: MonthCursor, b: MonthCursor) {
  return a.year - b.year || a.month - b.month;
}

export function ScheduleViews({
  games,
  now,
  pastSeason = null,
}: {
  games: Game[];
  now: number;
  /** Offseason: the season these games belong to, named in the heading. */
  pastSeason?: number | null;
  /** @deprecated Ticket CTAs stay on /boletos; kept optional for call-site compatibility. */
  ticketsUrl?: string;
}) {
  const { locale } = useLocale();
  const tx = useTx();
  // null until the reader picks a view: then the screen size decides (CSS on first paint, so phones never flash the grid).
  const [chosen, setView] = useState<View | null>(null);
  const phone = usePhone();
  // Offseason: the list (newest first) reads as last season's results, on every screen.
  const recap = pastSeason != null;
  const view: View = chosen ?? (recap || phone ? "list" : "calendar");
  // In season, before a pick, CSS shows the right view for the screen size on first paint.
  const byScreen = chosen === null && !recap;
  const today = prParts(now);

  const firstMonth = useMemo<MonthCursor>(() => {
    if (!games.length) return { year: today.year, month: today.month };
    const p = prParts(games[0]!.date);
    return { year: p.year, month: p.month };
  }, [games, today.year, today.month]);

  const lastMonth = useMemo<MonthCursor>(() => {
    if (!games.length) return { year: today.year, month: today.month };
    const p = prParts(games[games.length - 1]!.date);
    return { year: p.year, month: p.month };
  }, [games, today.year, today.month]);

  const [cursor, setCursor] = useState<MonthCursor>(() => {
    if (!games.length) return { year: today.year, month: today.month };
    const upcoming = games.find((g) => new Date(g.date).getTime() >= now) ?? games[games.length - 1]!;
    const p = prParts(upcoming.date);
    return { year: p.year, month: p.month };
  });

  const byDay = useMemo(() => {
    const map = new Map<string, Game[]>();
    for (const g of games) {
      const key = prParts(g.date).key;
      map.set(key, [...(map.get(key) ?? []), g]);
    }
    return map;
  }, [games]);

  const months = useMemo(() => {
    const upcoming = games
      .filter((g) => new Date(g.date).getTime() >= now)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const past = games
      .filter((g) => new Date(g.date).getTime() < now)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const ordered = [...upcoming, ...past];
    const map = new Map<string, Game[]>();
    for (const g of ordered) {
      const key = fmtDate(locale, g.date, { month: "long", year: "numeric" });
      map.set(key, [...(map.get(key) ?? []), g]);
    }
    return [...map];
  }, [games, now, locale]);

  const totalDays = daysInMonth(cursor.year, cursor.month);
  const offset = firstWeekdaySunday(cursor.year, cursor.month);
  const cells: (number | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: totalDays }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const canPrev = cmpMonth(cursor, firstMonth) > 0;
  const canNext = cmpMonth(cursor, lastMonth) < 0;

  return (
    <section aria-labelledby="schedule-title">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-t-[3px] border-ink pt-4">
        <h2 id="schedule-title" className="font-wordmark text-[clamp(2rem,4.5vw,3.25rem)] leading-[0.95] uppercase">
          {pastSeason != null ? tx(`Resultados ${pastSeason}`, `${pastSeason} results`) : tx("Juegos", "Games")}
        </h2>
        <div role="group" aria-label={tx("Vista del calendario", "Calendar view")} className="inline-flex border-2 border-ink">
          <button
            type="button"
            aria-pressed={view === "calendar"}
            onClick={() => setView("calendar")}
            className={clsx(
              "min-h-11 px-4 text-sm font-bold tracking-[0.12em] uppercase transition",
              view === "calendar" ? "bg-ink text-bone" : "hover:bg-ink/10",
            )}
          >
            {tx("Calendario", "Calendar")}
          </button>
          <button
            type="button"
            aria-pressed={view === "list"}
            onClick={() => setView("list")}
            className={clsx(
              "min-h-11 px-4 text-sm font-bold tracking-[0.12em] uppercase transition",
              view === "list" ? "bg-ink text-bone" : "hover:bg-ink/10",
            )}
          >
            {tx("Lista", "List")}
          </button>
        </div>
      </div>

      {games.length === 0 && (
        <p className="border-y-[3px] border-ink py-14 text-center font-wordmark text-3xl uppercase">{tx("El calendario se publicará pronto.", "The schedule will be published soon.")}</p>
      )}

      {games.length > 0 && (byScreen || view === "list") && (
        <div className={byScreen ? "md:hidden" : undefined}>
          {months.map(([month, list]) => (
            <div key={month} className="mb-10">
              <h3 className="mb-2 font-heritage text-sm tracking-[0.28em] uppercase">{month}</h3>
              <ol className="divide-y divide-ink/20 border-y-[3px] border-ink">
                {list.map((g) => (
                  <li key={g.id}>
                    <GameRow
                      game={g}
                      upcoming={g.leonesScore == null && new Date(g.date).getTime() > now}
                    />
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      )}

      {games.length > 0 && (byScreen || view === "calendar") && (
        <div className={clsx("border-[3px] border-ink", byScreen && "hidden md:block")}>
          <div className="flex items-center justify-between gap-3 border-b-[3px] border-ink px-4 py-4 sm:px-5">
            <button
              type="button"
              onClick={() => setCursor((c) => shift(c, -1))}
              disabled={!canPrev}
              className="grid size-11 place-items-center border-2 border-ink text-xl transition hover:bg-ink hover:text-bone disabled:cursor-not-allowed disabled:opacity-30"
              aria-label={tx("Mes anterior", "Previous month")}
            >
              ‹
            </button>
            <h3 className="font-wordmark text-2xl uppercase sm:text-4xl">{monthLabel(locale, cursor.year, cursor.month)}</h3>
            <button
              type="button"
              onClick={() => setCursor((c) => shift(c, 1))}
              disabled={!canNext}
              className="grid size-11 place-items-center border-2 border-ink text-xl transition hover:bg-ink hover:text-bone disabled:cursor-not-allowed disabled:opacity-30"
              aria-label={tx("Mes siguiente", "Next month")}
            >
              ›
            </button>
          </div>

          <div className="cd-dark grid grid-cols-7 bg-ink text-bone">
            {weekdays(locale).map((d) => (
              <div
                key={d}
                className="px-1 py-2.5 text-center text-xs font-bold tracking-[0.12em] uppercase sm:text-[0.8125rem]"
              >
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7">
            {cells.map((day, i) => {
              if (day == null) {
                return <div key={`e-${i}`} className="min-h-16 border-t border-r border-ink/15 bg-[var(--cd-paper-deep)] sm:min-h-[4.5rem] lg:min-h-20" />;
              }

              const key = `${cursor.year}-${String(cursor.month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
              const dayGames = byDay.get(key) ?? [];
              const isToday = key === today.key;
              const col = i % 7;
              const popAlign = col >= 5 ? "right" : "left";
              const popSide = i >= cells.length - 7 ? "top" : "bottom";

              return (
                <div
                  key={key}
                  className={clsx(
                    "relative flex min-h-16 flex-col gap-1 border-t border-r border-ink/15 p-1 sm:min-h-[4.5rem] sm:p-1.5 lg:min-h-20 lg:p-2",
                    dayGames.length ? "bg-white/60" : "bg-bone",
                    isToday && "ring-2 ring-inset ring-crimson",
                  )}
                >
                  <span
                    className={clsx(
                      "inline-flex size-6 items-center justify-center rounded-full text-xs font-bold tabular-nums sm:size-7 sm:text-sm",
                      isToday ? "bg-crimson text-white" : "text-ink/80",
                    )}
                  >
                    {day}
                  </span>
                  <ul className="flex flex-1 flex-col gap-1">
                    {dayGames.map((g) => (
                      <li key={g.id} className="relative">
                        <CalendarGameChip
                          game={g}
                          align={popAlign}
                          side={popSide}
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          <div
            role="list"
            aria-label={tx("Leyenda del calendario", "Calendar legend")}
            className="flex flex-wrap gap-4 border-t-[3px] border-ink px-4 py-3 text-xs font-semibold sm:gap-5 sm:px-5 sm:text-sm"
          >
            <span role="listitem" className="inline-flex items-center gap-2">
              <span className="size-3 bg-ink" aria-hidden /> {tx("Casa", "Home")}
            </span>
            <span role="listitem" className="inline-flex items-center gap-2">
              <span className="size-3 bg-crimson" aria-hidden /> {tx("Visita", "Away")}
            </span>
            <span role="listitem" className="inline-flex items-center gap-2">
              <span className="size-3 rounded-full bg-crimson" aria-hidden /> {tx("Hoy", "Today")}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}

function CalendarGameChip({
  game,
  align,
  side,
}: {
  game: Game;
  align: "left" | "right";
  side: "top" | "bottom";
}) {
  const { locale } = useLocale();
  const tx = useTx();
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const played = game.leonesScore != null && game.opponentScore != null;
  const won = played && game.leonesScore! > game.opponentScore!;
  const upcoming = !played;
  const ticketHref = "/boletos";


  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const chipClass = game.home
    ? "bg-ink text-bone hover:bg-ink/85"
    : "bg-crimson text-white hover:bg-ember";

  return (
    <div
      ref={rootRef}
      className="group/chip relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className={clsx(
          "block w-full px-2 py-1.5 text-left transition focus-visible:outline-offset-2",
          chipClass,
        )}
      >
        <span className="block truncate text-[11px] font-bold tracking-wide uppercase sm:text-xs">
          <span className="opacity-90">{game.home ? "vs" : "@"}</span>{" "}
          {game.opponent.name}
        </span>
        <span
          className={clsx(
            "block text-[11px] tabular-nums sm:text-xs",
            "opacity-90",
          )}
        >
          {played ? `${won ? "W" : "L"} ${game.leonesScore}-${game.opponentScore}` : fmtTime(locale, game.date)}
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={panelId}
            role="dialog"
            aria-label={`${game.home ? "vs" : "@"} ${game.opponent.name}`}
            initial={{ opacity: 0, y: side === "top" ? 6 : -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: side === "top" ? 6 : -6, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className={clsx(
              "cd-dark absolute z-40 w-72 border-t-[3px] border-crimson bg-ink p-5 text-bone shadow-[6px_6px_0_var(--color-crimson)] sm:w-80 sm:p-6",
              side === "top" ? "bottom-full mb-2" : "top-full mt-2",
              align === "right" ? "right-0" : "left-0",
            )}
          >
            <div className="flex items-start gap-4">
              <TeamLogo team={game.opponent} size={56} />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold tracking-wide text-gold uppercase sm:text-sm">
                  {game.home ? tx("Casa", "Home") : tx("Visita", "Away")}
                  {game.phase ? ` · ${game.phase}` : ""}
                </p>
                <p className="mt-1 font-wordmark text-2xl leading-none text-white uppercase sm:text-3xl">
                  {game.home ? "vs" : "@"} {game.opponent.name}
                </p>
                <p className="mt-2 text-base text-bone/85">
                  {fmtDate(locale, game.date, { weekday: "short", day: "numeric", month: "short" })} ·{" "}
                  {fmtTime(locale, game.date)}
                </p>
              </div>
            </div>

            <dl className="mt-5 space-y-2.5 text-base">
              {game.venue && (
                <div className="flex gap-3">
                  <dt className="w-16 shrink-0 text-bone/70">{tx("Sede", "Venue")}</dt>
                  <dd className="text-bone/90">{game.venue}</dd>
                </div>
              )}
              {game.broadcast && (
                <div className="flex gap-3">
                  <dt className="w-16 shrink-0 text-bone/70">TV</dt>
                  <dd className="text-bone/90">{game.broadcast}</dd>
                </div>
              )}
              {played && (
                <div className="flex gap-3">
                  <dt className="w-16 shrink-0 text-bone/70">{tx("Marcador", "Score")}</dt>
                  <dd className="font-semibold tabular-nums text-white">
                    {game.leonesScore}-{game.opponentScore}{" "}
                    <span className={won ? "text-gold" : "text-bone/80"}>{won ? "W" : "L"}</span>
                  </dd>
                </div>
              )}
            </dl>

            <div className="mt-5 flex flex-col gap-2.5">
              {upcoming && (
                <Link
                  href={ticketHref}
                  className="inline-flex min-h-12 items-center justify-center gap-2 bg-crimson px-5 py-3 text-sm font-bold tracking-[0.12em] text-white uppercase transition hover:bg-ember"
                >
                  <TicketIcon className="size-5" />
                  {tx("Comprar boletos", "Buy tickets")}
                </Link>
              )}
              {played && game.recapSlug && (
                <Link
                  href={`/noticias/${game.recapSlug}`}
                  className="inline-flex min-h-12 items-center justify-center border border-bone/40 px-5 py-3 text-sm font-bold tracking-[0.12em] uppercase transition hover:bg-bone hover:text-ink"
                >
                  {tx("Leer crónica", "Read recap")}
                </Link>
              )}
              {played && game.boxScoreId && (
                <Link
                  href={`/juegos/marcador/${game.boxScoreId}`}
                  className="inline-flex min-h-12 items-center justify-center border border-bone/40 px-5 py-3 text-sm font-bold tracking-[0.12em] uppercase transition hover:bg-bone hover:text-ink"
                >
                  {tx("Ver box score", "View box score")}
                </Link>
              )}
              {!upcoming && !game.recapSlug && !game.boxScoreId && (
                <p className="text-center text-sm text-bone/80">{tx("Juego finalizado", "Game over")}</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function GameRow({ game, upcoming }: { game: Game; upcoming: boolean }) {
  const { locale } = useLocale();
  const tx = useTx();
  const played = game.leonesScore != null && game.opponentScore != null;
  const won = played && game.leonesScore! > game.opponentScore!;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4 sm:flex-nowrap sm:px-2">
      <div className="w-14 shrink-0 text-center">
        <p className="text-xs font-bold tracking-[0.12em] text-ink/75 uppercase">
          {fmtDate(locale, game.date, { weekday: "short" })}
        </p>
        <p className="font-display text-4xl leading-none">{fmtDate(locale, game.date, { day: "numeric" })}</p>
      </div>
      <TeamLogo team={game.opponent} size={40} className="ring-1 ring-ink/20" />
      <div className="min-w-0 flex-1">
        <p className="truncate font-wordmark text-xl uppercase">
          <span
            className={clsx(
              "mr-2 font-sans text-xs font-bold tracking-[0.12em] uppercase",
              game.home ? "text-crimson" : "text-ink/75",
            )}
          >
            {game.home ? "vs" : "@"}
          </span>
          {game.opponent.name}
        </p>
        <p className="text-sm text-ink/75 sm:truncate">
          {[game.phase, game.venue, game.broadcast].filter(Boolean).join(" · ")}
        </p>
      </div>
      {/* Phones: the score gets its own line, so a row without a box score link doesn't squeeze the text. */}
      {played ? (
        <div className="flex w-full items-center gap-3 sm:w-auto">
          <span
            className={clsx(
              "grid size-10 place-items-center border-[3px] font-display text-xl",
              won ? "border-crimson bg-crimson text-white" : "border-ink text-ink",
            )}
            aria-label={won ? tx("Victoria", "Win") : tx("Derrota", "Loss")}
          >
            {won ? "W" : "L"}
          </span>
          <p className="font-display text-3xl tabular-nums">
            {game.leonesScore}
            <span className="mx-1 text-crimson">–</span>
            {game.opponentScore}
          </p>
          {game.boxScoreId && (
            <Link
              href={`/juegos/marcador/${game.boxScoreId}`}
              className="inline-flex min-h-11 items-center text-xs font-bold tracking-[0.12em] uppercase underline-offset-4 hover:underline"
            >
              Box score
            </Link>
          )}
          {game.recapSlug && (
            <Link
              href={`/noticias/${game.recapSlug}`}
              className="inline-flex min-h-11 items-center text-xs font-bold tracking-[0.12em] uppercase underline-offset-4 hover:underline"
            >
              {tx("Crónica", "Recap")}
            </Link>
          )}
        </div>
      ) : (
        <div className="flex w-full items-center gap-4 sm:w-auto">
          <p className="font-semibold tabular-nums">{fmtTime(locale, game.date)}</p>
          {upcoming && game.home && (
            <Link
              href="/boletos"
              className="inline-flex min-h-11 items-center gap-2 bg-crimson px-4 py-2 text-xs font-bold tracking-[0.12em] text-white uppercase shadow-[3px_3px_0_var(--color-ink)] transition hover:-translate-y-px"
            >
              <TicketIcon className="size-4" />
              {tx("Boletos", "Tickets")}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
