import { describe, expect, it } from "vitest";
import { cleanLegacyHtml } from "./html";

describe("cleanLegacyHtml", () => {
  it("strips page-builder shortcodes but keeps their text", () => {
    const html = "<p>[vc_section][vc_row][vc_column][vc_column_text]La franquicia[/vc_column_text][/vc_column][/vc_row][/vc_section]</p>";
    expect(cleanLegacyHtml(html)).toBe("<p>La franquicia</p>");
    expect(cleanLegacyHtml('<p>[caption id="a1" align="alignright"]Foto[/caption]</p>')).toBe("<p>Foto</p>");
  });

  it("leaves ordinary bracketed text alone", () => {
    expect(cleanLegacyHtml("<p>Marcador [final] 89-85</p>")).toBe("<p>Marcador [final] 89-85</p>");
  });

  it("repairs the old /wp/wp-content/ upload path", () => {
    const out = cleanLegacyHtml('<img src="https://leonesponcebsn.com/wp/wp-content/uploads/2018/06/a.png" />');
    expect(out).toContain('src="https://leonesponcebsn.com/wp-content/uploads/2018/06/a.png"');
  });

  it("drops empty paragraphs left behind by shortcodes", () => {
    expect(cleanLegacyHtml("<p>[vc_row]</p><p>Texto</p>")).toBe("<p>Texto</p>");
  });

  it("removes pasted Google Docs ids and empty bookmark anchors", () => {
    const html = '<p id="docs-internal-guid-ab12"><a name="m_123__GoBack"></a>Texto <a href="/x">enlace</a></p>';
    expect(cleanLegacyHtml(html)).toBe('<p>Texto <a href="/x">enlace</a></p>');
  });
});
