/**
 * Pure helpers for reading player stats out of bsnpr.com pages (used with BSN's
 * written permission). The pages are Next.js apps that embed their data as
 * React Server Component chunks (`self.__next_f.push([1,"…"])`); we join those
 * chunks and read the JSON objects we need. No network here, so it's testable.
 */
import { fixPlaceName } from "@/lib/place-names";
import type { PlayerCareer } from "@/lib/types";

/** Joins the page's RSC chunks into one string of (mostly JSON) text. */
export function rscText(html: string): string {
  const out: string[] = [];
  for (const m of html.matchAll(/self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g)) {
    try {
      out.push(JSON.parse(m[1]) as string);
    } catch {
      // skip a malformed chunk rather than lose the whole page
    }
  }
  return out.join("");
}

/** The JSON object or array that starts at `start` (a `{` or `[`), or null. Respects strings. */
export function sliceJson(text: string, start: number): unknown {
  const open = text[start];
  if (open !== "{" && open !== "[") return null;
  let depth = 0;
  let inString = false;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      if (ch === "\\") i++;
      else if (ch === '"') inString = false;
    } else if (ch === '"') inString = true;
    else if (ch === "{" || ch === "[") depth++;
    else if (ch === "}" || ch === "]") {
      depth--;
      if (depth === 0) {
        try {
          return JSON.parse(text.slice(start, i + 1));
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

/** BSN's aggregated stat block (only the fields we use). Percentages are 0–1. */
type BsnStats = {
  games?: number;
  pointsAvg?: number;
  reboundsTotalAvg?: number;
  assistsAvg?: number;
  fieldGoalsPercentage?: number;
  threePointersPercentage?: number;
  freeThrowsPercentage?: number;
};

type BsnPlayerPage = {
  providerId: string;
  avatarUrl?: string | null;
  seasonsCount?: number;
  firstYear?: number;
  lastYear?: number;
  season?: { year?: number; playoffs?: boolean; stats?: BsnStats } | null;
  career?: BsnStats | null;
};

/** Host of BSN's player headshots (allowed in next.config.ts images.remotePatterns). */
export const BSN_PHOTO_HOST = "images.dc.connect.sportradar.com";

/** BSN headshot at 800px (transparent PNG), or null if it isn't on the expected host. */
export function bsnPhoto(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (u.protocol !== "https:" || u.hostname !== BSN_PHOTO_HOST) return null;
    u.searchParams.set("size", "800");
    return u.toString();
  } catch {
    return null;
  }
}

/** BSN headshots are square cut-outs on a transparent background: show them whole (zoomed out), not cropped to fill. */
export function isBsnPhoto(url: string | null | undefined) {
  try {
    return Boolean(url) && new URL(url as string).hostname === BSN_PHOTO_HOST;
  } catch {
    return false;
  }
}

export type BsnPlayerStats = {
  /** Official headshot (transparent background). */
  photo: string | null;
  /** Current regular season, per game. */
  season: { year: number | null; games: number | null; ppg: number | null; rpg: number | null; apg: number | null } | null;
  career: PlayerCareer | null;
};

const one = (n: number | undefined) => (typeof n === "number" && Number.isFinite(n) ? Math.round(n * 10) / 10 : null);
const pct = (n: number | undefined) => (typeof n === "number" && Number.isFinite(n) ? Math.round(n * 1000) / 10 : null);
const int = (n: number | undefined) => (typeof n === "number" && Number.isFinite(n) ? Math.round(n) : null);

/** Reads one player's season and career numbers from their bsnpr.com profile page. */
export function parseBsnPlayer(html: string, bsnId: string): BsnPlayerStats | null {
  const text = rscText(html);
  const marker = `{"providerId":"${bsnId}"`;
  // The id appears in several small references; the profile object is the one that carries "career".
  for (let at = text.indexOf(marker); at !== -1; at = text.indexOf(marker, at + 1)) {
    const obj = sliceJson(text, at) as BsnPlayerPage | null;
    if (!obj || !("career" in obj)) continue;
    const c = obj.career;
    const s = obj.season && !obj.season.playoffs ? obj.season : null;
    return {
      photo: bsnPhoto(obj.avatarUrl),
      season: s?.stats
        ? {
            year: int(s.year),
            games: int(s.stats.games),
            ppg: one(s.stats.pointsAvg),
            rpg: one(s.stats.reboundsTotalAvg),
            apg: one(s.stats.assistsAvg),
          }
        : null,
      career: c
        ? {
            firstYear: int(obj.firstYear),
            lastYear: int(obj.lastYear),
            seasons: int(obj.seasonsCount),
            games: int(c.games),
            ppg: one(c.pointsAvg),
            rpg: one(c.reboundsTotalAvg),
            apg: one(c.assistsAvg),
            fgPct: pct(c.fieldGoalsPercentage),
            threePct: pct(c.threePointersPercentage),
            ftPct: pct(c.freeThrowsPercentage),
          }
        : null,
    };
  }
  return null;
}

export type BsnRosterEntry = { id: string; name: string; games: number | null; ppg: number | null; rpg: number | null; apg: number | null };

/** The current roster (name, BSN id, season averages) from the team's bsnpr.com franchise page. */
export function parseBsnRoster(html: string): BsnRosterEntry[] {
  const text = rscText(html);
  const at = text.indexOf('"roster":[');
  if (at === -1) return [];
  const rows = sliceJson(text, at + '"roster":'.length);
  if (!Array.isArray(rows)) return [];
  return rows.flatMap((r: { name?: string; href?: string; games?: number; ppg?: number; rpg?: number; apg?: number }) => {
    const id = bsnIdFrom(r.href ?? "");
    return id && r.name ? [{ id, name: r.name, games: int(r.games), ppg: one(r.ppg), rpg: one(r.rpg), apg: one(r.apg) }] : [];
  });
}

export type BsnRecord = {
  w: number;
  l: number;
  home: { w: number; l: number } | null;
  away: { w: number; l: number } | null;
  /** The team's group and place in it, as BSN shows them (e.g. "Grupo B", "4to"). */
  group: { name: string; place: string } | null;
};

/**
 * The team page's record strip (/equipos/pon): "Récord 15-19 · Grupo B 4to · En casa 10-7 · De visita 5-12".
 * Read from the rendered <dt>/<dd> pairs. Null without an overall record.
 */
export function parseBsnRecord(html: string): BsnRecord | null {
  const pairs = new Map<string, string>();
  for (const m of html.matchAll(/<dt\b[^>]*>([^<]+)<\/dt>\s*<dd\b[^>]*>([^<]+)<\/dd>/g)) {
    const key = m[1].trim().normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    if (!pairs.has(key)) pairs.set(key, m[2].trim());
  }
  const wl = (v: string | undefined) => {
    const m = v?.match(/^(\d+)\s*[-–]\s*(\d+)$/);
    return m ? { w: Number(m[1]), l: Number(m[2]) } : null;
  };
  const overall = wl(pairs.get("record"));
  if (!overall) return null;
  const groupKey = [...pairs.keys()].find((k) => /^grupo\s+\S+$/.test(k));
  return {
    ...overall,
    home: wl(pairs.get("en casa")),
    away: wl(pairs.get("de visita")),
    group: groupKey ? { name: `Grupo ${groupKey.split(/\s+/)[1].toUpperCase()}`, place: pairs.get(groupKey)! } : null,
  };
}

/** The franchise page's latest season line: year and games played (from its "W–L" record). */
export function parseBsnTeamSeason(html: string): { year: number; games: number } | null {
  const text = rscText(html);
  const at = text.indexOf('"seasons":[{"year"');
  if (at === -1) return null;
  const rows = sliceJson(text, at + '"seasons":'.length);
  if (!Array.isArray(rows)) return null;
  const latest = (rows as { year?: number; record?: string }[])
    .filter((r) => typeof r.year === "number")
    .sort((a, b) => (b.year ?? 0) - (a.year ?? 0))[0];
  const m = latest?.record?.match(/(\d+)\D+(\d+)/);
  if (!latest?.year || !m) return null;
  return { year: latest.year, games: Number(m[1]) + Number(m[2]) };
}

/**
 * Team per-game averages from the roster's player lines: each player's average × games, summed, over team games.
 * Matches BSN's own team figure (e.g. 92.4 points per game in 2026).
 */
export function bsnTeamAverages(roster: BsnRosterEntry[], teamGames: number) {
  if (!roster.length || teamGames <= 0) return null;
  const total = (k: "ppg" | "rpg" | "apg") => roster.reduce((s, r) => s + (r[k] ?? 0) * (r.games ?? 0), 0);
  return { ppg: one(total("ppg") / teamGames), rpg: one(total("rpg") / teamGames), apg: one(total("apg") / teamGames) };
}

/** The player UUID from a bsnpr.com profile link (or a bare id). */
export function bsnIdFrom(value: string): string | null {
  return value.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i)?.[0].toLowerCase() ?? null;
}

const tokens = (name: string) =>
  name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/["'“”].*?["'“”]/g, " ")
    .split(/[^a-z]+/)
    .filter((t) => t.length > 1);

/** True when a and b differ by at most one letter (substitution, insertion or deletion). */
function nearly(a: string, b: string) {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1 || Math.min(a.length, b.length) < 4) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else {
      i++;
      j++;
    }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

/**
 * Finds a site player on BSN's roster by name. Tolerates accents, middle names and initials,
 * second surnames and one-letter spelling differences ("Vasquez"/"Vázquez", "Janpier"/"Jampier").
 * Same first name and a matching surname; returns null unless exactly one entry fits.
 */
export function matchBsnRoster<T extends { name: string }>(name: string, roster: T[]): T | null {
  const [first, ...rest] = tokens(name);
  if (!first || !rest.length) return null;
  const fits = roster.filter((r) => {
    const [rFirst, ...rRest] = tokens(r.name);
    return Boolean(rFirst) && nearly(first, rFirst) && rest.some((t) => rRest.some((u) => nearly(t, u)));
  });
  return fits.length === 1 ? fits[0] : null;
}

/* ── Games (box scores) ─────────────────────────────────────────────────── */

/** Host of BSN's team logos (allowed in next.config.ts images.remotePatterns). */
export const BSN_LOGO_HOST = "bucketeer-ae1dd3bd-bbd2-4868-9768-9ee97911ae0e.s3.amazonaws.com";

/** A BSN team logo URL, or null if it isn't on the expected host and path. */
export function bsnLogo(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    return u.protocol === "https:" && u.hostname === BSN_LOGO_HOST && u.pathname.startsWith("/public/team-logos/")
      ? u.toString()
      : null;
  } catch {
    return null;
  }
}

/** One box score line (a player's or a team's). Counts are 0 when BSN leaves them out. */
export type BoxLine = {
  min: number | null;
  pts: number;
  reb: number;
  oreb: number;
  dreb: number;
  ast: number;
  stl: number;
  blk: number;
  tov: number;
  pf: number;
  fgm: number;
  fga: number;
  tpm: number;
  tpa: number;
  ftm: number;
  fta: number;
  plusMinus: number | null;
};

export type BsnGamePlayer = {
  id: string | null;
  name: string;
  number: string | null;
  position: string | null;
  /** False for players who didn't get in the game. */
  played: boolean;
  line: BoxLine;
};

export type BsnGameTeam = {
  /** BSN team code, e.g. "PON". */
  code: string;
  /** Full name, e.g. "Santeros de Aguada". */
  name: string;
  /** Short name, e.g. "Santeros". */
  nickname: string;
  logo: string | null;
  score: number;
  /** Points per period, in order (regulation quarters, then overtimes). */
  periods: number[];
  totals: BoxLine & {
    paint: number | null;
    fastBreak: number | null;
    bench: number | null;
    offTurnovers: number | null;
    secondChance: number | null;
    biggestLead: number | null;
  };
  players: BsnGamePlayer[];
};

export type BsnGame = {
  id: string;
  /** Tip-off, ISO 8601. */
  date: string;
  final: boolean;
  venue: string | null;
  /** One entry per period: true for overtime. */
  overtime: boolean[];
  home: BsnGameTeam;
  visitor: BsnGameTeam;
};

type RawBox = Partial<Record<
  | "minutes" | "points" | "reboundsTotal" | "offensiveRebounds" | "defensiveRebounds" | "assists" | "steals" | "blocks"
  | "turnovers" | "foulsPersonal" | "fieldGoalsMade" | "fieldGoalsAttempted" | "threePointersMade"
  | "threePointersAttempted" | "freeThrowsMade" | "freeThrowsAttempted" | "plusMinusPoints" | "pointsInThePaint"
  | "pointsFastBreak" | "pointsFromBench" | "pointsFromTurnover" | "pointsSecondChance" | "biggestLead",
  number | null
>> & { participated?: boolean | null };
type RawTeam = { code?: string; name?: string; nickname?: string; score?: string | number | null };
type RawPeriod = { periodType?: string; homeTeam?: { score?: number | null }; visitorTeam?: { score?: number | null } };
type RawPlayer = {
  player?: { providerId?: string; fullName?: string; name?: string; shirtNumber?: string | null; playingPosition?: string | null };
  boxscore?: RawBox | null;
};
type RawCenter = {
  providerMatchId?: string;
  match?: { startAt?: string; status?: string; uiState?: string; homeTeam?: RawTeam; visitorTeam?: RawTeam; venue?: { name?: string } | null };
  periods?: { periods?: RawPeriod[] } | null;
  teamsBoxscore?: { homeTeamBoxscore?: RawBox | null; visitorTeamBoxscore?: RawBox | null } | null;
  homePlayersBoxscore?: RawPlayer[] | null;
  visitorPlayersBoxscore?: RawPlayer[] | null;
};

const n0 = (n: number | null | undefined) => (typeof n === "number" && Number.isFinite(n) ? n : 0);
const nOrNull = (n: number | null | undefined) => (typeof n === "number" && Number.isFinite(n) ? n : null);

function boxLine(b: RawBox | null | undefined): BoxLine {
  return {
    min: nOrNull(b?.minutes),
    pts: n0(b?.points),
    reb: n0(b?.reboundsTotal),
    oreb: n0(b?.offensiveRebounds),
    dreb: n0(b?.defensiveRebounds),
    ast: n0(b?.assists),
    stl: n0(b?.steals),
    blk: n0(b?.blocks),
    tov: n0(b?.turnovers),
    pf: n0(b?.foulsPersonal),
    fgm: n0(b?.fieldGoalsMade),
    fga: n0(b?.fieldGoalsAttempted),
    tpm: n0(b?.threePointersMade),
    tpa: n0(b?.threePointersAttempted),
    ftm: n0(b?.freeThrowsMade),
    fta: n0(b?.freeThrowsAttempted),
    plusMinus: nOrNull(b?.plusMinusPoints),
  };
}

function gameTeam(
  team: RawTeam | undefined,
  box: RawBox | null | undefined,
  players: RawPlayer[] | null | undefined,
  periods: number[],
  logos: Map<string, string>,
): BsnGameTeam | null {
  if (!team?.code || !team.name) return null;
  const score = Number(team.score);
  return {
    code: team.code,
    name: team.name,
    nickname: team.nickname || team.name,
    logo: logos.get(team.code) ?? null,
    score: Number.isFinite(score) ? score : n0(box?.points),
    periods,
    totals: {
      ...boxLine(box),
      paint: nOrNull(box?.pointsInThePaint),
      fastBreak: nOrNull(box?.pointsFastBreak),
      bench: nOrNull(box?.pointsFromBench),
      offTurnovers: nOrNull(box?.pointsFromTurnover),
      secondChance: nOrNull(box?.pointsSecondChance),
      biggestLead: nOrNull(box?.biggestLead),
    },
    players: (players ?? []).flatMap((p) => {
      const name = p.player?.fullName || p.player?.name;
      if (!name) return [];
      const line = boxLine(p.boxscore);
      return [
        {
          id: bsnIdFrom(p.player?.providerId ?? ""),
          name,
          number: p.player?.shirtNumber ?? null,
          position: p.player?.playingPosition ?? null,
          played: p.boxscore?.participated ?? (line.min ?? 0) > 0,
          line,
        },
      ];
    }),
  };
}

/** Reads a game (score by period, team totals, every player's line) from its bsnpr.com /partidos page. */
export function parseBsnGame(html: string): BsnGame | null {
  const text = rscText(html);
  const at = text.indexOf('"initialData":{"__typename":"MatchCenterType"');
  if (at === -1) return null;
  const data = sliceJson(text, at + '"initialData":'.length) as RawCenter | null;
  const m = data?.match;
  const id = bsnIdFrom(data?.providerMatchId ?? "");
  const when = m?.startAt ? new Date(m.startAt.replace(" ", "T")) : null;
  if (!data || !m || !id || !when || Number.isNaN(when.getTime())) return null;

  const logos = new Map<string, string>();
  for (const l of text.matchAll(/\{"code":"([A-Z]{2,4})","logoUrl":"([^"]+)"/g)) {
    const url = bsnLogo(l[2]);
    if (url && !logos.has(l[1])) logos.set(l[1], url);
  }
  const periods = data.periods?.periods ?? [];
  const home = gameTeam(m.homeTeam, data.teamsBoxscore?.homeTeamBoxscore, data.homePlayersBoxscore, periods.map((p) => n0(p.homeTeam?.score)), logos);
  const visitor = gameTeam(m.visitorTeam, data.teamsBoxscore?.visitorTeamBoxscore, data.visitorPlayersBoxscore, periods.map((p) => n0(p.visitorTeam?.score)), logos);
  if (!home || !visitor) return null;
  return {
    id,
    date: when.toISOString(),
    final: m.status === "COMPLETE" || m.uiState === "final",
    venue: fixPlaceName(m.venue?.name || null),
    overtime: periods.map((p) => (p.periodType ?? "REGULAR") !== "REGULAR"),
    home,
    visitor,
  };
}

/** Game ids from a team page's "Últimos resultados" strip, newest first. */
export function parseBsnRecentGames(html: string): string[] {
  const ids = [...rscText(html).matchAll(/"recent-calendar-([0-9a-f-]{36})"/g)].map((m) => m[1].toLowerCase());
  return [...new Set(ids)];
}

/** BSN code of the Leones. */
export const LEONES_CODE = "PON";

/** The game from the Leones' side: us, them, home or away, result. Null if the Leones didn't play in it. */
export function leonesView(game: BsnGame) {
  const home = game.home.code === LEONES_CODE;
  if (!home && game.visitor.code !== LEONES_CODE) return null;
  const us = home ? game.home : game.visitor;
  const them = home ? game.visitor : game.home;
  return { home, us, them, result: game.final ? (us.score > them.score ? ("W" as const) : ("L" as const)) : null };
}

export type GameLeader = { key: "pts" | "reb" | "ast"; player: BsnGamePlayer };

/** A team's top scorer, rebounder and passer in one game (first listed wins ties; skipped when nobody has any). */
export function gameLeaders(team: BsnGameTeam): GameLeader[] {
  return (["pts", "reb", "ast"] as const).flatMap((key) => {
    const best = team.players.reduce<BsnGamePlayer | null>((a, p) => (p.line[key] > (a?.line[key] ?? 0) ? p : a), null);
    return best ? [{ key, player: best }] : [];
  });
}

// ── Season stats from BSN's GraphQL API (the "Estadísticas" tab of bsnpr.com/equipos/pon) ──

/** Team per-game numbers for the season; percentages are 0–100 with one decimal (50.1 = 50.1%). */
export type BsnTeamSeasonStats = {
  ppg: number | null;
  rpg: number | null;
  apg: number | null;
  spg: number | null;
  bpg: number | null;
  tov: number | null;
  fgPct: number | null;
  tpPct: number | null;
  ftPct: number | null;
  paint: number | null;
  secondChance: number | null;
  bench: number | null;
};

/** One player's season with the Leones (games played for the team only; traded players included). */
export type BsnPlayerLine = {
  id: string;
  name: string;
  number: number | null;
  photo: string | null;
  games: number;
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

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
const tenth = (v: unknown) => {
  const n = num(v);
  return n == null ? null : Math.round(n * 10) / 10;
};
/** BSN sends shares (0.500657); we show percentages (50.1). */
const percent = (v: unknown) => {
  const n = num(v);
  return n == null ? null : Math.round(n * 1000) / 10;
};
const field = (o: unknown, key: string): unknown => (o && typeof o === "object" ? (o as Record<string, unknown>)[key] : undefined);

/** `getTeamStats` response → team per-game numbers. Null when the response has no season stats. */
export function parseBsnTeamSeasonStats(json: unknown): BsnTeamSeasonStats | null {
  const s = field(field(field(json, "data"), "team"), "seasonStats");
  if (!s || typeof s !== "object") return null;
  return {
    ppg: tenth(field(s, "pointsAverage")),
    rpg: tenth(field(s, "reboundsTotalAverage")),
    apg: tenth(field(s, "assistsAverage")),
    spg: tenth(field(s, "stealsAverage")),
    bpg: tenth(field(s, "blocksAverage")),
    tov: tenth(field(s, "turnoversAverage")),
    fgPct: percent(field(s, "fieldGoalsPercentage")),
    tpPct: percent(field(s, "threePointersPercentage")),
    ftPct: percent(field(s, "freeThrowsPercentage")),
    paint: tenth(field(s, "pointsInThePaintAverage")),
    secondChance: tenth(field(s, "pointsSecondChanceAverage")),
    bench: tenth(field(s, "pointsFromBenchAverage")),
  };
}

/** `teamPlayersStatsConnection` response → one line per player who played, best scorer first. */
export function parseBsnPlayerLines(json: unknown): BsnPlayerLine[] {
  const edges = field(field(field(json, "data"), "teamPlayersStatsConnection"), "edges");
  if (!Array.isArray(edges)) return [];
  const lines = edges.flatMap((edge): BsnPlayerLine[] => {
    const node = field(edge, "node");
    const s = field(node, "stats");
    const id = bsnIdFrom(String(field(node, "providerId") ?? ""));
    const name = field(node, "name");
    const games = num(field(s, "games")) ?? 0;
    if (!id || typeof name !== "string" || !games) return [];
    const minutes = num(field(s, "minutes"));
    const jersey = Number.parseInt(String(field(field(node, "seasonRoster"), "jerseyNumber") ?? ""), 10);
    return [
      {
        id,
        name,
        number: Number.isFinite(jersey) ? jersey : null,
        photo: bsnPhoto(field(node, "avatarUrl") as string | null),
        games,
        mpg: minutes == null ? null : Math.round((minutes / games) * 10) / 10,
        ppg: tenth(field(s, "pointsAvg")),
        rpg: tenth(field(s, "reboundsTotalAvg")),
        apg: tenth(field(s, "assistsAvg")),
        spg: tenth(field(s, "stealsAvg")),
        bpg: tenth(field(s, "blocksAvg")),
        fgPct: percent(field(s, "fieldGoalsPercentage")),
        tpPct: percent(field(s, "threePointersPercentage")),
        ftPct: percent(field(s, "freeThrowsPercentage")),
      },
    ];
  });
  return lines.sort((a, b) => (b.ppg ?? -1) - (a.ppg ?? -1));
}

// ── Season schedule: BSN's GraphQL `matches` (the team page's Calendario tab) ──

export type BsnScheduleGame = {
  id: string;
  /** Tip-off, ISO 8601. */
  date: string;
  final: boolean;
  home: { code: string; nickname: string; score: number | null };
  visitor: { code: string; nickname: string; score: number | null };
  venue: string | null;
  broadcast: string | null;
  /** "Serie regular", "Cuartos de final · Juego 3", "Final de la Conferencia B · Juego 6"… */
  phase: string;
};

type RawScheduleTeam = { code?: string; nickname?: string; score?: number | string | null } | null;
type RawScheduleMatch = {
  providerId?: string;
  startAt?: string;
  status?: string;
  homeTeam?: RawScheduleTeam;
  visitorTeam?: RawScheduleTeam;
  venue?: { name?: string } | null;
  broadcastPlatforms?: string[] | null;
  isFinals?: boolean | null;
  gameNumber?: number | null;
  series?: { name?: string | null } | null;
};

/** BSN's series name in Spanish words ("4tos B2" → "Cuartos de final", "Final Conferencia B" → "Final de la Conferencia B"). */
export function bsnPhase(isFinals: boolean | null | undefined, series: string | null | undefined, gameNumber: number | null | undefined): string {
  if (!isFinals) return "Serie regular";
  const s = (series ?? "").trim();
  const round = /^4tos|cuartos/i.test(s)
    ? "Cuartos de final"
    : /semi/i.test(s)
      ? "Semifinal"
      : /^final\s+conferencia\s+(\S+)/i.test(s)
        ? `Final de la Conferencia ${s.match(/^final\s+conferencia\s+(\S+)/i)![1].toUpperCase()}`
        : /final/i.test(s)
          ? "Serie final"
          : "Postemporada";
  return gameNumber ? `${round} · Juego ${gameNumber}` : round;
}

const PLATFORMS: Record<string, string> = { BSN_APP: "App del BSN", BSN_WEB: "bsnpr.com", YOUTUBE: "YouTube", TV: "TV" };

/** BSN's platform codes as names ("BSN_APP, YOUTUBE" → "App del BSN, YouTube"). Unknown codes are title-cased. */
export function bsnBroadcast(codes: string[] | null | undefined): string | null {
  const names = (codes ?? [])
    .filter(Boolean)
    .map((c) => PLATFORMS[c] ?? c.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (x) => x.toUpperCase()));
  return [...new Set(names)].join(", ") || null;
}

/** BSN sends scores as text ("89"); null when there's no score yet. */
function scoreOf(v: number | string | null | undefined): number | null {
  const n = typeof v === "string" && v.trim() !== "" ? Number(v) : v;
  return typeof n === "number" && Number.isFinite(n) ? n : null;
}

/** The Leones' games from a `matches` response, oldest first. Cancelled games and malformed rows are skipped. */
export function parseBsnSchedule(json: unknown): BsnScheduleGame[] {
  const matches = (json as { data?: { matches?: RawScheduleMatch[] | null } } | null)?.data?.matches;
  if (!Array.isArray(matches)) return [];
  const team = (t: RawScheduleTeam) =>
    t?.code ? { code: t.code, nickname: t.nickname || t.code, score: scoreOf(t.score) } : null;
  const games: BsnScheduleGame[] = [];
  for (const m of matches) {
    const id = bsnIdFrom(m.providerId ?? "");
    const when = m.startAt ? new Date(m.startAt.replace(" ", "T")) : null;
    const home = team(m.homeTeam ?? null);
    const visitor = team(m.visitorTeam ?? null);
    if (!id || !when || Number.isNaN(when.getTime()) || !home || !visitor) continue;
    if (/cancel/i.test(m.status ?? "")) continue;
    if (home.code !== LEONES_CODE && visitor.code !== LEONES_CODE) continue;
    const final = m.status === "COMPLETE" && home.score != null && visitor.score != null;
    games.push({
      id,
      date: when.toISOString(),
      final,
      home,
      visitor,
      venue: fixPlaceName(m.venue?.name || null),
      broadcast: bsnBroadcast(m.broadcastPlatforms),
      phase: bsnPhase(m.isFinals, m.series?.name, m.gameNumber),
    });
  }
  return games.sort((a, b) => a.date.localeCompare(b.date));
}

export type BsnStandingsTable = {
  name: string;
  /** In BSN's order, ties already broken. */
  rows: { code: string; nickname: string; w: number; l: number }[];
};

/**
 * The regular-season standings on /posiciones: one table per group (two in 2026, a single one from 2027).
 * Empty unless every row is complete and the Leones are in it, so a half-read page never reaches the site.
 */
export function parseBsnStandings(html: string): BsnStandingsTable[] {
  const text = rscText(html);
  const key = '"groups":';
  for (let at = text.indexOf(key); at !== -1; at = text.indexOf(key, at + key.length)) {
    const groups = sliceJson(text, at + key.length);
    if (!Array.isArray(groups)) continue;
    const tables: BsnStandingsTable[] = [];
    let complete = true;
    for (const g of groups as { name?: string | null; rows?: { team?: { code?: string; nick?: string }; won?: number; lost?: number }[] }[]) {
      if (!Array.isArray(g?.rows)) {
        complete = false;
        break;
      }
      const rows = g.rows.flatMap((r) =>
        r?.team?.code && r.team.nick && Number.isInteger(r.won) && Number.isInteger(r.lost)
          ? [{ code: r.team.code, nickname: r.team.nick, w: r.won!, l: r.lost! }]
          : [],
      );
      if (rows.length !== g.rows.length) complete = false;
      if (rows.length) tables.push({ name: g.name ?? "", rows });
    }
    if (complete && tables.some((t) => t.rows.some((r) => r.code === LEONES_CODE))) return tables;
  }
  return [];
}
