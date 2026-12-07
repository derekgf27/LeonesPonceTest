import { describe, expect, it } from "vitest";
import { isOffseason, seasonState } from "./offseason";
import type { Game } from "./types";

const now = new Date("2026-12-07T12:00:00-04:00").getTime();
const lastGame = (date: string) => [{ date }];

describe("isOffseason", () => {
  it("is the offseason with nothing scheduled and the last game months ago", () => {
    expect(isOffseason(null, lastGame("2026-08-04T20:00:00-04:00"), now)).toBe(true);
  });
  it("is the offseason with no games at all", () => {
    expect(isOffseason(null, [], now)).toBe(true);
  });
  it("keeps showing a game played in the last two weeks", () => {
    expect(isOffseason(null, lastGame("2026-11-30T20:00:00-04:00"), now)).toBe(false);
  });
  it("is never the offseason when a game is scheduled", () => {
    expect(isOffseason({ id: "g1" } as Game, lastGame("2026-08-04T20:00:00-04:00"), now)).toBe(false);
  });
});

describe("seasonState", () => {
  const game = (id: string, date: string, played: boolean) =>
    ({ id, date, home: true, leonesScore: played ? 90 : null, opponentScore: played ? 80 : null }) as Game;

  it("names last season and flags the offseason once the schedule is over", () => {
    expect(seasonState([game("a", "2026-08-04T20:00:00-04:00", true)], [], now)).toEqual({ offseason: true, season: 2026 });
  });
  it("is in season while a game is scheduled", () => {
    expect(seasonState([game("a", "2026-12-20T20:00:00-04:00", false)], [], now)).toEqual({ offseason: false, season: 2026 });
  });
  it("uses BSN results when the Panel has no scores", () => {
    expect(seasonState([], [{ date: "2026-12-01T20:00:00-04:00" }], now)).toEqual({ offseason: false, season: 2026 });
  });
  it("has no season without games", () => {
    expect(seasonState([], [], now)).toEqual({ offseason: true, season: null });
  });
});
