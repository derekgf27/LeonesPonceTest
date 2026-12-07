/**
 * AC Sports catalogue for /tienda, read from the store's public WooCommerce Store API
 * (read-only, no key). Size choice, cart and payment still happen on AC Sports, inside the
 * on-site frame (/tienda?producto=…). Any failure returns null and /tienda falls back to that frame.
 * Product pages AC Sports has taken down (404) are flagged so the site shows "Próximamente" instead of a broken page.
 */
import { cacheLife, cacheTag } from "next/cache";
import type { ShopGroup } from "@/lib/shop";
import { storeProductPath } from "@/lib/store";

const STORE = "https://acsports.shop";
const API = `${STORE}/wp-json/wc/store/v1/products`;
const USER_AGENT = "LeonesDePonceSite/1.0 (+https://leonesponcebsn.com)";
/** AC Sports category "Leones BSN". */
export const ACSPORTS_CATEGORY = 212;

export type AcSportsProduct = {
  id: number;
  name: string;
  /** Store path, e.g. "/product/leones-2026-home-sublimated-jersey/" (opened inside /tienda). */
  path: string;
  image: string | null;
  price: number | null;
  /** Price before the sale, when on sale. */
  regularPrice: number | null;
  /** Variable products whose sizes cost different amounts show "Desde". */
  fromPrice: boolean;
  inStock: boolean;
  group: ShopGroup;
  /** Season the item belongs to (from its name or a category like "leones-2026"); null when it isn't tied to one. */
  year: number | null;
  /** False when the product's page on AC Sports is gone (404), so it can't be bought yet. */
  live: boolean;
};

type ApiPrices = {
  price?: string;
  regular_price?: string;
  currency_minor_unit?: number;
  price_range?: { min_amount?: string; max_amount?: string } | null;
};

type ApiProduct = {
  id?: number;
  name?: string;
  permalink?: string;
  on_sale?: boolean;
  is_in_stock?: boolean;
  prices?: ApiPrices;
  images?: { src?: string }[];
  categories?: { slug?: string }[];
};

const NAMED: Record<string, string> = { amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " " };

/** Product names come HTML-escaped ("Short &#8211; BSN 2026"). */
export function decodeEntities(s: string) {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, name) => NAMED[name.toLowerCase()] ?? m)
    .replace(/\s+/g, " ")
    .trim();
}

function money(raw: string | undefined, minor: number) {
  if (raw == null || raw === "") return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n / 10 ** minor : null;
}

function groupOf(name: string, categories: string[]): ShopGroup {
  if (categories.some((c) => c.startsWith("jerseys-")) || /\bjersey\b/i.test(name)) return "jerseys";
  if (categories.includes("caps") || /snapback|\bcaps?\b|\bhat\b|gorra|r-flex|beanie/i.test(name)) return "caps";
  if (categories.some((c) => c.startsWith("headwear-"))) return "accessories";
  return "apparel";
}

/** Latest season year in the name or categories; heritage years like "1946" don't count. */
function yearOf(name: string, categories: string[]) {
  const years = [name, ...categories].flatMap((s) => [...s.matchAll(/(?:^|\D)(20\d\d)(?!\d)/g)].map((m) => Number(m[1])));
  const seasons = years.filter((y) => y >= 2015);
  return seasons.length ? Math.max(...seasons) : null;
}

/** Only photos from AC Sports' uploads folder (the host next/image allows). */
function storeImage(src: string | undefined) {
  if (!src) return null;
  try {
    const u = new URL(src);
    return u.protocol === "https:" && u.hostname === "acsports.shop" && u.pathname.startsWith("/wp-content/uploads/") ? u.toString() : null;
  } catch {
    return null;
  }
}

/** Normalizes the Store API list; skips anything that isn't an AC Sports product page. */
export function parseAcSportsProducts(json: unknown): AcSportsProduct[] {
  if (!Array.isArray(json)) return [];
  const out: AcSportsProduct[] = [];
  for (const raw of json as ApiProduct[]) {
    const path = storeProductPath(raw?.permalink);
    if (!raw || typeof raw.id !== "number" || !raw.name || !path) continue;
    const name = decodeEntities(raw.name);
    const minor = raw.prices?.currency_minor_unit ?? 2;
    const range = raw.prices?.price_range;
    const min = money(range?.min_amount, minor);
    const max = money(range?.max_amount, minor);
    const price = min ?? money(raw.prices?.price, minor);
    const regular = money(raw.prices?.regular_price, minor);
    const src = raw.images?.find((i) => i.src)?.src;
    const categories = (raw.categories ?? []).map((c) => c.slug ?? "");
    out.push({
      id: raw.id,
      name,
      path,
      image: storeImage(src),
      price,
      regularPrice: raw.on_sale && regular != null && price != null && regular > price ? regular : null,
      fromPrice: min != null && max != null && max > min,
      inStock: raw.is_in_stock !== false,
      group: groupOf(name, categories),
      year: yearOf(name, categories),
      live: true,
    });
  }
  return out;
}

/** Leones BSN products on AC Sports, newest first. Null when the store can't be reached. */
export async function getAcSportsProducts(): Promise<AcSportsProduct[] | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("acsports");
  try {
    const res = await fetch(`${API}?category=${ACSPORTS_CATEGORY}&per_page=100`, {
      headers: { accept: "application/json", "user-agent": USER_AGENT },
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) return null;
    const products = parseAcSportsProducts(await res.json());
    if (!products.length) return null;
    const live = await liveAcSportsPaths(products.map((p) => p.path));
    return products.map((p) => ({ ...p, live: live.has(p.path) }));
  } catch {
    return null;
  }
}

/**
 * Whether an AC Sports product page opens. Only a clear "not found" counts as gone,
 * so a slow or unreachable store never hides products.
 */
export async function isAcSportsPageLive(path: string): Promise<boolean> {
  "use cache";
  cacheLife("hours");
  cacheTag("acsports");
  try {
    const res = await fetch(`${STORE}${path}`, {
      method: "HEAD",
      headers: { "user-agent": USER_AGENT },
      signal: AbortSignal.timeout(8_000),
    });
    return res.status !== 404 && res.status !== 410;
  } catch {
    return true;
  }
}

/** The product paths whose pages open, checked a few at a time to go easy on the store. */
export async function liveAcSportsPaths(paths: string[]): Promise<Set<string>> {
  const unique = [...new Set(paths)];
  const live = new Set<string>();
  for (let i = 0; i < unique.length; i += 8) {
    const batch = unique.slice(i, i + 8);
    const ok = await Promise.all(batch.map(isAcSportsPageLive));
    batch.forEach((path, j) => ok[j] && live.add(path));
  }
  return live;
}
