/**
 * Retired numbers ("Números retirados") on Historia, kept in src/content/retired-numbers.ts; nothing here
 * is invented: a legend's championships and franchise ranks come from the club's and the BSN's lists, matched by name.
 */
import { championshipRosters } from "@/content/championship-rosters";
import { FRANCHISE_RANK_KEYS, franchiseTop25 } from "@/content/franchise-ranks";
import { legendSeasons, type LegendSeason } from "@/content/legend-seasons";
import { playerKey } from "@/lib/roster-slots";
import { type Legend, type LegendRank, type RetiredNumber, type RetiredStatKey } from "@/lib/retired-shared";

export {
  fmtDate,
  isJerseyNumber,
  paragraphs,
  RETIRED_STATS,
  splitName,
  yearRanges,
  type Legend,
  type LegendPosition,
  type LegendRank,
  type RetiredNumber,
  type RetiredStatKey,
} from "@/lib/retired-shared";

/** Wall order: the order the club retired them (unknown year last), then by number. */
export function sortRetired<T extends Pick<RetiredNumber, "number" | "retiredYear">>(list: T[]): T[] {
  const value = (n: string) => (n === "00" ? -1 : Number(n));
  return [...list].sort(
    (a, b) => (a.retiredYear ?? 9999) - (b.retiredYear ?? 9999) || value(a.number) - value(b.number),
  );
}

/** The keys a legend can appear under in the club's lists (known name and full name). */
const keysFor = (names: (string | null)[]) => new Set(names.filter((n) => n != null).map(playerKey));

/** The championship years the player is listed on in the club's championship rosters. */
export function titlesFor(...names: (string | null)[]): number[] {
  const keys = keysFor(names);
  return championshipRosters.filter((r) => r.players.some((p) => keys.has(playerKey(p)))).map((r) => r.year);
}

/** Only a top-10 place is worth a mark on the card (the data keeps the top 25). */
const SHOWN_RANKS = 10;

/**
 * Where the player's Leones totals rank all-time (BSN archive, shown when top 10). Only when the card shows the archive's
 * own number: club totals that include seasons the archive lacks (it starts in 1956) get no rank.
 */
export function ranksFor(r: Pick<RetiredNumber, "name" | "fullName" | RetiredStatKey>): Partial<Record<RetiredStatKey, LegendRank>> {
  const keys = keysFor([r.name, r.fullName]);
  const ranks: Partial<Record<RetiredStatKey, LegendRank>> = {};
  for (const k of FRANCHISE_RANK_KEYS) {
    const rows = franchiseTop25[k];
    const row = rows.find((x) => keys.has(playerKey(x.name)));
    if (!row || r[k] !== row.value) continue;
    const rank = 1 + rows.filter((x) => x.value > row.value).length;
    if (rank <= SHOWN_RANKS) ranks[k] = { rank, tied: rows.filter((x) => x.value === row.value).length > 1 };
  }
  return ranks;
}

/** Season-by-season stats from the club's legends workbook, newest first (empty when the player has no sheet). */
export function seasonsFor(...names: (string | null)[]): LegendSeason[] {
  const keys = keysFor(names);
  return legendSeasons.find((l) => keys.has(playerKey(l.name)))?.seasons ?? [];
}

export const toLegend = (r: RetiredNumber): Legend => ({
  ...r,
  titles: titlesFor(r.name, r.fullName),
  ranks: ranksFor(r),
});
