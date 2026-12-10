/**
 * AC Sports catalogue for /tienda, read from the store's public WooCommerce Store API
 * (read-only, no key). Size choice, cart and payment still happen on AC Sports, inside the
 * on-site frame (/tienda?producto=…). Any failure returns null and /tienda falls back to that frame.
 * Products AC Sports hasn't published (their page is a 404) are flagged so the site shows "Próximamente" instead of a broken page.
 */
import { cacheLife, cacheTag } from "next/cache";
import type { ShopGroup } from "@/lib/shop";
import { storeProductPath } from "@/lib/store";
import type { Product } from "@/lib/types";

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

/** Prices and product pages are re-read every 15 minutes, in the background. */
const FRESH = { stale: 300, revalidate: 900, expire: 86_400 };

/** Leones BSN products on AC Sports, newest first. Null when the store can't be reached. */
export async function getAcSportsProducts(): Promise<AcSportsProduct[] | null> {
  "use cache";
  cacheTag("acsports");
  const { products, complete } = await readCatalog();
  // A failed or partial read is tried again after a minute.
  if (complete) cacheLife(FRESH);
  else cacheLife("minutes");
  return products;
}

/** Limit for the whole read: a slow AC Sports must never hold up a page or fail the build (Next stops at ~50s). */
const READ_LIMIT_MS = 20_000;

async function readCatalog(): Promise<{ products: AcSportsProduct[] | null; complete: boolean }> {
  const deadline = AbortSignal.timeout(READ_LIMIT_MS);
  try {
    const [res, published] = await Promise.all([
      fetch(`${API}?category=${ACSPORTS_CATEGORY}&per_page=100`, {
        headers: { accept: "application/json", "user-agent": USER_AGENT },
        signal: AbortSignal.timeout(10_000),
      }),
      readPublishedPaths(),
    ]);
    const products = res.ok ? parseAcSportsProducts(await res.json()) : [];
    if (!products.length) return { products: null, complete: false };
    if (published) {
      return { products: products.map((p) => ({ ...p, live: published.has(p.path) })), complete: true };
    }
    // No sitemap: check each page instead, a few at a time to go easy on the store.
    const checks: PageCheck[] = [];
    for (let i = 0; i < products.length; i += 8) {
      checks.push(...(await Promise.all(products.slice(i, i + 8).map((p) => checkPage(p.path, deadline)))));
    }
    const live = resolveLive(checks);
    return { products: products.map((p, i) => ({ ...p, live: live[i] })), complete: !checks.includes("unknown") };
  } catch {
    return { products: null, complete: false };
  }
}

/**
 * Every product AC Sports has published, from its public sitemap: one request instead of one per product.
 * The product feed also lists unpublished products, whose pages are "not found". Null when it can't be read.
 */
async function readPublishedPaths(): Promise<Set<string> | null> {
  try {
    const res = await fetch(`${STORE}/wp-sitemap-posts-product-1.xml`, {
      headers: { "user-agent": USER_AGENT },
      signal: AbortSignal.timeout(10_000),
    });
    return res.ok ? parseSitemapProducts(await res.text()) : null;
  } catch {
    return null;
  }
}

/** WordPress splits sitemaps at 2,000 links: a full one may be missing products, so it isn't used. */
const SITEMAP_PAGE = 2000;

export function parseSitemapProducts(xml: string): Set<string> | null {
  const links = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => storeProductPath(m[1].trim()));
  const paths = new Set(links.filter((p): p is string => p != null));
  return paths.size && links.length < SITEMAP_PAGE ? paths : null;
}

export type PageCheck = "live" | "gone" | "unknown";

/** Whether an AC Sports product page opens. "unknown" = no clear answer (slow, blocked or failing store). */
async function checkPage(path: string, deadline: AbortSignal): Promise<PageCheck> {
  try {
    const res = await fetch(`${STORE}${path}`, {
      method: "HEAD",
      headers: { "user-agent": USER_AGENT },
      signal: AbortSignal.any([deadline, AbortSignal.timeout(8_000)]),
    });
    if (res.ok) return "live";
    return res.status === 404 || res.status === 410 ? "gone" : "unknown";
  } catch {
    return "unknown";
  }
}

/**
 * Pages without a clear answer count as open only when another page is confirmed open: one slow reply doesn't
 * hide a product, and a store that is down (or hasn't published its products) never gets buy buttons.
 */
export function resolveLive(checks: PageCheck[]): boolean[] {
  const storeOpen = checks.includes("live");
  return checks.map((c) => c === "live" || (c === "unknown" && storeOpen));
}

/** A product picked in Sanity: which one to show, its photo and label. It never carries a price. */
export type PickedProduct = Omit<Product, "price" | "compareAt" | "fromPrice" | "live">;

const SALE_BADGE = /oferta|descuento|sale|rebaja|%/i;

/**
 * Adds AC Sports' current price, sale and availability to the products picked in Sanity. Products AC Sports no
 * longer lists are dropped. If AC Sports can't be reached, they show without a price rather than an old one.
 */
export function withAcSportsPrices(picked: PickedProduct[], catalog: AcSportsProduct[] | null): Product[] {
  const byPath = new Map((catalog ?? []).map((p) => [p.path.replace(/\/$/, ""), p]));
  return picked.flatMap((p) => {
    const path = storeProductPath(p.url)?.replace(/\/$/, "");
    const item = path ? byPath.get(path) : undefined;
    if (catalog && !item) return [];
    const onSale = item?.regularPrice != null;
    return [
      {
        ...p,
        price: item?.price ?? null,
        compareAt: item?.regularPrice ?? null,
        fromPrice: item?.fromPrice ?? false,
        // An "Oferta" label only stays while AC Sports has the product on sale.
        badge: p.badge && SALE_BADGE.test(p.badge) && !onSale ? null : p.badge,
        live: item?.live ?? false,
      },
    ];
  });
}
