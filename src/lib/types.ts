import type { PortableTextBlock } from "next-sanity";

export type PostCategory = "fichajes" | "juegos" | "comunicados" | "comunidad";

export interface Post {
  slug: string;
  title: string;
  date: string;
  category: PostCategory;
  excerpt: string;
  image: string | null;
  imageAlt: string | null;
  featured: boolean;
  body: PortableTextBlock[] | null;
  html: string | null;
  playerSlugs: string[];
}

export type PostSummary = Omit<Post, "body" | "html">;

export interface MediaItem {
  id: string;
  caption: string;
  date: string;
  image: string | null;
  youtubeId: string | null;
  showOnHome: boolean;
}

export interface Product {
  name: string;
  url: string;
  image: string | null;
  /** Always AC Sports' current price (lib/acsports.ts); null when it can't be read. */
  price: number | null;
  /** AC Sports' regular price while the product is on sale. */
  compareAt: number | null;
  /** Sizes cost different amounts: shown as "Desde". */
  fromPrice?: boolean;
  badge: string | null;
  spotlight: boolean;
  /** False when the product's AC Sports page is gone (404): cards say "Próximamente" and open the store instead. */
  live?: boolean;
}

export interface Player {
  slug: string;
  name: string;
  /** Jersey number as worn: "00" and "0" are different numbers. Sort with `jerseyOrder`. */
  number: string | null;
  position: string | null;
  isImport: boolean;
  height: string | null;
  weight: string | null;
  birthDate: string | null;
  hometown: string | null;
  nationality: string | null;
  college: string | null;
  photo: string | null;
  stats: { ppg: number | null; rpg: number | null; apg: number | null } | null;
  /** Whole BSN career (all teams), per-game averages and shooting percentages. */
  career: PlayerCareer | null;
  /** BSN profile link set in Sanity; overrides the automatic name match. */
  bsnUrl: string | null;
  bio: PortableTextBlock[] | null;
  jersey: Product | null;
}

export interface PlayerCareer {
  firstYear: number | null;
  lastYear: number | null;
  seasons: number | null;
  games: number | null;
  ppg: number | null;
  rpg: number | null;
  apg: number | null;
  /** Percentages, 0–100. */
  fgPct: number | null;
  threePct: number | null;
  ftPct: number | null;
}

export interface Staff {
  name: string;
  role: string;
  photo: string | null;
}

export interface Team {
  slug: string;
  name: string;
  logo: string | null;
}

export interface Game {
  id: string;
  date: string;
  opponent: Team;
  home: boolean;
  venue: string | null;
  phase: string | null;
  leonesScore: number | null;
  opponentScore: number | null;
  ticketUrl: string | null;
  broadcast: string | null;
  recapSlug: string | null;
  /** BSN game id of the box score (/juegos/marcador/[id]), once the game is final on BSN. */
  boxScoreId?: string | null;
}

/** The home page's "Último juego" card. */
export interface LastGame {
  date: string;
  home: boolean;
  venue: string | null;
  opponent: Team;
  us: number;
  them: number;
  result: "W" | "L";
  /** Points per period (empty when only the final score is known). */
  periods: { us: number; them: number; overtime: boolean }[];
  /** Leones top scorer, rebounder and passer in the game. */
  leaders: { key: "pts" | "reb" | "ast"; name: string; slug: string | null; value: number }[];
  /** Our full box score page, when BSN has the game. */
  boxHref: string | null;
  recapHref: string | null;
}

export interface StandingsTable {
  name: string;
  rows: { team: Team; w: number; l: number; diff: number }[];
}

export interface Sponsor {
  name: string;
  logo: string | null;
  url: string | null;
  tier: "principal" | "oficial" | "aliado";
}

export interface Video {
  youtubeId: string;
  title: string;
}

export interface SiteSettings {
  announcement: { text: string; href: string | null } | null;
  heroKicker: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroImages: string[];
  heroVideoUrl: string | null;
  nextGameId: string | null;
  ticketsUrl: string;
  seasonTicketsUrl: string | null;
  storeUrl: string;
  printifyStoreUrl: string;
  /** Off: /tienda says "coming soon" and products, jerseys and store links are hidden. */
  storeOpen: boolean;
  contactEmail: string | null;
  phone: string;
  address: string;
  social: { facebook: string; instagram: string; x: string; youtube: string };
  videos: Video[];
}
