import { LEONES_CODE, type BsnScheduleGame } from "@/lib/bsn-parse";
import type { Game, Team } from "@/lib/types";

/** Puerto Rico is UTC-4 all year. */
const PR_OFFSET = 4 * 3_600_000;
const prYear = (iso: string) => new Date(new Date(iso).getTime() - PR_OFFSET).getUTCFullYear();
const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();

/** Two games this close together are the same game (BSN and the Panel can differ by a time zone or a typo in the hour). */
const SAME_GAME_MS = 36 * 3_600_000;

/** The Sanity team for a BSN nickname ("Atléticos" ↔ "Atleticos"), or a plain stand-in without a logo. */
export function teamFor(code: string, nickname: string, teams: Team[]): Team {
  return teams.find((t) => fold(t.name) === fold(nickname)) ?? { slug: code.toLowerCase(), name: nickname, logo: null };
}

/**
 * The season's games: BSN's schedule (every game, playoffs included, with final scores and box scores)
 * merged with the games entered in the Panel. A Panel game matched to a BSN game keeps its id, tickets,
 * broadcast and recap; BSN supplies the date, score and box score. Panel games BSN doesn't have yet stay as they are,
 * unless they already have a final score: a played game BSN doesn't list is a Panel typo (usually the wrong date)
 * and would show the game twice.
 * Only the latest season is returned (the newest year either source has games in), so last season stays
 * on the calendar through the offseason until next season's schedule appears.
 */
export function mergeSeasonGames(panel: Game[], bsn: BsnScheduleGame[], teams: Team[]): Game[] {
  if (!bsn.length) return panel;
  const season = Math.max(...[...bsn, ...panel].map((g) => prYear(g.date)));
  const ours = panel.filter((g) => prYear(g.date) === season);
  const used = new Set<string>();

  const merged: Game[] = bsn
    .filter((b) => prYear(b.date) === season)
    .map((b) => {
      const home = b.home.code === LEONES_CODE;
      const us = home ? b.home : b.visitor;
      const them = home ? b.visitor : b.home;
      const at = new Date(b.date).getTime();
      // The Panel's game for this one: the closest unused game within a day and a half, same opponent first.
      const near = ours
        .filter((g) => !used.has(g.id) && Math.abs(new Date(g.date).getTime() - at) < SAME_GAME_MS)
        .sort(
          (x, y) =>
            Number(fold(y.opponent.name) === fold(them.nickname)) - Number(fold(x.opponent.name) === fold(them.nickname)) ||
            Math.abs(new Date(x.date).getTime() - at) - Math.abs(new Date(y.date).getTime() - at),
        );
      const match = near[0] ?? null;
      if (match) used.add(match.id);
      const regular = b.phase === "Serie regular";
      return {
        id: match?.id ?? `bsn-${b.id}`,
        date: b.date,
        opponent: match?.opponent ?? teamFor(them.code, them.nickname, teams),
        home,
        venue: match?.venue ?? b.venue,
        phase: regular ? (match?.phase ?? b.phase) : b.phase,
        leonesScore: b.final ? us.score : (match?.leonesScore ?? null),
        opponentScore: b.final ? them.score : (match?.opponentScore ?? null),
        ticketUrl: match?.ticketUrl ?? null,
        // Only what the Panel entered: BSN lists its own app, site and YouTube on every game, which says nothing.
        broadcast: match?.broadcast ?? null,
        recapSlug: match?.recapSlug ?? null,
        boxScoreId: b.final ? b.id : null,
      };
    });

  const rest = ours.filter((g) => !used.has(g.id) && (g.leonesScore == null || g.opponentScore == null));
  return [...merged, ...rest].sort((a, b) => a.date.localeCompare(b.date));
}
