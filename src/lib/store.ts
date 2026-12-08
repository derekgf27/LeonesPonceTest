export const STORE_URL = "https://acsports.shop/leones-basketball/";
export const PRINTIFY_STORE_URL = "https://the-ponce-leones-store.printify.me/";

/** External vendor URL (iframe src / rare fallback only). */
export function storeLink(url: string = STORE_URL, content = "site") {
  const u = new URL(url);
  u.searchParams.set("utm_source", "leonesponcebsn.com");
  u.searchParams.set("utm_medium", "referral");
  u.searchParams.set("utm_campaign", "tienda");
  u.searchParams.set("utm_content", content);
  return u.toString();
}

/**
 * A path on this site ("/tienda", "/boletos?x=1"). Rejects "//other.site" and "/\other.site",
 * which browsers treat as links to another site.
 */
export function isSitePath(href: string): boolean {
  return /^\/(?![/\\])/.test(href) && !/[\s\\]/.test(href);
}

/** On-site shop path — keeps the browser on leonesponcebsn.com. */
export function shopPath(content = "site") {
  return `/tienda?${new URLSearchParams({ utm_content: content }).toString()}`;
}

/** Only AC Sports product pages may be opened inside /tienda (no arbitrary URLs in the iframe). */
const PRODUCT_PATH = /^\/product\/[a-z0-9-]+\/?$/i;

/** The store product path (e.g. "/product/leones-2026-home-sublimated-jersey/") from a product URL, if it is one. */
export function storeProductPath(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const { pathname } = new URL(url, STORE_URL);
    return PRODUCT_PATH.test(pathname) ? pathname : null;
  } catch {
    return null;
  }
}

/** On-site link that opens one AC Sports product inside /tienda; falls back to the store when the URL isn't a product page. */
export function productPath(url: string | null | undefined, content = "site") {
  const path = storeProductPath(url);
  if (!path) return shopPath(content);
  return `/tienda?${new URLSearchParams({ producto: path, utm_content: content }).toString()}`;
}

export function formatPrice(value: number | null) {
  if (value == null) return null;
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}
