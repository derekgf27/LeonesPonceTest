/**
 * Live player stats from bsnpr.com, used with BSN's written permission (see
 * meeting talking points/estadisticas-bsn.md). Pages are cached for an hour, so
 * numbers refresh shortly after each game and BSN gets at most one request per
 * page per hour. Any failure returns null and the site falls back to the Panel's numbers.
 */
import { cacheLife, cacheTag } from "next/cache";
import {
  bsnIdFrom,
  bsnTeamAverages,
  leonesView,
  parseBsnGame,
  parseBsnPlayer,
  parseBsnRecentGames,
  parseBsnRoster,
  parseBsnTeamSeason,
  type BsnGame,
  type BsnPlayerStats,
  type BsnRosterEntry,
} from "@/lib/bsn-parse";

export const BSN_ORIGIN = "https://www.bsnpr.com";
/** The Leones franchise page (current season by default); lists the roster with BSN ids. */
const TEAM_PATH = "/equipos/franquicias/ponce";
/** The Leones team page; its "Últimos resultados" strip lists recent games, newest first. */
const RESULTS_PATH = "/equipos/pon";

async function fetchBsn(path: string): Promise<string | null> {
  try {
    const res = await fetch(`${BSN_ORIGIN}${path}`, {
      headers: { "user-agent": "LeonesDePonceSite/1.0 (+https://leonesponcebsn.com)", accept: "text/html" },
      signal: AbortSignal.timeout(10_000),
    });
    return res.ok ? await res.text() : null;
  } catch {
    return null;
  }
}

export type BsnTeam = {
  roster: BsnRosterEntry[];
  /** Regular season: year, games and team per-game averages. Null if BSN can't be reached. */
  season: { year: number; games: number; ppg: number | null; rpg: number | null; apg: number | null } | null;
};

/** The Leones franchise page on BSN: current roster (names, ids, season averages) and the team's season line. */
export async function getBsnTeam(): Promise<BsnTeam> {
  "use cache";
  cacheLife("hours");
  cacheTag("bsn");
  const html = await fetchBsn(TEAM_PATH);
  if (!html) return { roster: [], season: null };
  const roster = parseBsnRoster(html);
  const line = parseBsnTeamSeason(html);
  const avg = line ? bsnTeamAverages(roster, line.games) : null;
  return { roster, season: line && avg ? { ...line, ...avg } : null };
}

/** Current Leones roster on BSN (names, ids, season averages). Empty if BSN can't be reached. */
export async function getBsnRoster(): Promise<BsnRosterEntry[]> {
  return (await getBsnTeam()).roster;
}

/** One player's season and career numbers from their BSN profile. */
export async function getBsnPlayer(bsnId: string): Promise<BsnPlayerStats | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("bsn", `bsn:${bsnId}`);
  const html = await fetchBsn(`/jugadores/${bsnId}`);
  return html ? parseBsnPlayer(html, bsnId) : null;
}

/** One Leones game's box score from its BSN game page. Null if it can't be read or isn't a Leones game. */
export async function getBsnGame(gameId: string): Promise<BsnGame | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("bsn", `bsn-game:${gameId}`);
  const id = bsnIdFrom(gameId);
  if (!id) return null;
  const html = await fetchBsn(`/partidos/${id}`);
  const game = html ? parseBsnGame(html) : null;
  return game && leonesView(game) ? game : null;
}

/** The Leones' recent finished games on BSN with box scores, newest first (up to 5). Empty if BSN can't be reached. */
export async function getBsnRecentGames(): Promise<BsnGame[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("bsn");
  const html = await fetchBsn(RESULTS_PATH);
  if (!html) return [];
  // One page per game, fetched one at a time to go easy on BSN; a game still in progress is skipped.
  const games: BsnGame[] = [];
  for (const id of parseBsnRecentGames(html).slice(0, 5)) {
    const game = await getBsnGame(id);
    if (game?.final) games.push(game);
  }
  return games.sort((a, b) => b.date.localeCompare(a.date));
}
