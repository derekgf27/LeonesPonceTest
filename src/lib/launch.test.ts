import { describe, expect, it } from "vitest";
import { config } from "@/proxy";
import { showsPrelaunch } from "./launch";

describe("showsPrelaunch", () => {
  const visitor = { gated: true, host: "leonesponcebsn.com", signedIn: false };
  it("covers the site for visitors only", () => {
    expect(showsPrelaunch(visitor)).toBe(true);
    expect(showsPrelaunch({ ...visitor, signedIn: true })).toBe(false);
    expect(showsPrelaunch({ ...visitor, gated: false })).toBe(false);
  });
  it("lets the deploy's own check through, so a release isn't rolled back", () => {
    expect(showsPrelaunch({ ...visitor, host: "127.0.0.1:3000" })).toBe(false);
  });
});

describe("proxy matcher", () => {
  const covered = (path: string) => new RegExp(`^${config.matcher[0]}$`).test(path);
  it("covers pages and leaves the Panel, Studio, API and files alone", () => {
    for (const p of ["/", "/tienda", "/noticias/una-noticia", "/publicaciones", "/apista"]) expect(covered(p), p).toBe(true);
    for (const p of ["/publicar", "/studio", "/studio/structure", "/api/revalidate", "/_next/static/a.js", "/robots.txt", "/brand/claw.png"]) {
      expect(covered(p), p).toBe(false);
    }
  });
});
