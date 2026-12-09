/** Default picture for links shared on social media (1200×630), used when a page has no photo of its own. */
export const SHARE_IMAGE = { url: "/brand/og-leones.png", width: 1200, height: 630, alt: "Leones de Ponce" };

/**
 * A photo as a link-preview picture. Sanity photos are served at 1200×630 JPEG (cropped around the
 * subject): full-size uploads can be several MB, and WhatsApp skips preview images that large.
 * Other URLs are passed through unchanged.
 */
export function shareImage(src: string, alt?: string) {
  if (!src.startsWith("https://cdn.sanity.io/images/")) return { url: src, alt };
  const url = new URL(src);
  url.search = "w=1200&h=630&fit=crop&crop=entropy&fm=jpg&q=80";
  return { url: url.toString(), width: 1200, height: 630, alt };
}
