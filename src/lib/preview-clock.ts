/**
 * Optional "pretend it's this date" clock for previewing the site mid-season.
 * Set SITE_PREVIEW_NOW (any Date-parsable string, e.g. 2026-05-01T12:00:00-04:00)
 * in .env.local. Unset or invalid → real time. Ignored outside development, so it
 * can never change what a production build shows.
 */
export function parsePreviewNow(raw: string | undefined | null): number | null {
  if (!raw || !raw.trim()) return null;
  const t = Date.parse(raw.trim());
  return Number.isFinite(t) ? t : null;
}

export function previewNow(): number | null {
  if (process.env.NODE_ENV !== "development") return null;
  return parsePreviewNow(process.env.SITE_PREVIEW_NOW);
}
