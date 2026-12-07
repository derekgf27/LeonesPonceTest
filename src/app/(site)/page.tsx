import type { Metadata } from "next";
import { HomeCiudad } from "@/components/home/HomeCiudad";
import { championships, legacyStats } from "@/content/site";
import {
  getGames,
  getHomeMediaPhotos,
  getHomeVideos,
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

export default async function HomePage() {
  const [settings, posts, players, games, standings, products, now, results] = await Promise.all([
    getSettings(),
    getPosts({ limit: 10 }),
    getPlayers(),
    getGames(),
    getStandings(),
    getProducts(),
    getNow(),
    getRecentResults(),
  ]);
  const postPhotos = posts.map((p) => p.image).filter((src): src is string => Boolean(src)).slice(4, 10);
  const [videos, photos] = await Promise.all([getHomeVideos(settings.videos), getHomeMediaPhotos(postPhotos)]);

  const { played, upcoming } = splitGames(games, now);
  const next = (settings.nextGameId && games.find((g) => g.id === settings.nextGameId)) || upcoming[0] || null;
  const recent = played.slice(-5).reverse();
  const leonesRow = standings.flatMap((t) => t.rows).find((r) => r.team.slug === "leones");
  const season = seasonState(games, results, now);
  const seasonRecord = leonesRow ? { w: leonesRow.w, l: leonesRow.l } : record(played);

  return (
    <>
      <JsonLd data={teamJsonLd(Object.values(settings.social))} />
      <HomeCiudad
      next={next}
      storeHref={shopPath("hero")}
      last={recent[0] ?? null}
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
      recent={recent}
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
