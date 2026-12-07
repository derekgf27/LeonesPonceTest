import { isPrintifyMockEnabled, MOCK_PRINTIFY_PRODUCTS } from "@/lib/printify-mock";
import { storeLink } from "@/lib/store";

const REVALIDATE_SECONDS = 300;
const API_BASE = "https://api.printify.com/v1";

export type PrintifyVariant = {
  id: number;
  title: string;
  price: number;
  available: boolean;
  isDefault?: boolean;
  /** Option value ids, one per entry of the product's `options`. */
  options?: number[];
};

export type PrintifyOption = {
  name: string;
  type: string;
  values: { id: number; title: string }[];
};

export type PrintifyImage = {
  src: string;
  isDefault: boolean;
  position: string;
  /** Variants this photo shows (absent = all). */
  variantIds?: number[];
};

export type PrintifyProduct = {
  id: string;
  title: string;
  description: string;
  tags: string[];
  image: string | null;
  images: PrintifyImage[];
  variants: PrintifyVariant[];
  /** Only the values the club actually sells. */
  options?: PrintifyOption[];
  fromPrice: number | null;
  /** The product's page on the Pop-Up Store, as reported by Printify. */
  storeUrl?: string | null;
};

export type PrintifyProductList = {
  products: PrintifyProduct[];
  page: number;
  lastPage: number;
  total: number;
};

type ApiVariant = {
  id: number;
  title: string;
  price: number;
  is_enabled?: boolean;
  is_default?: boolean;
  options?: number[];
  is_available?: boolean;
};

type ApiImage = {
  src: string;
  is_default?: boolean;
  position?: string;
  variant_ids?: number[];
};

type ApiProduct = {
  id: string;
  title: string;
  description?: string;
  tags?: string[];
  visible?: boolean;
  variants?: ApiVariant[];
  images?: ApiImage[];
  options?: { name: string; type?: string; values?: { id: number; title: string }[] }[];
  external?: { id?: string; handle?: string } | null;
};

type ApiListResponse = {
  data?: ApiProduct[];
  current_page?: number;
  last_page?: number;
  total?: number;
};

function hasPrintifyKeys() {
  return Boolean(process.env.PRINTIFY_API_TOKEN?.trim() && process.env.PRINTIFY_SHOP_ID?.trim());
}

/** Sample catalogue is used only when PRINTIFY_MOCK=1 and no real keys are set. */
export function isPrintifyMock() {
  return !hasPrintifyKeys() && isPrintifyMockEnabled();
}

export function isPrintifyConfigured() {
  return hasPrintifyKeys() || isPrintifyMock();
}

function credentials() {
  const token = process.env.PRINTIFY_API_TOKEN?.trim();
  const shopId = process.env.PRINTIFY_SHOP_ID?.trim();
  if (!token || !shopId) return null;
  return { token, shopId };
}

async function printifyFetch<T>(path: string): Promise<T | null> {
  const creds = credentials();
  if (!creds) return null;

  try {
    const res = await fetch(`${API_BASE}/shops/${creds.shopId}${path}`, {
      headers: {
        Authorization: `Bearer ${creds.token}`,
        "Content-Type": "application/json;charset=utf-8",
        Accept: "application/json",
      },
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

function normalizeProduct(raw: ApiProduct): PrintifyProduct | null {
  if (raw.visible === false) return null;

  const variants = (raw.variants ?? [])
    .filter((v) => v.is_enabled !== false)
    .map((v) => ({
      id: v.id,
      title: v.title,
      price: v.price / 100,
      available: v.is_available !== false,
      isDefault: Boolean(v.is_default),
      options: v.options ?? [],
    }));

  if (variants.length === 0) return null;

  const images = (raw.images ?? [])
    .filter((img) => Boolean(img.src))
    .map((img) => ({
      src: img.src,
      isDefault: Boolean(img.is_default),
      position: img.position ?? "front",
      variantIds: img.variant_ids ?? [],
    }));

  const sold = new Set(variants.flatMap((v) => v.options));
  const options = (raw.options ?? [])
    .map((o) => ({
      name: o.name,
      type: o.type ?? "",
      values: (o.values ?? []).filter((v) => sold.has(v.id)).map(({ id, title }) => ({ id, title })),
    }))
    .filter((o) => o.values.length > 0);

  const defaultImage = images.find((img) => img.isDefault) ?? images[0] ?? null;
  const prices = variants.map((v) => v.price);
  const fromPrice = prices.length ? Math.min(...prices) : null;

  return {
    id: raw.id,
    title: raw.title,
    description: raw.description ?? "",
    tags: raw.tags ?? [],
    image: defaultImage?.src ?? null,
    images,
    variants,
    options,
    fromPrice,
    storeUrl: raw.external?.handle?.startsWith("https://") ? raw.external.handle : null,
  };
}

export async function listPrintifyProducts({
  page = 1,
  limit = 24,
}: {
  page?: number;
  limit?: number;
} = {}): Promise<PrintifyProductList | null> {
  if (!isPrintifyConfigured()) return null;

  const safePage = Math.max(1, Math.floor(page) || 1);
  const safeLimit = Math.min(50, Math.max(1, Math.floor(limit) || 24));

  if (isPrintifyMock()) {
    const all = MOCK_PRINTIFY_PRODUCTS;
    const lastPage = Math.max(1, Math.ceil(all.length / safeLimit));
    const current = Math.min(safePage, lastPage);
    return {
      products: all.slice((current - 1) * safeLimit, current * safeLimit),
      page: current,
      lastPage,
      total: all.length,
    };
  }

  const data = await printifyFetch<ApiListResponse>(
    `/products.json?page=${safePage}&limit=${safeLimit}`,
  );
  if (!data) return null;

  const products = (data.data ?? [])
    .map(normalizeProduct)
    .filter((p): p is PrintifyProduct => p != null);

  return {
    products,
    page: data.current_page ?? safePage,
    lastPage: Math.max(1, data.last_page ?? 1),
    total: data.total ?? products.length,
  };
}

/** Every published product (up to 200), for the store's single catalogue. Null when Printify can't be reached. */
export async function listAllPrintifyProducts(): Promise<PrintifyProduct[] | null> {
  const first = await listPrintifyProducts({ page: 1, limit: 50 });
  if (!first) return null;
  const products = [...first.products];
  for (let page = 2; page <= Math.min(first.lastPage, 4); page++) {
    const next = await listPrintifyProducts({ page, limit: 50 });
    if (!next) break;
    products.push(...next.products);
  }
  return products;
}

export async function getPrintifyProduct(id: string): Promise<PrintifyProduct | null> {
  if (!isPrintifyConfigured() || !id) return null;
  if (isPrintifyMock()) return MOCK_PRINTIFY_PRODUCTS.find((p) => p.id === id) ?? null;
  const data = await printifyFetch<ApiProduct>(`/products/${encodeURIComponent(id)}.json`);
  if (!data) return null;
  return normalizeProduct(data);
}

/** Buy link: Printify's own product URL (the store uses numeric IDs, not title slugs); store root if it has none. */
export function printifyCheckoutUrl(
  product: { storeUrl?: string | null },
  storeBase: string,
  content = "printify-pdp",
) {
  return storeLink(product.storeUrl ?? storeBase, content);
}
