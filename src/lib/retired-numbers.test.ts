import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { RETIRED_NUMBERS } from "@/content/retired-numbers";
import { legendSeasons } from "@/content/legend-seasons";
import { franchiseTop25 } from "@/content/franchise-ranks";
import { fmtDate, isJerseyNumber, paragraphs, ranksFor, seasonsFor, sortRetired, splitName, titlesFor, yearRanges } from "@/lib/retired-numbers";

describe("isJerseyNumber", () => {
  it("takes 0, 00 and 1–99 as printed", () => {
    for (const n of ["0", "00", "7", "14", "99"]) expect(isJerseyNumber(n)).toBe(true);
    for (const n of ["", "07", "100", "-1", "1.5", "#7"]) expect(isJerseyNumber(n)).toBe(false);
  });
});

describe("sortRetired", () => {
  it("orders by the year retired, unknown last, then by number with 00 before 0", () => {
    const list = [
      { number: "14", retiredYear: 2010 },
      { number: "5", retiredYear: null },
      { number: "0", retiredYear: 1990 },
      { number: "00", retiredYear: 1990 },
    ];
    expect(sortRetired(list).map((r) => r.number)).toEqual(["00", "0", "14", "5"]);
  });
});

const stats = { seasons: null, games: null, points: null, rebounds: null, assists: null, threes: null, mvps: null };

describe("a legend's titles and franchise ranks", () => {
  it("finds the player in the club's lists, ignoring accents and nicknames", () => {
    expect(ranksFor({ ...stats, name: "Javier Antonio Colon", fullName: null, points: 6849 }).points).toEqual({ rank: 1, tied: false });
    expect(ranksFor({ ...stats, name: "Nadie Conocido", fullName: null, points: 6849 })).toEqual({});
    expect(titlesFor("Nadie Conocido")).toEqual([]);
  });
  it("splits a bio into paragraphs", () => {
    expect(paragraphs("Uno.\n\nDos.\nTres.")).toEqual(["Uno.", "Dos.", "Tres."]);
    expect(paragraphs(null)).toEqual([]);
  });
});

describe("years with the Leones", () => {
  it("splits several stints", () => {
    expect(yearRanges("2001–2007, 2009–2010")).toEqual(["2001–2007", "2009–2010"]);
  });
});

describe("the card's name and dates", () => {
  it("puts the last word big", () => {
    expect(splitName("Bobby Joe Hatton")).toEqual(["Bobby Joe", "Hatton"]);
    expect(splitName("Pachín")).toEqual(["", "Pachín"]);
  });
  it("writes the date in each language without shifting the day", () => {
    expect(fmtDate("1948-05-17", "es")).toBe("17 de mayo de 1948");
    expect(fmtDate("1948-05-17", "en")).toBe("May 17, 1948");
  });
});

describe("the legends ownership confirmed", () => {
  it("finds their titles under the known name or the full name", () => {
    expect(titlesFor("Juan Pachín Vicéns")).toEqual([1952, 1954, 1960, 1961, 1964, 1965, 1966]);
    expect(titlesFor("Joe Hatton", "José Hatton Gotay")).toEqual([1966]);
    expect(titlesFor("Bobby Joe Hatton", "Roberto José Hatton Negrón")).toEqual([2002, 2004]);
  });
  it("doesn't mix up father and son, or Pachín with his brother Coco", () => {
    expect(titlesFor("Bobby Joe Hatton")).not.toContain(1966);
    expect(titlesFor('Juan "Coco" Vicens')).toEqual([1961]);
  });
  it("ranks Bobby Joe, who is Roberto José Hatton in the BSN archive, and only shows top-10 places", () => {
    const ranks = ranksFor({ ...stats, name: "Bobby Joe Hatton", fullName: null, seasons: 9, points: 3180, assists: 1201 });
    expect(ranks).toEqual({ assists: { rank: 2, tied: false } }); // points 11th and seasons 17th are left out
  });
  it("marks a tie", () => {
    expect(ranksFor({ ...stats, name: "Michael Vicens", fullName: null, seasons: 14 }).seasons).toEqual({ rank: 5, tied: true });
  });
  it("gives no rank when the card's total isn't the archive's (Pachín's club totals include pre-1956 seasons)", () => {
    expect(ranksFor({ ...stats, name: "Juan Pachín Vicéns", fullName: null, seasons: 17, points: 5102 })).toEqual({});
  });
  it("keeps every top-25 list sorted, with at least 25 players", () => {
    for (const rows of Object.values(franchiseTop25)) {
      expect(rows.length).toBeGreaterThanOrEqual(25);
      expect(rows.map((r) => r.value)).toEqual([...rows.map((r) => r.value)].sort((a, b) => b - a));
    }
  });
});

describe("season-by-season stats from the club's workbook", () => {
  it("adds up: points = 2×2P + 3×3P + TL wherever the free throws are known", () => {
    for (const l of legendSeasons)
      for (const s of l.seasons) {
        expect(s.fg2m).toBeLessThanOrEqual(s.fg2a);
        if (s.ftm != null) expect(2 * s.fg2m + 3 * (s.fg3m ?? 0) + s.ftm, `${l.name} ${s.year}`).toBe(s.pts);
      }
  });
  it("matches the Ponce totals on the card", () => {
    const ponce = seasonsFor("Bobby Joe Hatton").filter((s) => s.team === "Leones de Ponce");
    expect(ponce.length).toBe(9);
    expect(ponce.reduce((n, s) => n + s.pts, 0)).toBe(3180);
    expect(ponce.reduce((n, s) => n + s.ast, 0)).toBe(1201);
    expect(seasonsFor("Joe Hatton").reduce((n, s) => n + s.pts, 0)).toBe(3796);
    expect(seasonsFor("Juan Pachín Vicéns")).toEqual([]);
  });
});

describe("the legends file (src/content/retired-numbers.ts)", () => {
  it("has valid, unique jersey numbers and ids", () => {
    for (const r of RETIRED_NUMBERS) expect(isJerseyNumber(r.number), r.number).toBe(true);
    expect(new Set(RETIRED_NUMBERS.map((r) => r.number)).size).toBe(RETIRED_NUMBERS.length);
    expect(new Set(RETIRED_NUMBERS.map((r) => r.id)).size).toBe(RETIRED_NUMBERS.length);
  });
  it("writes years as ranges, dates as YYYY-MM-DD, height as feet and inches", () => {
    for (const r of RETIRED_NUMBERS) {
      for (const y of yearRanges(r.years ?? "")) expect(y, r.name).toMatch(/^\d{4}(–(\d{4}|hoy))?$/);
      for (const d of [r.born, r.died]) if (d) expect(d, r.name).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      if (r.born && r.died) expect(r.died > r.born, r.name).toBe(true);
      if (r.height) expect(r.height, r.name).toMatch(/^[4-7]'(\d|1[01])"$/);
      if (r.weight != null) expect(r.weight, r.name).toBeGreaterThan(100);
      if (r.photo) expect(existsSync(`public${r.photo}`), r.photo).toBe(true);
    }
  });
});
