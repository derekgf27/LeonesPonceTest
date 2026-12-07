import type { Game, Player } from "@/lib/types";

/** Team per-game averages for the Equipo band. No records or standings. */
export type TeamStats = {
  season: string;
  played: number;
  ppg: number | null;
  rpg: number | null;
  apg: number | null;
  /** Only when worked out from the schedule (BSN's pages don't publish it). */
  oppPpg: number | null;
};

const round1 = (n: number) => Math.round(n * 10) / 10;

/** Fallback when BSN can't be reached: points scored/allowed from the schedule's final scores. Null before the first result. */
export function teamStats(games: Game[]): TeamStats | null {
  const done = games.filter((g) => g.leonesScore != null && g.opponentScore != null);
  if (!done.length) return null;
  const sum = (list: number[]) => list.reduce((s, n) => s + n, 0);
  const latest = done.reduce((a, b) => (b.date > a.date ? b : a));
  return {
    season: latest.date.slice(0, 4),
    played: done.length,
    ppg: round1(sum(done.map((g) => g.leonesScore as number)) / done.length),
    rpg: null,
    apg: null,
    oppPpg: round1(sum(done.map((g) => g.opponentScore as number)) / done.length),
  };
}

export type StatKey = "ppg" | "rpg" | "apg";

export type TeamLeader = { key: StatKey; player: Player | null; value: number | null };

/** Best player per category (points, rebounds, assists) from per-player averages; player/value are null until someone has data. */
export function teamLeaders(players: Player[]): TeamLeader[] {
  return (["ppg", "rpg", "apg"] as const).map((key) => {
    const best = players
      .filter((p) => p.stats?.[key] != null)
      .sort((a, b) => (b.stats?.[key] ?? 0) - (a.stats?.[key] ?? 0))[0];
    return { key, player: best ?? null, value: best?.stats?.[key] ?? null };
  });
}
