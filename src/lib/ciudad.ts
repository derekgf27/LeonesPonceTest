import type { Game, PostSummary, StandingsTable } from "@/lib/types";

/** Front page: the flagged featured story leads, the rest fill ruled columns in date order. */
export function pickFrontPage(posts: PostSummary[], secondaryCount = 4) {
  const featured = posts.find((p) => p.featured) ?? posts[0] ?? null;
  const secondary = posts.filter((p) => p !== featured).slice(0, secondaryCount);
  return { featured, secondary };
}

export type ResultLetter = "W" | "L";

/** W/L from the Leones point of view; null when the game has no final score. */
export function gameResult(game: Game): ResultLetter | null {
  if (game.leonesScore == null || game.opponentScore == null) return null;
  return game.leonesScore > game.opponentScore ? "W" : "L";
}

/** The standings table that contains the Leones row, falling back to the first table. */
export function leonesTable(standings: StandingsTable[], slug = "leones"): StandingsTable | null {
  const withRows = standings.filter((t) => t.rows.length > 0);
  return withRows.find((t) => t.rows.some((r) => r.team.slug === slug)) ?? withRows[0] ?? null;
}

/** Whole-percent discount, or null when there is no real markdown. */
export function discountPercent(price: number | null, compareAt: number | null): number | null {
  if (price == null || compareAt == null || compareAt <= price || compareAt <= 0) return null;
  return Math.round((1 - price / compareAt) * 100);
}

/** Deterministic per-banner sway so the 14 banners don't move in lockstep. */
export function bannerSway(index: number): { delay: number; angle: number } {
  const angle = 2.5 + ((index * 7) % 5) * 0.6;
  return { delay: index * 0.06, angle: index % 2 === 0 ? angle : -angle };
}


/** Index to move to from `current` for a rafter/tab key press; null when the key isn't handled. */
export function rafterKeyTarget(key: string, current: number, count: number): number | null {
  if (count <= 0) return null;
  if (key === "ArrowRight" || key === "ArrowDown") return (current + 1) % count;
  if (key === "ArrowLeft" || key === "ArrowUp") return (current - 1 + count) % count;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return null;
}
