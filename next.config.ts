import type { NextConfig } from "next";

// Old WordPress URLs (see docs/audit.md). First match wins, so specific rules
// come before the catch-alls.
const legacyRedirects: [source: string, destination: string][] = [
  ["/news", "/noticias"],
  ["/news/page/:n", "/noticias?pagina=:n"],
  ["/:yyyy(\\d{4})/:mm(\\d{2})/:dd(\\d{2})/:slug", "/noticias/:slug"],
  ["/category/:path*", "/noticias"],
  ["/tag/:path*", "/noticias"],
  ["/author/:path*", "/noticias"],
  ["/page/:n(\\d+)", "/noticias?pagina=:n"],
  // Date archives (/2025/, /2022/05/); full post URLs are matched above.
  ["/:yyyy(\\d{4})", "/noticias"],
  ["/:yyyy(\\d{4})/:mm(\\d{2})", "/noticias"],
  ["/:yyyy(\\d{4})/:mm(\\d{2})/:dd(\\d{2})", "/noticias"],
  ["/feed", "/noticias"],
  ["/comments/feed", "/noticias"],

  // Old player pages with no player in Sanity (checked against the WordPress sitemap, Dec 2026).
  ["/player/aleem-ford-2", "/equipo/aleem-ford"],
  ["/player/carlos-r-rivera", "/equipo#cuerpo-tecnico"],
  ["/player/:slug(angel-vassallo|carlos-yao-lopez|jordan-murphy|luis-lopez-martinez|matt-lopez|ricardo-chumin-erans)", "/equipo"],
  ["/player/:slug", "/equipo/:slug"],
  ["/list/:path*", "/equipo"],
  ["/team/leones", "/equipo"],
  ["/roster", "/equipo"],
  ["/wp/team/leones", "/equipo"],
  ["/staff/:path*", "/equipo#cuerpo-tecnico"],
  ["/position/:path*", "/equipo"],
  ["/role/:path*", "/equipo#cuerpo-tecnico"],

  ["/event/:path*", "/calendario"],
  ["/calendar/:path*", "/calendario"],
  ["/calendario-temporada-:rest", "/calendario"],
  ["/calendar-regular-season-2019", "/calendario"],
  ["/table/:path*", "/calendario"],
  ["/season/:path*", "/calendario"],
  ["/league/:path*", "/calendario"],
  ["/venue/auditorio-juan-pachin-vicens", "/contacto"],
  ["/venue/:path*", "/calendario"],
  // Other BSN teams' pages: opponents and standings live on the schedule.
  ["/team/:path*", "/calendario"],

  ["/tickets", "/boletos"],
  ["/purchase-tickets", "/boletos"],

  ["/shop", "/tienda?utm_content=legacy-shop"],
  ["/shop/:path*", "/tienda?utm_content=legacy-shop"],
  ["/cart", "/tienda?utm_content=legacy-cart"],
  ["/checkout", "/tienda?utm_content=legacy-checkout"],
  ["/my-account", "/tienda?utm_content=legacy-account"],
  ["/7064-2", "/tienda?utm_content=legacy-7064"],

  ["/about-us", "/historia"],
  ["/sponsors", "/auspiciadores"],
  ["/contact-us", "/contacto"],

  ["/sample-page", "/"],
  ["/typography", "/"],
  ["/shortcodes", "/"],
  ["/shortcodes-:rest", "/"],
  ["/shortcodes/:path*", "/"],
  ["/home-copy", "/"],
  ["/registration", "/"],
  ["/terms-and-conditions", "/privacidad"],
  // Staff bookmarks of the old admin: the Panel replaces it.
  ["/wp-admin", "/publicar"],
  ["/wp-admin/:path*", "/publicar"],
  ["/wp-login.php", "/publicar"],
  ["/album/:path*", "/"],
  ["/bwg_gallery/:path*", "/"],
];

// Preview-only switches are ignored outside `next dev`; say so loudly if a build sees them.
if (process.env.NODE_ENV === "production") {
  for (const flag of ["SITE_PREVIEW_NOW", "PRINTIFY_MOCK"]) {
    if (process.env[flag]?.trim()) {
      console.warn(`⚠ ${flag} is set but ignored in production builds (development preview only).`);
    }
  }
}

/**
 * Security headers on every response. The CSP only sets what can't break the site
 * (no framing by other sites, no plugins, forms only to us); a full script policy
 * would need per-request nonces, which turns off static pages.
 */
const securityHeaders = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // No payment=(): AC Sports' checkout runs in an iframe here and may use Apple Pay / Google Pay.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // Browsers only honour this over HTTPS; no includeSubDomains until every subdomain has a certificate.
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Review copies on Vercel (*.vercel.app) stay out of search results; the real domain is unaffected.
      {
        source: "/:path*",
        has: [{ type: "host", value: ".*\\.vercel\\.app" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
  async redirects() {
    return legacyRedirects.map(([source, destination]) => ({ source, destination, statusCode: 301 }));
  },
  cacheComponents: true,
  experimental: {
    // Staff Panel (/publicar) uploads phone photos through Server Actions (default limit is 1MB).
    serverActions: { bodySizeLimit: "10mb" },
  },
  partialPrefetching: true,
  images: {
    qualities: [60, 75, 90],
    remotePatterns: [
      new URL("https://leonesponcebsn.com/wp-content/uploads/**"),
      new URL("https://acsports.shop/wp-content/uploads/**"),
      new URL("https://cdn.sanity.io/images/**"),
      new URL("https://i.ytimg.com/vi/**"),
      new URL("https://images.printify.com/**"),
      // Printify mockups and custom uploads; these URLs carry query strings, so `search` is left open.
      { protocol: "https", hostname: "images-api.printify.com", pathname: "/**" },
      { protocol: "https", hostname: "d123s6f1z9g2wk.cloudfront.net", pathname: "/**" },
      // BSN player headshots (Sportradar CDN, ?size=… query), used with BSN's permission; see lib/bsn-parse.ts.
      { protocol: "https", hostname: "images.dc.connect.sportradar.com", pathname: "/**" },
      // BSN team logos (box scores on the home page and /juegos/marcador/…).
      new URL("https://bucketeer-ae1dd3bd-bbd2-4868-9768-9ee97911ae0e.s3.amazonaws.com/public/team-logos/**"),
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
