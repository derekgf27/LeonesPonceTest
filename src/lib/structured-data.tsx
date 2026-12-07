/**
 * schema.org JSON-LD for search engines (see Next "JSON-LD" guide).
 * Rendered as a <script> in the page; `<` is escaped to prevent HTML injection.
 */
import type { Game, Post } from "@/lib/types";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://leonesponcebsn.com").replace(/\/+$/, "");

const TEAM = {
  "@type": "SportsTeam",
  name: "Leones de Ponce",
  sport: "Basketball",
  url: SITE_URL,
  logo: `${SITE_URL}/brand/logo-mascot.png`,
  memberOf: { "@type": "SportsOrganization", name: "Baloncesto Superior Nacional (BSN)" },
  foundingDate: "1946",
  location: {
    "@type": "Place",
    name: "Auditorio Juan Pachín Vicéns",
    address: { "@type": "PostalAddress", addressLocality: "Ponce", addressRegion: "PR", addressCountry: "US" },
  },
} as const;

export function teamJsonLd(sameAs: string[] = []) {
  return { "@context": "https://schema.org", ...TEAM, sameAs };
}

export function gameJsonLd(game: Game) {
  const opponent = { "@type": "SportsTeam", name: game.opponent.name };
  const leones = { "@type": "SportsTeam", name: TEAM.name, url: SITE_URL };
  const start = new Date(game.date);
  return {
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    name: `Leones de Ponce ${game.home ? "vs" : "@"} ${game.opponent.name}`,
    sport: "Basketball",
    startDate: start.toISOString(),
    endDate: new Date(start.getTime() + 2 * 60 * 60 * 1000).toISOString(),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    homeTeam: game.home ? leones : opponent,
    awayTeam: game.home ? opponent : leones,
    location: game.venue ? { "@type": "Place", name: game.venue } : undefined,
    url: `${SITE_URL}/boletos/${encodeURIComponent(game.id)}`,
    offers: { "@type": "Offer", url: `${SITE_URL}/boletos`, availability: "https://schema.org/InStock" },
  };
}

export function articleJsonLd(post: Pick<Post, "slug" | "title" | "date" | "excerpt" | "image">) {
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: post.title,
    description: post.excerpt || undefined,
    datePublished: post.date,
    image: post.image ? [post.image] : undefined,
    url: `${SITE_URL}/noticias/${post.slug}`,
    publisher: { "@type": "Organization", name: TEAM.name, logo: { "@type": "ImageObject", url: TEAM.logo } },
  };
}

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
