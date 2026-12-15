import { describe, expect, it } from "vitest";
import { bsnBroadcast, bsnPhase, parseBsnSchedule } from "@/lib/bsn-parse";
import { mergeSeasonGames } from "@/lib/season-games";
import type { Game } from "@/lib/types";

const ID1 = "abc08f95-844c-11f1-8184-2d2ac9558a27";
const ID2 = "85f24ee2-0000-11f1-8184-2d2ac9558a27";

const schedule = {
  data: {
    matches: [
      {
        providerId: ID1,
        startAt: "2026-08-05 00:00:00+00:00",
        status: "COMPLETE",
        homeTeam: { code: "PON", nickname: "Leones", score: "89" },
        visitorTeam: { code: "AGU", nickname: "Santeros", score: "95" },
        venue: { name: "Auditorio Juan Pachin Vicens" },
        broadcastPlatforms: ["BSN_APP", "YOUTUBE"],
        isFinals: true,
        gameNumber: 6,
        series: { name: "Final Conferencia B" },
      },
      {
        providerId: ID2,
        startAt: "2026-03-22 00:00:00+00:00",
        status: "COMPLETE",
        homeTeam: { code: "MAY", nickname: "Indios", score: 85 },
        visitorTeam: { code: "PON", nickname: "Leones", score: 89 },
        venue: null,
        isFinals: false,
      },
      { providerId: "not-a-uuid", startAt: "2026-04-01 00:00:00+00:00", homeTeam: { code: "PON" }, visitorTeam: { code: "ARE" } },
    ],
  },
};

describe("parseBsnSchedule", () => {
  it("reads games oldest first, with text scores as numbers", () => {
    const games = parseBsnSchedule(schedule);
    expect(games.map((g) => g.id)).toEqual([ID2, ID1]);
    expect(games[1]).toMatchObject({ final: true, home: { code: "PON", score: 89 }, visitor: { score: 95 } });
    expect(games[1].phase).toBe("Final de la Conferencia B · Juego 6");
    expect(games[0].phase).toBe("Serie regular");
  });
  it("ignores bad input", () => {
    expect(parseBsnSchedule(null)).toEqual([]);
    expect(parseBsnSchedule({ data: { matches: "x" } })).toEqual([]);
  });
});

describe("BSN labels", () => {
  it("names playoff rounds", () => {
    expect(bsnPhase(true, "4tos B2", 3)).toBe("Cuartos de final · Juego 3");
    expect(bsnPhase(true, "Final", 1)).toBe("Serie final · Juego 1");
    expect(bsnPhase(false, null, 2)).toBe("Serie regular");
  });
  it("names broadcast platforms", () => {
    expect(bsnBroadcast(["BSN_APP", "YOUTUBE", "WAPA_TV"])).toBe("App del BSN, YouTube, Wapa Tv");
    expect(bsnBroadcast([])).toBeNull();
  });
});

describe("mergeSeasonGames", () => {
  const teams = [{ slug: "santeros", name: "Santeros", logo: "/s.png" }];
  const panelGame: Game = {
    id: "game-1",
    date: "2026-08-04T23:30:00.000Z",
    opponent: { slug: "santeros", name: "Santeros", logo: "/s.png" },
    home: true,
    venue: "Auditorio Juan Pachín Vicéns",
    phase: null,
    leonesScore: null,
    opponentScore: null,
    ticketUrl: "https://tickets",
    broadcast: "WAPA",
    recapSlug: "cronica",
  };

  it("adds BSN's score and box score to the Panel's game, keeping its id and extras", () => {
    const [, merged] = mergeSeasonGames([panelGame], parseBsnSchedule(schedule), teams);
    expect(merged).toMatchObject({
      id: "game-1",
      leonesScore: 89,
      opponentScore: 95,
      boxScoreId: ID1,
      venue: "Auditorio Juan Pachín Vicéns",
      broadcast: "WAPA",
      recapSlug: "cronica",
      phase: "Final de la Conferencia B · Juego 6",
    });
  });

  it("adds BSN games the Panel doesn't have, with a stand-in team when there's no logo", () => {
    const [first] = mergeSeasonGames([panelGame], parseBsnSchedule(schedule), teams);
    expect(first).toMatchObject({ id: `bsn-${ID2}`, home: false, leonesScore: 89, opponent: { name: "Indios", logo: null } });
  });

  it("keeps only the latest season and falls back to the Panel without BSN", () => {
    const old = { ...panelGame, id: "old", date: "2025-05-01T00:00:00.000Z" };
    expect(mergeSeasonGames([old, panelGame], parseBsnSchedule(schedule), teams).some((g) => g.id === "old")).toBe(false);
    expect(mergeSeasonGames([old, panelGame], [], teams)).toHaveLength(2);
  });

  it("drops a scored Panel game BSN doesn't have (a wrong date would show it twice), keeps upcoming ones", () => {
    const typo = { ...panelGame, id: "typo", date: "2026-03-27T00:00:00.000Z", leonesScore: 89, opponentScore: 85 };
    const later = { ...panelGame, id: "later", date: "2026-09-01T00:00:00.000Z" };
    const ids = mergeSeasonGames([panelGame, typo, later], parseBsnSchedule(schedule), teams).map((g) => g.id);
    expect(ids).toEqual([`bsn-${ID2}`, "game-1", "later"]);
  });
});
