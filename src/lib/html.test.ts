import { describe, expect, it } from "vitest";
import { cleanLegacyHtml, cleanProductHtml } from "./html";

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

describe("sanitizing (bypasses reported in the December 2026 security review)", () => {
  const attacks = [
    "<img src=x onerror=alert(1)>",
    "<a href=javascript:alert(1)>x</a>",
    '<a href="JaVaScRiPt:alert(1)">x</a>',
    "<svg/onload=alert(1)>",
    "<scr<script></script>ipt>alert(1)</script>",
    "<script >alert(1)</script >",
    '<iframe srcdoc="<script>alert(1)</script>"></iframe>',
    '<p style="background:url(javascript:alert(1))" onclick="alert(1)">x</p>',
  ];

  it.each(attacks)("article HTML: %s", (html) => {
    const out = cleanLegacyHtml(html);
    expect(out).not.toMatch(/<script|<svg|<iframe|\son\w+=|javascript:|srcdoc|style=/i);
  });

  it.each(attacks)("product HTML: %s", (html) => {
    const out = cleanProductHtml(html);
    expect(out).not.toMatch(/<script|<svg|<iframe|<img|<a|\son\w+=|javascript:|srcdoc|style=/i);
  });

  it("keeps ordinary article formatting, links and images", () => {
    const html = '<p><strong>Ponce</strong> gana. <a href="https://www.bsnpr.com/x">Box score</a></p><img src="https://cdn.sanity.io/a.jpg" alt="Foto" width="600" height="400" />';
    const out = cleanLegacyHtml(html);
    expect(out).toContain("<strong>Ponce</strong>");
    expect(out).toContain('href="https://www.bsnpr.com/x"');
    expect(out).toContain('target="_blank"');
    expect(out).toContain('rel="noopener noreferrer"');
    expect(out).toContain('src="https://cdn.sanity.io/a.jpg"');
  });
});
