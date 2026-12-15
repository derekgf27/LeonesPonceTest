/**
 * Retired numbers: the types and pure helpers that client components (the legend card and the wall) can use
 * without pulling the club's rosters and records into the browser. Server-side matching is in retired-numbers.ts.
 */

import type { POSITIONS } from "@/lib/positions";

/** A legend's career numbers with the Leones (not the whole BSN career). */
export const RETIRED_STATS = [
  { key: "seasons", es: "Temporadas", en: "Seasons" },
  { key: "games", es: "Juegos", en: "Games" },
  { key: "points", es: "Puntos", en: "Points" },
  { key: "rebounds", es: "Rebotes", en: "Rebounds" },
  { key: "assists", es: "Asistencias", en: "Assists" },
  { key: "threes", es: "Triples", en: "3-pointers" },
  { key: "mvps", es: "MVP", en: "MVP" },
] as const;

export type RetiredStatKey = (typeof RETIRED_STATS)[number]["key"];

/**
 * Positions are always in English, like the roster's (POSITIONS); older players are often listed by the broader
 * role, or by two of them.
 */
export type LegendPosition = (typeof POSITIONS)[number] | "Guard" | "Forward" | "Guard / Forward" | "Forward / Center";

export type RetiredNumber = {
  id: string;
  /** As printed on the jersey: "0" and "00" are different numbers. */
  number: string;
  /** The name fans know (on the banner): "Pachín Vicéns". */
  name: string;
  /** Full legal name, when it differs: "Juan Vicéns". */
  fullName: string | null;
  /** "El Jeep". */
  nickname: string | null;
  position: LegendPosition | null;
  /** Feet and inches, as printed: 6'4". */
  height: string | null;
  /** Pounds. */
  weight: number | null;
  /** Years with the Leones: "1966–1976", or several stints: "2001–2007, 2009–2010". */
  years: string | null;
  /** The year the club retired the number. */
  retiredYear: number | null;
  /** YYYY-MM-DD */
  born: string | null;
  died: string | null;
  hometown: string | null;
  photo: string | null;
  /** The photo is a cut-out (no background), so it can stand out of the card's frame. */
  cutout: boolean;
  bio: string | null;
} & Record<RetiredStatKey, number | null>;

/** A stat's place among every Leones player (franchise top 25); `tied` when someone else has the same total. */
export type LegendRank = { rank: number; tied: boolean };

/** A retired number plus what the club's lists say about the player (worked out on the server, see toLegend). */
export type Legend = RetiredNumber & { titles: number[]; ranks: Partial<Record<RetiredStatKey, LegendRank>> };

/** "0", "00" and 1–99, written the way the jersey shows it (no leading zero except "00"). */
export const isJerseyNumber = (s: string) => /^(00|0|[1-9]\d?)$/.test(s);

/** "2001–2007, 2009–2010" → ["2001–2007", "2009–2010"] (one line each on the banner). */
export const yearRanges = (years: string | null) =>
  (years ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

/** The card's name: first names small, last name big. "Bobby Joe Hatton" → ["Bobby Joe", "Hatton"]. */
export function splitName(name: string): [string, string] {
  const words = name.trim().split(/\s+/);
  return words.length < 2 ? ["", name.trim()] : [words.slice(0, -1).join(" "), words[words.length - 1]];
}

/** "1948-05-17" → "17 de mayo de 1948" / "May 17, 1948". */
export function fmtDate(iso: string, lang: "es" | "en") {
  const d = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(lang === "es" ? "es-PR" : "en-US", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

/** Bio text as paragraphs: blank lines (or single line breaks) split them. */
export const paragraphs = (text: string | null) =>
  (text ?? "")
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
