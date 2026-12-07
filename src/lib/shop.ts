/**
 * One catalogue for /tienda from both stores: AC Sports (official jerseys and gear, paid on AC Sports
 * inside the site) and Printify (merch, with its own product pages). Items are sorted by type, not store.
 */
import type { AcSportsProduct } from "@/lib/acsports";
import type { PrintifyProduct } from "@/lib/printify";
import { productPath } from "@/lib/store";

export type ShopGroup = "jerseys" | "apparel" | "caps" | "accessories";
export const SHOP_GROUPS: ShopGroup[] = ["jerseys", "apparel", "caps", "accessories"];

export type ShopItem = {
  key: string;
  name: string;
  /** Null when the product can't be opened yet (its AC Sports page is down): shown as "Próximamente". */
  href: string | null;
  image: string | null;
  price: number | null;
  regularPrice: number | null;
  fromPrice: boolean;
  inStock: boolean;
  group: ShopGroup;
  year: number | null;
};

export function parseShopGroup(raw: string | undefined): ShopGroup | null {
  return SHOP_GROUPS.find((g) => g === raw) ?? null;
}

export function fromAcSports(p: AcSportsProduct, utmContent: string): ShopItem {
  return {
    key: `acs-${p.id}`,
    name: p.name,
    href: p.live ? `${productPath(p.path, utmContent)}#tienda-catalogo` : null,
    image: p.image,
    price: p.price,
    regularPrice: p.regularPrice,
    fromPrice: p.fromPrice,
    inStock: p.inStock,
    group: p.group,
    year: p.year,
  };
}

/** Printify has no store categories we can rely on, so the type comes from the title and tags. */
export function printifyGroup(p: Pick<PrintifyProduct, "title" | "tags">): ShopGroup {
  const text = `${p.title} ${p.tags.join(" ")}`;
  if (/\bjerseys?\b/i.test(text)) return "jerseys";
  if (/\b(hats?|caps?|snapbacks?|beanies?|gorras?)\b/i.test(text)) return "caps";
  if (/\b(t-?shirts?|tees?|shirts?|hoodies?|hooded|tanks?|clothing|apparel|camisetas?|sandals|flip flops|shoes)\b/i.test(text)) return "apparel";
  return "accessories";
}

/**
 * Drops Printify's "Copy of …" duplicates (made when a product is duplicated in Printify) when the original
 * is also listed. A copy without its original stays, so nothing disappears by accident.
 */
export function withoutCopies<P extends Pick<PrintifyProduct, "title">>(products: P[]): P[] {
  const norm = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase();
  const titles = new Set(products.map((p) => norm(p.title)));
  return products.filter((p) => {
    const m = /^copy of\s+(.+)$/i.exec(p.title.trim());
    return !m || !titles.has(norm(m[1]));
  });
}

export function fromPrintify(p: PrintifyProduct): ShopItem {
  const prices = p.variants.map((v) => v.price);
  return {
    key: `pf-${p.id}`,
    name: p.title,
    href: `/tienda/printify/${p.id}`,
    image: p.image,
    price: p.fromPrice,
    regularPrice: null,
    fromPrice: prices.length > 1 && Math.max(...prices) > Math.min(...prices),
    inStock: p.variants.some((v) => v.available),
    group: printifyGroup(p),
    year: null,
  };
}

export type Kit = "home" | "away" | "alternate";
const KITS: Kit[] = ["home", "away", "alternate"];

/** One version of a kit: the store item itself, plus what kind it is (for its label). */
export type JerseyVersion = ShopItem & { embroidered: boolean; sublimated: boolean; crop: boolean };
export type JerseyKit = { kit: Kit; versions: JerseyVersion[] };

/** The season's jerseys as home / away / alternate, each with its versions (standard before crop, cheapest first). */
export function jerseyKits(jerseys: ShopItem[]): JerseyKit[] {
  return KITS.flatMap((kit) => {
    const mine = jerseys.filter((j) => new RegExp(`\\b${kit}\\b`, "i").test(j.name));
    if (!mine.length) return [];
    const isCrop = (j: ShopItem) => /\bcrop\b/i.test(j.name);
    mine.sort((a, b) => Number(isCrop(a)) - Number(isCrop(b)) || (a.price ?? Infinity) - (b.price ?? Infinity));
    const versions = mine.map((j) => ({
      ...j,
      embroidered: /embroider|bordad/i.test(j.name),
      sublimated: /sublimat/i.test(j.name),
      crop: isCrop(j),
    }));
    return [{ kit, versions }];
  });
}

/** What /tienda shows for a filter: this season's jerseys up top, then current items, then past editions. */
export function arrangeCatalog(items: ShopItem[], group: ShopGroup | null) {
  const years = items.map((i) => i.year).filter((y): y is number => y != null);
  const season = years.length ? Math.max(...years) : null;
  const kits =
    season != null && (group == null || group === "jerseys")
      ? jerseyKits(items.filter((i) => i.group === "jerseys" && i.year === season))
      : [];
  const featured = new Set(kits.flatMap((k) => k.versions.map((v) => v.key)));
  const pool = items.filter((i) => (group == null || i.group === group) && !featured.has(i.key));
  const isPast = (i: ShopItem) => season != null && i.year != null && i.year < season;
  return {
    season,
    kits,
    current: pool.filter((i) => !isPast(i)),
    past: pool.filter(isPast).sort((a, b) => (b.year ?? 0) - (a.year ?? 0)),
  };
}
