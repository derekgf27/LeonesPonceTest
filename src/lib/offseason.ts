import type { Game, LastGame } from "@/lib/types";

/** Days after the last game, with nothing scheduled, when the site stops presenting the season as current. */
export const OFFSEASON_AFTER_DAYS = 14;

/**
 * Offseason: no next game, and no game in the last two weeks (an old score would read like news).
 * The home page's game box then shows the team store, and last season's numbers say which season they are.
 */
export function isOffseason(next: Game | null, results: Pick<LastGame, "date">[], now: number) {
  if (next) return false;
  const latest = results[0];
  return !latest || now - new Date(latest.date).getTime() > OFFSEASON_AFTER_DAYS * 86_400_000;
}

export type SeasonState = {
  offseason: boolean;
  /** The season of the latest game (Puerto Rico calendar year), e.g. 2026; null with no games at all. */
  season: number | null;
};

/** Season state from the schedule and the latest results (BSN or Panel), newest first. */
export function seasonState(games: Game[], results: Pick<LastGame, "date">[], now: number): SeasonState {
  const played = games.filter((g) => g.leonesScore != null && g.opponentScore != null);
  const next = games.find((g) => g.leonesScore == null && new Date(g.date).getTime() > now) ?? null;
  const times = [...results, ...played].map((g) => new Date(g.date).getTime()).filter((t) => !Number.isNaN(t));
  const latest = times.length ? Math.max(...times) : null;
  const scheduled = games.map((g) => new Date(g.date).getTime()).filter((t) => !Number.isNaN(t));
  const anchor = latest ?? (scheduled.length ? Math.max(...scheduled) : null);
  return {
    offseason: isOffseason(next, latest != null ? [{ date: new Date(latest).toISOString() }] : [], now),
    // Puerto Rico is UTC-4 all year.
    season: anchor != null ? new Date(anchor - 4 * 3_600_000).getUTCFullYear() : null,
  };
}
