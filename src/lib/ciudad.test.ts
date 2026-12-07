import { describe, expect, it } from "vitest";
import {
  bannerSway,
  discountPercent,
  gameResult,
  leonesTable,
  pickFrontPage,
  rafterKeyTarget,
} from "./ciudad";
import type { Game, PostSummary, StandingsTable } from "./types";

const post = (slug: string, featured = false): PostSummary => ({
  slug,
  title: slug,
  date: "2026-01-01T00:00:00-04:00",
  category: "juegos",
  excerpt: "",
  image: null,
  imageAlt: null,
  featured,
  playerSlugs: [],
});

const game = (leonesScore: number | null, opponentScore: number | null): Game => ({
  id: "g",
  date: "2026-01-01T20:00:00-04:00",
  opponent: { slug: "mets", name: "Mets", logo: null },
  home: true,
  venue: null,
  phase: null,
  leonesScore,
  opponentScore,
  ticketUrl: null,
  broadcast: null,
  recapSlug: null,
});

describe("pickFrontPage", () => {
  it("leads with the featured post and excludes it from columns", () => {
    const posts = [post("a"), post("b", true), post("c")];
    const { featured, secondary } = pickFrontPage(posts);
    expect(featured?.slug).toBe("b");
    expect(secondary.map((p) => p.slug)).toEqual(["a", "c"]);
  });
  it("falls back to the newest post and caps the columns", () => {
    const posts = ["a", "b", "c", "d", "e", "f"].map((s) => post(s));
    const { featured, secondary } = pickFrontPage(posts, 3);
    expect(featured?.slug).toBe("a");
    expect(secondary).toHaveLength(3);
  });
  it("returns an empty front page for no posts", () => {
    expect(pickFrontPage([])).toEqual({ featured: null, secondary: [] });
  });
});

describe("gameResult", () => {
  it("scores wins, losses and unplayed games", () => {
    expect(gameResult(game(90, 80))).toBe("W");
    expect(gameResult(game(70, 80))).toBe("L");
    expect(gameResult(game(null, null))).toBeNull();
  });
});

describe("leonesTable", () => {
  const row = (slug: string) => ({ team: { slug, name: slug, logo: null }, w: 1, l: 1, diff: 0 });
  it("prefers the table that contains the Leones", () => {
    const tables: StandingsTable[] = [
      { name: "A", rows: [row("mets")] },
      { name: "B", rows: [row("leones")] },
    ];
    expect(leonesTable(tables)?.name).toBe("B");
  });
  it("falls back to the first non-empty table, or null", () => {
    expect(leonesTable([{ name: "E", rows: [] }, { name: "A", rows: [row("mets")] }])?.name).toBe("A");
    expect(leonesTable([])).toBeNull();
  });
});

describe("discountPercent", () => {
  it("computes real markdowns only", () => {
    expect(discountPercent(30, 60)).toBe(50);
    expect(discountPercent(60, 60)).toBeNull();
    expect(discountPercent(60, null)).toBeNull();
    expect(discountPercent(null, 60)).toBeNull();
  });
});

describe("bannerSway", () => {
  it("alternates direction and staggers delay", () => {
    expect(bannerSway(0).angle).toBeGreaterThan(0);
    expect(bannerSway(1).angle).toBeLessThan(0);
    expect(bannerSway(3).delay).toBeGreaterThan(bannerSway(2).delay);
  });
});


describe("rafterKeyTarget", () => {
  it("wraps arrows and handles Home/End", () => {
    expect(rafterKeyTarget("ArrowRight", 13, 14)).toBe(0);
    expect(rafterKeyTarget("ArrowLeft", 0, 14)).toBe(13);
    expect(rafterKeyTarget("Home", 7, 14)).toBe(0);
    expect(rafterKeyTarget("End", 2, 14)).toBe(13);
    expect(rafterKeyTarget("Enter", 2, 14)).toBeNull();
  });
});

describe("championship records", () => {
  it("cover every championship year", async () => {
    const { championships } = await import("@/content/site");
    const { championshipRecords } = await import("@/content/championships");
    const years = new Set(championshipRecords.map((r) => r.year));
    for (const y of championships) expect(years.has(y)).toBe(true);
  });
});

describe("championship rosters", () => {
  it("cover every championship year with unique names", async () => {
    const { championships } = await import("@/content/site");
    const { championshipRosters } = await import("@/content/championship-rosters");
    for (const year of championships) {
      const roster = championshipRosters.find((r) => r.year === year);
      expect(roster, `roster ${year}`).toBeDefined();
      expect(roster!.players.length).toBeGreaterThan(0);
      expect(new Set(roster!.players).size).toBe(roster!.players.length);
    }
  });
});
