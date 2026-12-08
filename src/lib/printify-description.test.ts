import { describe, expect, it } from "vitest";
import { splitDescription } from "./printify-description";

describe("splitDescription", () => {
  it("separates features and care", () => {
    expect(splitDescription("Hola.<br/><br/>Product features<br/>- A<br/>- B<br/><br/>Care instructions<br/>- C<br/>")).toEqual({
      about: "Hola.",
      // The sanitizer normalises <br/> to <br />.
      features: "- A<br />- B",
      care: "- C",
    });
  });

  it("keeps other descriptions whole and drops scripts", () => {
    expect(splitDescription("<p>Taza</p><script>x()</script>")).toEqual({ about: "<p>Taza</p>", features: "", care: "" });
  });
});
