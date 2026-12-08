import { CiudadHero } from "@/components/ciudad/CiudadHero";
import { CiudadHistory } from "@/components/ciudad/CiudadHistory";
import { CiudadMedia } from "@/components/ciudad/CiudadMedia";
import { CiudadNews } from "@/components/ciudad/CiudadNews";
import { CiudadRoster, type RosterPlayer } from "@/components/ciudad/CiudadRoster";
import { CiudadScoreboard } from "@/components/ciudad/CiudadScoreboard";
import { CiudadShop } from "@/components/ciudad/CiudadShop";
import { Tx } from "@/components/ciudad/T";
import type { Game, LastGame, PostSummary, Product, StandingsTable, Video } from "@/lib/types";

export type HomeViewProps = {
  next: Game | null;
  /** null while the store is closed. */
  storeHref: string | null;
  /** Recent results for the hero's game box, newest first (BSN box scores when available). */
  results: LastGame[];
  now: number;
  record: { w: number; l: number };
  posts: PostSummary[];
  products: Product[];
  players: RosterPlayer[];
  standings: StandingsTable[];
  videos: Video[];
  photos: string[];
  championships: number[];
  /** Offseason: the season that just ended (its numbers are labelled as last season). Null in season. */
  pastSeason: number | null;
  legacyStats: { value: number; label: string; labelEn?: string; suffix?: string; plain?: boolean }[];
};

/** "Ciudad Señorial" home: a printed matchday poster for Ponce. All content comes from the data layer. */
export function HomeCiudad({
  next,
  storeHref,
  results,
  now,
  record,
  posts,
  products,
  players,
  standings,
  videos,
  photos,
  championships,
  legacyStats,
  pastSeason,
}: HomeViewProps) {
  return (
    <div data-home className="relative overflow-x-clip">
      <CiudadHero
        titles={championships.length}
        next={next}
        results={results}
        now={now}
        storeHref={storeHref}
      />
      <CiudadNews posts={posts} />
      <CiudadShop products={products} headingSize="lg" />
      <CiudadRoster
        players={players}
        kicker={
          pastSeason != null ? (
            <Tx es={`Roster ${pastSeason + 1} · Promedios de ${pastSeason}`} en={`${pastSeason + 1} roster · ${pastSeason} averages`} />
          ) : undefined
        }
      />
      <CiudadScoreboard results={results} record={record} standings={standings} pastSeason={pastSeason} />
      <CiudadHistory championships={championships} stats={legacyStats} headingSize="lg" />
      <CiudadMedia videos={videos} photos={photos} />
    </div>
  );
}
