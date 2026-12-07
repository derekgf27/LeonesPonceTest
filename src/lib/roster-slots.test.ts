import { describe, expect, it } from "vitest";
import { championshipRosters } from "@/content/championship-rosters";
import { playerKey, rosterSlots } from "./roster-slots";

describe("playerKey", () => {
  it("matches spelling variants of the same player", () => {
    expect(playerKey('Juan "Pachin" Vicens')).toBe(playerKey('Juan "Pachín" Vicens'));
    expect(playerKey("Carlos G. Sotomayor")).toBe(playerKey("Carlos Sotomayor"));
    expect(playerKey("Manuel de Jesús")).toBe(playerKey("Manuel De Jesús"));
    expect(playerKey('José A. "Toño" Morales')).toBe(playerKey("Antonio Morales"));
  });

  it("keeps different players apart", () => {
    expect(playerKey('Juan "Coco" Vicens')).not.toBe(playerKey('Juan "Pachín" Vicens'));
    expect(playerKey("Joe Hatton")).not.toBe(playerKey("Bobby Joe Hatton"));
    expect(playerKey("Francisco León Jr")).not.toBe(playerKey("Francisco León"));
  });
});

describe("rosterSlots", () => {
  it("keeps a returning player in the cell he had in his previous title", () => {
    const slots = rosterSlots([
      { year: 2014, players: ["A", "B", "C"] },
      { year: 2015, players: ["D", "C", "E", "A"] },
    ]);
    expect(slots.get(2015)).toEqual(["A", "D", "C", "E"]);
  });

  it("leaves an empty cell rather than moving a returning player", () => {
    const slots = rosterSlots([
      { year: 1, players: ["A", "B", "C"] },
      { year: 2, players: ["C"] },
    ]);
    expect(slots.get(2)).toEqual([null, null, "C"]);
  });

  it("places every player of every real roster exactly once, and repeat champions consistently", () => {
    const all = rosterSlots(championshipRosters);
    const cell = new Map<string, number>();
    for (const { year, players } of championshipRosters) {
      const slots = all.get(year)!;
      expect(slots.filter(Boolean).sort()).toEqual([...players].sort());
      slots.forEach((p, i) => {
        if (!p) return;
        const prev = cell.get(playerKey(p));
        if (prev !== undefined) expect(i, `${p} ${year}`).toBe(prev);
        cell.set(playerKey(p), i);
      });
    }
  });
});
