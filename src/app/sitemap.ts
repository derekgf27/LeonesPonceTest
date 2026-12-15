import type { MetadataRoute } from "next";
import { getGames, getNow, getPlayers, getPosts, getRetiredNumbers, splitGames } from "@/lib/data";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://leonesponcebsn.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, players, games, now, retired] = await Promise.all([getPosts({ limit: 1000 }), getPlayers(), getGames(), getNow(), getRetiredNumbers()]);
  const upcoming = splitGames(games, now).upcoming;
  const pages = ["", "/noticias", "/equipo", "/calendario", "/boletos", "/tienda", "/historia", "/auspiciadores", "/contacto", "/privacidad"];
  return [
    ...pages.map((p) => ({ url: `${siteUrl}${p}`, changeFrequency: "daily" as const, priority: p ? 0.8 : 1 })),
    ...posts.map((p) => ({ url: `${siteUrl}/noticias/${p.slug}`, lastModified: p.date, priority: 0.6 })),
    ...players.map((p) => ({ url: `${siteUrl}/equipo/${p.slug}`, priority: 0.5 })),
    ...retired.map((r) => ({ url: `${siteUrl}/historia/retirados/${r.number}`, priority: 0.5 })),
    ...upcoming.map((g) => ({ url: `${siteUrl}/boletos/${encodeURIComponent(g.id)}`, priority: 0.7 })),
  ];
}
