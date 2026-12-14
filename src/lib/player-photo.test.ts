import { describe, expect, it } from "vitest";
import { isSquareCutout } from "./player-photo";

describe("isSquareCutout", () => {
  it("treats BSN headshots and square Panel uploads the same", () => {
    expect(isSquareCutout("https://images.dc.connect.sportradar.com/b12pt/abc?size=800")).toBe(true);
    expect(isSquareCutout("https://cdn.sanity.io/images/p/production/abc-1500x1500.png")).toBe(true);
  });
  it("lets portrait photos fill their frame", () => {
    expect(isSquareCutout("https://cdn.sanity.io/images/p/production/abc-1200x1500.png")).toBe(false);
    expect(isSquareCutout(null)).toBe(false);
  });
});
