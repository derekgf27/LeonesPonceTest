import { describe, expect, it } from "vitest";
import { arrangeCatalog, fromAcSports, jerseyKits, parseShopGroup, printifyGroup, withoutCopies, type ShopItem } from "./shop";

const item = (key: string, over: Partial<ShopItem> = {}): ShopItem => ({
  key,
  name: key,
  href: `/x/${key}`,
  image: null,
  price: 20,
  regularPrice: null,
  fromPrice: false,
  inStock: true,
  group: "apparel",
  year: null,
  ...over,
});

const jersey = (name: string, price: number, year = 2026) => item(name, { name, price, group: "jerseys", year, image: `/${name}.png` });

describe("printifyGroup", () => {
  it("sorts merch by type from the title and tags", () => {
    expect(printifyGroup({ title: "Built to Roar Tee", tags: ["Unisex"] })).toBe("apparel");
    expect(printifyGroup({ title: "Leones Hoodie", tags: ["Hoodies"] })).toBe("apparel");
    expect(printifyGroup({ title: "Gorra Rugido Bordada", tags: ["gorras"] })).toBe("caps");
    expect(printifyGroup({ title: "Phone Case – Red Lion", tags: ["Accessories", "Phone Cases"] })).toBe("accessories");
    expect(printifyGroup({ title: "Accent Coffee Mug", tags: ["Mugs", "Kitchen"] })).toBe("accessories");
  });
});

describe("parseShopGroup", () => {
  it("accepts only known groups", () => {
    expect(parseShopGroup("caps")).toBe("caps");
    expect(parseShopGroup("nope")).toBeNull();
    expect(parseShopGroup(undefined)).toBeNull();
  });
});

describe("jerseyKits", () => {
  it("groups the season's jerseys by kit, standard before crop and cheapest first", () => {
    const kits = jerseyKits([
      jersey("Leones 2026 Home Embroidery Sponsor Jersey", 75),
      jersey("Leones 2026 Home Sublimated Crop Jersey", 50),
      jersey("Leones 2026 Home Sublimated Jersey", 50),
      jersey("Leones 2026 Away Sublimated Jersey", 60),
    ]);
    expect(kits.map((k) => k.kit)).toEqual(["home", "away"]);
    expect(kits[0].versions.map((v) => [v.embroidered, v.sublimated, v.crop, v.price])).toEqual([
      [false, true, false, 50],
      [true, false, false, 75],
      [false, true, true, 50],
    ]);
    // Each version keeps its own photo.
    expect(kits[0].versions.map((v) => v.image)).toEqual([
      "/Leones 2026 Home Sublimated Jersey.png",
      "/Leones 2026 Home Embroidery Sponsor Jersey.png",
      "/Leones 2026 Home Sublimated Crop Jersey.png",
    ]);
  });
});

describe("arrangeCatalog", () => {
  const items = [
    jersey("Leones 2026 Home Sublimated Jersey", 50),
    jersey("Leones 2025 Away Jersey", 40, 2025),
    item("Leones 2026 Shirt", { year: 2026 }),
    item("La Final 2025 Shirt", { year: 2025 }),
    item("Sticker", { group: "accessories" }),
  ];

  it("features this season's jerseys and moves older seasons to the end", () => {
    const { season, kits, current, past } = arrangeCatalog(items, null);
    expect(season).toBe(2026);
    expect(kits.map((k) => k.kit)).toEqual(["home"]);
    expect(current.map((i) => i.key)).toEqual(["Leones 2026 Shirt", "Sticker"]);
    expect(past.map((i) => i.key)).toEqual(["Leones 2025 Away Jersey", "La Final 2025 Shirt"]);
  });

  it("filters by group; the season's jerseys stay featured under Jerseys only", () => {
    expect(arrangeCatalog(items, "jerseys").kits).toHaveLength(1);
    expect(arrangeCatalog(items, "jerseys").past.map((i) => i.key)).toEqual(["Leones 2025 Away Jersey"]);
    const accessories = arrangeCatalog(items, "accessories");
    expect([accessories.kits, accessories.current.map((i) => i.key), accessories.past]).toEqual([[], ["Sticker"], []]);
  });
});

describe("withoutCopies", () => {
  it('hides a "Copy of" product only when its original is listed', () => {
    const titles = ["Accent Coffee Mug (11, 15oz)", "Copy of Accent Coffee Mug (11, 15oz)", "Copy of  Red Hoodie", "copy of Lone Cap", "Red  hoodie"];
    expect(withoutCopies(titles.map((title) => ({ title }))).map((p) => p.title)).toEqual([
      "Accent Coffee Mug (11, 15oz)",
      "copy of Lone Cap",
      "Red  hoodie",
    ]);
  });
});

describe("fromAcSports", () => {
  const product = { id: 7, name: "Leones 2026 Home Jersey", path: "/product/home/", image: null, price: 60, regularPrice: null, fromPrice: false, inStock: true, group: "jerseys" as const, year: 2026 };
  it("links live products and leaves the rest without a link (Próximamente)", () => {
    expect(fromAcSports({ ...product, live: true }, "tienda").href).toBe("/tienda?producto=%2Fproduct%2Fhome%2F&utm_content=tienda#tienda-catalogo");
    expect(fromAcSports({ ...product, live: false }, "tienda").href).toBeNull();
  });
});
