import { describe, expect, it } from "vitest";
import { inquiryEmail, looksAutomated, parseInquiry } from "./inquiries";

const form = (fields: Record<string, string | string[]>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) for (const x of [v].flat()) f.append(k, x);
  return f;
};

const sponsor = (over: Record<string, string | string[]> = {}) =>
  form({ kind: "sponsor", name: "  Ana   Rivera ", company: "Café Ponce", email: "Ana@Example.com", locale: "es", ...over });

describe("parseInquiry", () => {
  it("reads a sponsor request, keeping only known interests", () => {
    const r = parseInquiry(sponsor({ interests: ["tv", "cancha", "tv", "hack"], wantsDeck: "on", phone: "787-555-0101", message: "Hola\r\n\r\n\r\n\r\nGracias" }));
    expect(r).toEqual({
      ok: true,
      inquiry: {
        kind: "sponsor",
        name: "Ana Rivera",
        company: "Café Ponce",
        email: "ana@example.com",
        phone: "787-555-0101",
        message: "Hola\n\nGracias",
        locale: "es",
        interests: ["tv", "cancha"],
        wantsDeck: true,
      },
    });
  });

  it("reads a season-ticket request", () => {
    const r = parseInquiry(form({ kind: "season", name: "Luis", email: "luis@example.com", seats: "4", locale: "en" }));
    expect(r).toEqual({ ok: true, inquiry: { kind: "season", name: "Luis", email: "luis@example.com", phone: null, message: null, locale: "en", seats: 4 } });
  });

  it("reports the first missing or wrong field", () => {
    expect(parseInquiry(sponsor({ name: " " }))).toEqual({ ok: false, error: "name" });
    expect(parseInquiry(sponsor({ company: "" }))).toEqual({ ok: false, error: "company" });
    expect(parseInquiry(sponsor({ email: "ana@" }))).toEqual({ ok: false, error: "email" });
    expect(parseInquiry(form({ kind: "season", name: "Luis", email: "l@x.co", seats: "0" }))).toEqual({ ok: false, error: "seats" });
    expect(parseInquiry(form({ kind: "season", name: "Luis", email: "l@x.co", seats: "2.5" }))).toEqual({ ok: false, error: "seats" });
    expect(parseInquiry(form({ kind: "other", name: "Luis", email: "l@x.co" }))).toEqual({ ok: false, error: "kind" });
  });

  it("cuts long fields", () => {
    const r = parseInquiry(sponsor({ name: "x".repeat(500), message: "y".repeat(5000) }));
    expect(r.ok && [r.inquiry.name.length, r.inquiry.message?.length]).toEqual([120, 2000]);
  });
});

describe("looksAutomated", () => {
  const now = 1_000_000;
  it("flags the honeypot and instant submissions", () => {
    expect(looksAutomated(form({ website: "spam.example", started: String(now - 60_000) }), now)).toBe(true);
    expect(looksAutomated(form({ started: String(now - 500) }), now)).toBe(true);
    expect(looksAutomated(form({ started: "" }), now)).toBe(true);
    expect(looksAutomated(form({ started: String(now - 30_000) }), now)).toBe(false);
  });
});

describe("inquiryEmail", () => {
  it("writes a Spanish summary for staff", () => {
    const r = parseInquiry(sponsor({ interests: ["uniformes"], wantsDeck: "on" }));
    if (!r.ok) throw new Error("expected ok");
    const { subject, text } = inquiryEmail(r.inquiry);
    expect(subject).toBe("Auspicio: Café Ponce (Ana Rivera)");
    expect(text).toContain("Le interesa: Uniformes");
    expect(text).toContain("Pide la presentación 2027: Sí");
  });
});
