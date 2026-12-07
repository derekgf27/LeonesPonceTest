import { describe, expect, it } from "vitest";
import { productPath, storeProductPath } from "./store";

describe("storeProductPath", () => {
  it("keeps only AC Sports product paths", () => {
    expect(storeProductPath("https://acsports.shop/product/leones-2026-home-sublimated-jersey/")).toBe(
      "/product/leones-2026-home-sublimated-jersey/",
    );
    expect(storeProductPath("/product/leones-p-shirt")).toBe("/product/leones-p-shirt");
    expect(storeProductPath("https://acsports.shop/leones-basketball/")).toBeNull();
    expect(storeProductPath("/product/../../evil")).toBeNull();
    expect(storeProductPath(null)).toBeNull();
  });
});

describe("productPath", () => {
  it("opens the product inside /tienda", () => {
    expect(productPath("https://acsports.shop/product/leones-2026-home-sublimated-jersey/", "jugador-x")).toBe(
      "/tienda?producto=%2Fproduct%2Fleones-2026-home-sublimated-jersey%2F&utm_content=jugador-x",
    );
  });

  it("falls back to the store when it isn't a product page", () => {
    expect(productPath("https://acsports.shop/leones-basketball/", "jugador-x")).toBe("/tienda?utm_content=jugador-x");
  });
});
