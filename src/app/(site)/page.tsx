import type { Metadata } from "next";
import { HomeCiudad } from "@/components/home/HomeCiudad";
import { championships, legacyStats } from "@/content/site";
import {
  getGames,
  getHomeMediaPhotos,
  getHomeVideos,
  getLeonesRecord,
  getRecentResults,
  getNow,
  getPlayers,
  getPosts,
  getProducts,
  getSettings,
  getStandings,
  record,
  splitGames,
} from "@/lib/data";
import { seasonState } from "@/lib/offseason";
import { shopPath } from "@/lib/store";
import { JsonLd, teamJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/**
 * Skip the dev-only "blocking route" check here. Everything this page reads is cached ("use cache") and
 * `next build` prerenders it as static, but the home page pulls from Sanity, BSN and AC Sports at once: when those
 * caches refill slowly (or one request fails) the dev check flags "uncached data" even though nothing is.
 * Production is unaffected either way: visitors get the cached page while it refreshes in the background.
 */
export const instant = false;

export default async function HomePage() {
  const [settings, posts, players, games, standings, products, now, results, bsnRecord] = await Promise.all([
    getSettings(),
    getPosts({ limit: 10 }),
    getPlayers(),
    getGames(),
    getStandings(),
    getProducts(),
    getNow(),
    getRecentResults(),
    getLeonesRecord(),
  ]);
  const postPhotos = posts.map((p) => p.image).filter((src): src is string => Boolean(src)).slice(4, 10);
  const [videos, photos] = await Promise.all([getHomeVideos(settings.videos), getHomeMediaPhotos(postPhotos)]);

  const { played, upcoming } = splitGames(games, now);
  const next = (settings.nextGameId && games.find((g) => g.id === settings.nextGameId)) || upcoming[0] || null;
  const leonesRow = standings.flatMap((t) => t.rows).find((r) => r.team.slug === "leones");
  const season = seasonState(games, results, now);
  // BSN's record first, then the standings table, then the Panel's scores.
  const seasonRecord = bsnRecord ?? (leonesRow ? { w: leonesRow.w, l: leonesRow.l } : record(played));

  return (
    <>
      <JsonLd data={teamJsonLd(Object.values(settings.social))} />
      <HomeCiudad
      next={next}
      storeHref={settings.storeOpen ? shopPath("hero") : null}
      results={results}
      now={now}
      record={seasonRecord}
      posts={posts}
      products={products}
      players={players.map(({ slug, name, number, position, isImport, photo, stats }) => ({
        slug,
        name,
        number,
        position,
        isImport,
        photo,
        stats,
      }))}
      standings={standings}
      videos={videos}
      photos={photos}
      championships={championships}
      legacyStats={legacyStats}
      pastSeason={season.offseason ? season.season : null}
    />
    </>
  );
}
