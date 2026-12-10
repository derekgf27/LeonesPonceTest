import { describe, expect, it } from "vitest";
import { decodeEntities, parseAcSportsProducts, parseSitemapProducts, resolveLive, withAcSportsPrices, type PickedProduct } from "./acsports";

const product = (over: Record<string, unknown> = {}) => ({
  id: 1,
  name: "Leones Home Embroidery Sponsor Short &#8211; BSN 2026",
  permalink: "https://acsports.shop/product/leones-home-short/",
  on_sale: false,
  is_in_stock: true,
  prices: { price: "5000", regular_price: "5000", currency_minor_unit: 2, price_range: null },
  images: [{ src: "https://acsports.shop/wp-content/uploads/2026/03/short.png" }],
  categories: [{ slug: "bsn" }, { slug: "leones-2026" }],
  ...over,
});

describe("decodeEntities", () => {
  it("decodes the entities WooCommerce puts in names", () => {
    expect(decodeEntities("La Final &#8220;Elegimos Creer&#8221; &amp; más")).toBe("La Final “Elegimos Creer” & más");
    expect(decodeEntities("24&#8243;x14&#8243;  Towel")).toBe("24″x14″ Towel");
  });
});

describe("parseAcSportsProducts", () => {
  it("normalizes a product", () => {
    expect(parseAcSportsProducts([product()])).toEqual([
      {
        id: 1,
        name: "Leones Home Embroidery Sponsor Short – BSN 2026",
        path: "/product/leones-home-short/",
        image: "https://acsports.shop/wp-content/uploads/2026/03/short.png",
        price: 50,
        regularPrice: null,
        fromPrice: false,
        inStock: true,
        group: "apparel",
        year: 2026,
        live: true,
      },
    ]);
  });

  it("groups jerseys, caps and accessories", () => {
    const [jersey, cap, pin, named] = parseAcSportsProducts([
      product({ id: 1, categories: [{ slug: "jerseys-leones-bsn" }] }),
      product({ id: 2, name: "Leones Red/Black Snapback", categories: [{ slug: "headwear-accessories-leones-bsn" }] }),
      product({ id: 3, name: "Leones Ponce Pin", categories: [{ slug: "headwear-accessories-leones-bsn" }] }),
      product({ id: 4, name: "Leones 2026 Away Jersey" }),
    ]);
    expect([jersey.group, cap.group, pin.group, named.group]).toEqual(["jerseys", "caps", "accessories", "jerseys"]);
  });

  it("finds the season from the name or categories, ignoring heritage years", () => {
    const [final, cat, heritage] = parseAcSportsProducts([
      product({ id: 1, name: "La Final Leones 2025 Players Shirt", categories: [{ slug: "bsn-2024" }] }),
      product({ id: 2, name: "Leones Ponce Pin", categories: [{ slug: "bsn-2023" }] }),
      product({ id: 3, name: "Leones 1946 T-Shirt", categories: [{ slug: "leones-bsn" }] }),
    ]);
    expect([final.year, cat.year, heritage.year]).toEqual([2025, 2023, null]);
  });

  it("shows sales, price ranges and stock", () => {
    const [sale, range, out] = parseAcSportsProducts([
      product({ id: 1, on_sale: true, prices: { price: "4000", regular_price: "5000", currency_minor_unit: 2 } }),
      product({ id: 2, prices: { price: "2000", currency_minor_unit: 2, price_range: { min_amount: "2000", max_amount: "2500" } } }),
      product({ id: 3, is_in_stock: false }),
    ]);
    expect([sale.price, sale.regularPrice]).toEqual([40, 50]);
    expect([range.price, range.fromPrice]).toEqual([20, true]);
    expect(out.inStock).toBe(false);
  });

  it("skips non-product links and drops off-site images", () => {
    expect(parseAcSportsProducts([product({ permalink: "https://acsports.shop/leones-basketball/" })])).toEqual([]);
    expect(parseAcSportsProducts([product({ images: [{ src: "https://evil.example/x.png" }] })])[0].image).toBeNull();
    expect(parseAcSportsProducts({ code: "error" })).toEqual([]);
  });
});

describe("parseSitemapProducts", () => {
  it("reads the published product paths, and gives up when there are none or the list may be cut off", () => {
    const loc = (p: string) => `<url><loc>https://acsports.shop${p}</loc></url>`;
    expect(parseSitemapProducts(loc("/product/a/") + loc("/shop/"))).toEqual(new Set(["/product/a/"]));
    expect(parseSitemapProducts("<html>Page not found</html>")).toBeNull();
    expect(parseSitemapProducts(Array.from({ length: 2000 }, (_, i) => loc(`/product/p-${i}/`)).join(""))).toBeNull();
  });
});

describe("resolveLive", () => {
  it("trusts an unclear answer only when another page is confirmed open", () => {
    expect(resolveLive(["live", "gone", "unknown"])).toEqual([true, false, true]);
    expect(resolveLive(["gone", "unknown"])).toEqual([false, false]);
    expect(resolveLive(["unknown", "unknown"])).toEqual([false, false]);
  });
});

describe("withAcSportsPrices", () => {
  const picked = (over: Partial<PickedProduct> = {}): PickedProduct => ({
    name: "Jersey",
    url: "https://acsports.shop/product/leones-home-short/",
    image: null,
    badge: "Oferta",
    spotlight: false,
    ...over,
  });

  it("uses AC Sports' price, even if an old one is still on the product", () => {
    const old = { ...picked(), price: 25, compareAt: 60 };
    const [p] = withAcSportsPrices([old], parseAcSportsProducts([product()]));
    expect([p.price, p.compareAt, p.badge, p.live]).toEqual([50, null, null, true]);
  });

  it("shows a sale only while AC Sports has one", () => {
    const catalog = parseAcSportsProducts([
      product({ on_sale: true, prices: { price: "2500", regular_price: "5000", currency_minor_unit: 2 } }),
    ]);
    const [p] = withAcSportsPrices([picked()], catalog);
    expect([p.price, p.compareAt, p.badge]).toEqual([25, 50, "Oferta"]);
  });

  it("keeps other labels and drops products AC Sports no longer lists", () => {
    const list = [picked({ badge: "Nuevo" }), picked({ url: "https://acsports.shop/product/gone/" })];
    expect(withAcSportsPrices(list, parseAcSportsProducts([product()])).map((p) => p.badge)).toEqual(["Nuevo"]);
  });

  it("shows no price when AC Sports can't be reached", () => {
    const [p] = withAcSportsPrices([picked()], null);
    expect([p.price, p.compareAt, p.badge, p.live]).toEqual([null, null, null, false]);
  });
});
