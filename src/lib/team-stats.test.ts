import { describe, expect, it } from "vitest";
import type { Game, Player } from "@/lib/types";
import { teamLeaders, teamStats } from "./team-stats";

const game = (
  date: string,
  us: number | null,
  them: number | null,
  home = true,
): Game => ({
  id: date,
  date,
  opponent: { slug: "x", name: "X", logo: null },
  home,
  venue: null,
  phase: null,
  leonesScore: us,
  opponentScore: them,
  ticketUrl: null,
  broadcast: null,
  recapSlug: null,
});

describe("teamStats", () => {
  it("is null before any result", () => {
    expect(teamStats([game("2026-04-01", null, null)])).toBeNull();
  });

  it("averages finished games (schedule fallback)", () => {
    expect(
      teamStats([
        game("2026-04-03", 100, 90, false),
        game("2026-04-01", 80, 88),
        game("2025-04-05", 95, 94),
        game("2026-04-09", null, null),
      ]),
    ).toEqual({
      played: 3,
      ppg: 91.7,
      rpg: null,
      apg: null,
      oppPpg: 90.7,
      season: "2026",
      more: null,
    });
  });
});

describe("teamLeaders", () => {
  const p = (name: string, stats: Player["stats"]) =>
    ({ name, stats }) as Player;
  it("picks the best per category and leaves empty ones blank", () => {
    const leaders = teamLeaders([
      p("A", { ppg: 20, rpg: 5, apg: null }),
      p("B", { ppg: 15, rpg: 9, apg: null }),
      p("C", null),
    ]);
    expect(
      leaders.map((l) => [l.key, l.player?.name ?? null, l.value]),
    ).toEqual([
      ["ppg", "A", 20],
      ["rpg", "B", 9],
      ["apg", null, null],
    ]);
  });
});
