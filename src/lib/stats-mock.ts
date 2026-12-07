/**
 * Sample per-game averages (season and BSN career) for previewing the team leaders and player stats
 * before real numbers exist. Enabled only with STATS_MOCK=1 in development
 * (see .env.example); a production build never shows them. Real stats always win:
 * only players with no averages get sample ones.
 */
import type { Player } from "@/lib/types";

/** Development only. */
export function isStatsMockEnabled() {
  return process.env.NODE_ENV === "development" && process.env.STATS_MOCK?.trim() === "1";
}

/** Stable 0–1 value per player and stat, so the numbers don't change between reloads. */
function seeded(key: string) {
  let h = 2166136261;
  for (const ch of key) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return ((h >>> 0) % 1000) / 1000;
}

const one = (n: number) => Math.round(n * 10) / 10;

function mockStats(p: Player): NonNullable<Player["stats"]> {
  const boost = p.isImport ? 6 : 0; // refuerzos usually carry more of the scoring
  const big = /centro|center|ala-p|power/i.test(p.position ?? "");
  const guard = /base|guard|escolta/i.test(p.position ?? "");
  return {
    ppg: one(3 + boost + seeded(`${p.slug}:ppg`) * 14),
    rpg: one(1.5 + (big ? 3 : 0) + seeded(`${p.slug}:rpg`) * 6),
    apg: one(0.5 + (guard ? 2 : 0) + seeded(`${p.slug}:apg`) * 4),
  };
}

function mockCareer(p: Player, season: NonNullable<Player["stats"]>): NonNullable<Player["career"]> {
  const seasons = 1 + Math.floor(seeded(`${p.slug}:seasons`) * (p.isImport ? 3 : 12));
  const lastYear = 2026;
  // Career averages sit a little below this season's, as players usually grow into bigger roles.
  const dip = (n: number | null, k: string) => one(Math.max(0.3, (n ?? 0) * (0.75 + seeded(`${p.slug}:${k}`) * 0.25)));
  return {
    firstYear: lastYear - seasons + 1,
    lastYear,
    seasons,
    games: seasons * (22 + Math.floor(seeded(`${p.slug}:gp`) * 10)),
    ppg: dip(season.ppg, "cppg"),
    rpg: dip(season.rpg, "crpg"),
    apg: dip(season.apg, "capg"),
    fgPct: one(40 + seeded(`${p.slug}:fg`) * 14),
    threePct: one(28 + seeded(`${p.slug}:3p`) * 12),
    ftPct: one(65 + seeded(`${p.slug}:ft`) * 22),
  };
}

export function withMockStats<T extends Player | null>(player: T): T {
  if (!player || !isStatsMockEnabled()) return player;
  const stats = player.stats ?? mockStats(player);
  return { ...player, stats, career: player.career ?? mockCareer(player, stats) };
}
