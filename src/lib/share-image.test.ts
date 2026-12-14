import { describe, expect, it } from "vitest";
import { imageSize, shareImage } from "./share-image";

const SANITY = "https://cdn.sanity.io/images/abc/production/0123abcd-1080x1350.jpg";

describe("shareImage", () => {
  it("keeps the whole Sanity image on a dark background at 1200×630", () => {
    const img = shareImage(SANITY, "Alt");
    expect(img.url).toContain("fit=fill");
    expect(img.url).toContain("bg=0B0B0C");
    expect(img.url).not.toContain("crop");
    expect(img).toMatchObject({ width: 1200, height: 630, alt: "Alt" });
  });
  it("passes other images through", () => {
    expect(shareImage("https://example.com/a.jpg")).toEqual({ url: "https://example.com/a.jpg", alt: undefined });
  });
});

describe("imageSize", () => {
  it("reads the size from a Sanity URL, with or without a query", () => {
    expect(imageSize(SANITY)).toEqual({ width: 1080, height: 1350 });
    expect(imageSize(`${SANITY}?w=800`)).toEqual({ width: 1080, height: 1350 });
  });
  it("is null for other images", () => {
    expect(imageSize("https://leonesponcebsn.com/wp-content/uploads/foto-1080x1350.jpg")).toBeNull();
    expect(imageSize("https://cdn.sanity.io/images/abc/production/nosize.jpg")).toBeNull();
  });
});
