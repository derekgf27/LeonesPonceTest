/** Default picture for links shared on social media (1200×630), used when a page has no photo of its own. */
export const SHARE_IMAGE = { url: "/brand/og-leones.png", width: 1200, height: 630, alt: "Leones de Ponce" };

/**
 * A photo as a link-preview picture. Sanity photos are served at 1200×630 JPEG: full-size uploads can be
 * several MB, and WhatsApp skips preview images that large. The whole image is kept (never cropped):
 * square and tall graphics sit on the club's dark colour, so their titles and faces aren't cut off.
 * Other URLs are passed through unchanged.
 */
export function shareImage(src: string, alt?: string) {
  if (!src.startsWith("https://cdn.sanity.io/images/")) return { url: src, alt };
  const url = new URL(src);
  url.search = "w=1200&h=630&fit=fill&bg=0B0B0C&fm=jpg&q=80";
  return { url: url.toString(), width: 1200, height: 630, alt };
}

/** Width and height from a Sanity image URL (".../abc-1080x1350.jpg"), or null for other images. */
export function imageSize(src: string): { width: number; height: number } | null {
  if (!src.startsWith("https://cdn.sanity.io/images/")) return null;
  const m = /-(\d+)x(\d+)\.\w+(?:\?|$)/.exec(src);
  if (!m) return null;
  const width = Number(m[1]);
  const height = Number(m[2]);
  return width > 0 && height > 0 ? { width, height } : null;
}
