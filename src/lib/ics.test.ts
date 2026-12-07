import { describe, expect, it } from "vitest";
import { gameToIcs, icsDate, icsEscape } from "./ics";

const game = {
  id: "gigantes-vs-leones-2",
  date: "2026-05-06T20:00:21-04:00",
  home: true,
  venue: "Auditorio Juan Pachín Vicéns",
  opponent: { name: "Gigantes" },
};

describe("ics", () => {
  it("formats UTC dates", () => {
    expect(icsDate(Date.UTC(2026, 4, 7, 0, 0, 21))).toBe("20260507T000021Z");
  });

  it("escapes text values", () => {
    expect(icsEscape("a, b; c\\d\ne")).toBe("a\\, b\\; c\\\\d\\ne");
  });

  it("builds a two-hour event with CRLF line endings", () => {
    const ics = gameToIcs(game, { siteUrl: "https://leonesponcebsn.com/", stamp: Date.UTC(2026, 4, 1) });
    expect(ics).toContain("SUMMARY:Leones de Ponce vs Gigantes\r\n");
    expect(ics).toContain("DTSTART:20260507T000021Z\r\n");
    expect(ics).toContain("DTEND:20260507T020021Z\r\n");
    expect(ics).toContain("LOCATION:Auditorio Juan Pachín Vicéns\r\n");
    expect(ics).toContain("URL:https://leonesponcebsn.com/boletos/gigantes-vs-leones-2\r\n");
    expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
  });

  it("uses @ for away games and omits a missing venue", () => {
    const ics = gameToIcs({ ...game, home: false, venue: null }, { siteUrl: "https://x.test", stamp: 0 });
    expect(ics).toContain("SUMMARY:Leones de Ponce @ Gigantes");
    expect(ics).not.toContain("LOCATION:");
  });
});
