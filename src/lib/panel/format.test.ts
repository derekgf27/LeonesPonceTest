import { describe, expect, it } from "vitest";
import { blocksToPlainText, isoToPrLocal, parseScore, plainTextToBlocks, prLocalToIso } from "./format";

describe("Puerto Rico date inputs", () => {
  it("reads a datetime-local value as PR time", () => {
    expect(prLocalToIso("2026-05-06T20:00")).toBe("2026-05-06T20:00:00-04:00");
    expect(prLocalToIso("bad")).toBeNull();
    expect(prLocalToIso("")).toBeNull();
  });

  it("round-trips ISO dates in any offset to PR wall time", () => {
    expect(isoToPrLocal("2026-05-06T20:00:00-04:00")).toBe("2026-05-06T20:00");
    expect(isoToPrLocal("2026-05-07T00:00:00Z")).toBe("2026-05-06T20:00");
    expect(isoToPrLocal(null)).toBe("");
  });
});

describe("plain text ⇄ Portable Text", () => {
  it("splits paragraphs on blank lines", () => {
    const blocks = plainTextToBlocks("Uno.\nsigue\n\n\nDos.\r\n\r\nTres.");
    expect(blocks.map((b) => b.children[0]!.text)).toEqual(["Uno.\nsigue", "Dos.", "Tres."]);
    expect(new Set(blocks.map((b) => b._key)).size).toBe(3);
  });

  it("round-trips plain paragraphs", () => {
    const text = "Primero.\n\nSegundo párrafo.";
    expect(blocksToPlainText(plainTextToBlocks(text))).toEqual({ text, rich: false });
  });

  it("flags rich content (headings, marks, images)", () => {
    expect(blocksToPlainText([{ _type: "block", style: "h2", children: [{ text: "T" }] }]).rich).toBe(true);
    expect(blocksToPlainText([{ _type: "block", style: "normal", children: [{ text: "b", marks: ["strong"] }] }]).rich).toBe(true);
    expect(blocksToPlainText([{ _type: "image" }]).rich).toBe(true);
    expect(blocksToPlainText(null)).toEqual({ text: "", rich: false });
  });
});

describe("parseScore", () => {
  it("accepts empty or whole numbers only", () => {
    expect(parseScore("")).toBeNull();
    expect(parseScore(null)).toBeNull();
    expect(parseScore("88")).toBe(88);
    expect(parseScore("-3")).toBeNaN();
    expect(parseScore("8.5")).toBeNaN();
  });
});
