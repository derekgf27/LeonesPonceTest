import { isBsnPhoto } from "@/lib/bsn-parse";
import { imageSize } from "@/lib/share-image";

/**
 * Square cut-outs (every BSN headshot, and Panel uploads made the same way) are shown whole and anchored
 * at the bottom, so all players get the same headroom and head size. Portrait photos (the 1200×1500 the
 * Panel asks for) fill their frame instead.
 */
export function isSquareCutout(url: string | null | undefined): boolean {
  if (!url) return false;
  if (isBsnPhoto(url)) return true;
  const size = imageSize(url);
  return size ? Math.abs(size.width / size.height - 1) < 0.08 : false;
}
