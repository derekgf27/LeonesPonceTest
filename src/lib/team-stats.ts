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
  /** BSN's fuller season line (per game; percentages 0–100). Null when BSN can't be reached. */
  more: {
    spg: number | null;
    bpg: number | null;
    tov: number | null;
    fgPct: number | null;
    tpPct: number | null;
    ftPct: number | null;
    paint: number | null;
    secondChance: number | null;
    bench: number | null;
  } | null;
};

/** One row of the Estadísticas tab's player table: season with the Leones, per game (percentages 0–100). */
export type PlayerStatLine = {
  key: string;
  name: string;
  /** Our player page, when the player is on the site's roster. */
  slug: string | null;
  /** Jersey number as worn ("00" is not "0"). */
  number: string | null;
  games: number | null;
  mpg: number | null;
  ppg: number | null;
  rpg: number | null;
  apg: number | null;
  spg: number | null;
  bpg: number | null;
  fgPct: number | null;
  tpPct: number | null;
  ftPct: number | null;
};

/** Fallback rows when BSN can't be reached: the roster's points, rebounds and assists only. */
export function playerLinesFromRoster(players: Player[]): PlayerStatLine[] {
  return players
    .filter((p) => p.stats)
    .map((p) => ({
      key: p.slug,
      name: p.name,
      slug: p.slug,
      number: p.number,
      games: null,
      mpg: null,
      ppg: p.stats?.ppg ?? null,
      rpg: p.stats?.rpg ?? null,
      apg: p.stats?.apg ?? null,
      spg: null,
      bpg: null,
      fgPct: null,
      tpPct: null,
      ftPct: null,
    }))
    .sort((a, b) => (b.ppg ?? -1) - (a.ppg ?? -1));
}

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
    more: null,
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
