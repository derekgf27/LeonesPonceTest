/** iCalendar (.ics) export for a single game (RFC 5545). Pure: pass `stamp` for DTSTAMP. */

export type IcsGame = {
  id: string;
  date: string;
  home: boolean;
  venue: string | null;
  opponent: { name: string };
};

const GAME_LENGTH_MS = 2 * 60 * 60 * 1000;

/** UTC basic format: 20260506T000000Z */
export function icsDate(ms: number) {
  return new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

/** Escape TEXT values: backslash, semicolon, comma, newline. */
export function icsEscape(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

export function gameToIcs(game: IcsGame, { siteUrl, stamp }: { siteUrl: string; stamp: number }) {
  const start = new Date(game.date).getTime();
  const summary = `Leones de Ponce ${game.home ? "vs" : "@"} ${game.opponent.name}`;
  const url = `${siteUrl.replace(/\/+$/, "")}/boletos/${encodeURIComponent(game.id)}`;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Leones de Ponce//Calendario//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${icsEscape(game.id)}@leonesponcebsn.com`,
    `DTSTAMP:${icsDate(stamp)}`,
    `DTSTART:${icsDate(start)}`,
    `DTEND:${icsDate(start + GAME_LENGTH_MS)}`,
    `SUMMARY:${icsEscape(summary)}`,
    game.venue ? `LOCATION:${icsEscape(game.venue)}` : null,
    `DESCRIPTION:${icsEscape(`Boletos: ${url}`)}`,
    `URL:${url}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].filter((l): l is string => l != null);
  return lines.join("\r\n") + "\r\n";
}
