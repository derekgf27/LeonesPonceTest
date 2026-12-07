import { describe, expect, it } from "vitest";
import { parsePreviewNow } from "./preview-clock";

describe("parsePreviewNow", () => {
  it("parses ISO dates with an offset", () => {
    expect(parsePreviewNow("2026-05-01T12:00:00-04:00")).toBe(Date.UTC(2026, 4, 1, 16));
  });

  it("ignores empty or invalid values", () => {
    expect(parsePreviewNow(undefined)).toBeNull();
    expect(parsePreviewNow("")).toBeNull();
    expect(parsePreviewNow("   ")).toBeNull();
    expect(parsePreviewNow("mid-season")).toBeNull();
  });
});
