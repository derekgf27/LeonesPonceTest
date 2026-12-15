import { cacheLife, cacheTag } from "next/cache";
import seed from "@/content/seed.json";
import {
  championships,
  defaultSettings,
  defaultSponsors,
  defaultStaff,
  historyEras,
  type HistoryEra,
} from "@/content/site";
import { previewNow } from "@/lib/preview-clock";
import { seasonState, type SeasonState } from "@/lib/offseason";
import { mergeSeasonGames, teamFor } from "@/lib/season-games";
import { getAcSportsProducts, withAcSportsPrices, type PickedProduct } from "@/lib/acsports";
import { isSitePath } from "@/lib/store";
import { splitLineBreaks } from "@/lib/panel/format";
import {
  getBsnGame,
  getBsnPlayer,
  getBsnPlayerLines,
  getBsnRecentGames,
  getBsnRecord,
  getBsnRoster,
  getBsnSchedule,
  getBsnStandings,
  getBsnTeam,
  getBsnTeamSeasonStats,
} from "@/lib/bsn";
import {
  LEONES_CODE,
  bsnIdFrom,
  gameLeaders,
  leonesView,
  matchBsnRoster,
  type BsnGame,
  type BsnRosterEntry,
} from "@/lib/bsn-parse";
import {
  playerLinesFromRoster,
  teamStats,
  type PlayerStatLine,
  type TeamStats,
} from "@/lib/team-stats";
import { fixPlaceName } from "@/lib/place-names";
import { RETIRED_NUMBERS } from "@/content/retired-numbers";
import { sortRetired, type RetiredNumber } from "@/lib/retired-numbers";
import { withMockStats } from "@/lib/stats-mock";
import { client } from "@/sanity/client";
import type {
  Game,
  LastGame,
  MediaItem,
  Player,
  Post,
  PostCategory,
  PostSummary,
  Product,
  SiteSettings,
  Sponsor,
  Staff,
  StandingsTable,
  Team,
  Video,
} from "./types";

/** Extract a YouTube video id from a URL or bare id. */
export function youtubeIdFromUrl(
  raw: string | null | undefined,
): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (/^[\w-]{11}$/.test(trimmed)) return trimmed;
  try {
    const u = new URL(trimmed);
    if (u.hostname.includes("youtu.be")) {
      const id = u.pathname.split("/").filter(Boolean)[0];
      return id && /^[\w-]{11}$/.test(id) ? id : null;
    }
    const v = u.searchParams.get("v");
    if (v && /^[\w-]{11}$/.test(v)) return v;
    const embed = u.pathname.match(/\/(?:embed|shorts)\/([\w-]{11})/);
    return embed?.[1] ?? null;
  } catch {
    return null;
  }
}

async function query<T>(
  groq: string,
  params: Record<string, unknown> = {},
): Promise<T> {
  if (!client) throw new Error("Sanity client is not configured");
  return client.fetch<T>(groq, params);
}

const CROWD_HERO = "/media/hero-crowd.jpg";

/** Keep the crowd shot in the hero rotation, always last. */
function withCrowdLast(images: string[]) {
  const rest = images.filter((src) => !src.includes("hero-crowd"));
  return [...rest, CROWD_HERO];
}

// Seed fallback (used until Sanity is configured)

// WordPress dates are Puerto Rico local time without an offset.
const prDate = (d: string) =>
  /[zZ]|[+-]\d\d:\d\d$/.test(d) ? d : `${d}-04:00`;

const seedTeams: Record<string, Team> = Object.fromEntries(
  seed.teams.map((t) => [t.slug, { slug: t.slug, name: t.name, logo: t.logo }]),
);

const seedProducts: Product[] = seed.products.map((p, i) => ({
  name: p.name.replace(/\s+/g, " "),
  url: p.url,
  image: p.image,
  price: p.price,
  compareAt: p.compareAt,
  badge: p.compareAt ? "Oferta" : i === 0 ? "Nuevo" : null,
  spotlight: p.name.includes("Home Sublimated Jersey"),
}));

const seedPosts: Post[] = seed.posts.map((p, i) => ({
  slug: p.slug,
  title: p.title,
  date: prDate(p.date),
  category: p.category as PostCategory,
  excerpt: p.excerpt,
  image: p.image,
  imageAlt: null,
  featured: i === 0,
  body: null,
  html: p.html,
  playerSlugs: seed.players
    .filter((pl) => p.title.includes(pl.name.split(" ").at(-1) ?? "\0"))
    .map((pl) => pl.slug),
}));

const seedPlayers: Player[] = seed.players.map((p) => ({
  slug: p.slug,
  name: p.name,
  number: p.number != null ? String(p.number) : null,
  position: p.position,
  isImport: p.nationality !== "Puerto Rico",
  height: null,
  weight: null,
  birthDate: null,
  hometown: null,
  nationality: p.nationality,
  photo: p.photo,
  stats: null,
  career: null,
  bsnUrl: null,
  bio: null,
  jersey: seedProducts.find((x) => x.spotlight) ?? null,
}));

const seedGames: Game[] = seed.games.map((g) => ({
  id: g.slug,
  date: prDate(g.date),
  opponent: seedTeams[g.opponent ?? ""] ?? {
    slug: "tbd",
    name: "Por definir",
    logo: null,
  },
  home: g.home,
  venue: g.venue,
  phase: "Serie regular",
  leonesScore: g.leonesScore,
  opponentScore: g.opponentScore,
  ticketUrl: null,
  broadcast: null,
  recapSlug: null,
}));

const seedStandings: StandingsTable[] = seed.standings.map((t) => ({
  name: t.name,
  rows: t.rows.map((r) => ({
    team: seedTeams[r.team] ?? { slug: r.team, name: r.team, logo: null },
    w: r.w,
    l: r.l,
  })),
}));

function toSummary(post: Post): PostSummary {
  const summary: Partial<Post> = { ...post };
  delete summary.body;
  delete summary.html;
  return summary as PostSummary;
}

// GROQ projections

const POST_FIELDS = `
  "slug": slug.current, title, "date": publishedAt, "category": coalesce(category, "comunicados"),
  "excerpt": coalesce(excerpt, ""),
  "image": coalesce(mainImage.asset->url, legacyImageUrl), "imageAlt": mainImage.alt,
  "featured": coalesce(featured, false), "playerSlugs": coalesce(players[]->slug.current, [])`;

const POST_SUMMARY = `{${POST_FIELDS}}`;

/** No prices here: they always come from AC Sports (withAcSportsPrices). */
const PRODUCT = `{
  name, url, "image": coalesce(image.asset->url, legacyImageUrl), badge,
  "spotlight": coalesce(spotlight, false)
}`;

const TEAM = `{ "slug": slug.current, name, "logo": coalesce(logo.asset->url, legacyLogoUrl) }`;

const PLAYER = `{
  "slug": slug.current, name, "number": select(number == 0 && doubleZero == true => "00", defined(number) => string(number), null), position, "isImport": coalesce(isImport, false), height, weight,
  birthDate, hometown, nationality, "photo": photo.asset->url, stats, career, bsnUrl, bio,
  "jersey": jerseyProduct->${PRODUCT}
}`;

const GAME = `{
  "id": _id, date, "opponent": opponent->${TEAM}, "home": coalesce(home, true), venue, phase,
  leonesScore, opponentScore, ticketUrl, broadcast, "recapSlug": recap->slug.current
}`;

// Public API

/** No text, no bar; a link that isn't a page on this site (set in Studio, say) is dropped. */
function safeAnnouncement(a: SiteSettings["announcement"] | undefined): SiteSettings["announcement"] {
  if (!a?.text) return null;
  return { text: a.text, href: a.href && isSitePath(a.href) ? a.href : null };
}

/** While the store is closed, an announcement that points to it is hidden too. */
function withClosedStore(settings: SiteSettings): SiteSettings {
  const toStore = settings.announcement?.href?.startsWith("/tienda");
  return !settings.storeOpen && toStore
    ? { ...settings, announcement: null }
    : settings;
}

export async function getSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag("siteSettings");
  if (!client) {
    return withClosedStore({
      ...defaultSettings,
      heroImages: withCrowdLast(defaultSettings.heroImages),
    });
  }
  const s = await query<Record<string, unknown> | null>(
    `*[_id == "siteSettings"][0]{
      announcement, heroKicker, heroHeadline, heroSubheadline, "heroImages": heroImages[].asset->url, heroVideoUrl,
      "nextGameId": nextGame._ref, ticketsUrl, seasonTicketsUrl, storeUrl, printifyStoreUrl, storeOpen, contactEmail, phone, address,
      facebook, instagram, x, youtube, videos
    }`,
  );
  if (!s) return withClosedStore(defaultSettings);
  const pick = <K extends keyof SiteSettings>(k: K) =>
    (s[k] as SiteSettings[K]) || defaultSettings[k];
  return withClosedStore({
    announcement: safeAnnouncement(s.announcement as SiteSettings["announcement"]),
    heroKicker: pick("heroKicker"),
    heroHeadline: pick("heroHeadline"),
    heroSubheadline: pick("heroSubheadline"),
    heroImages: withCrowdLast(
      (s.heroImages as string[] | undefined)?.length
        ? (s.heroImages as string[])
        : defaultSettings.heroImages,
    ),
    heroVideoUrl: (s.heroVideoUrl as string) ?? null,
    nextGameId: (s.nextGameId as string) ?? null,
    ticketsUrl: pick("ticketsUrl"),
    seasonTicketsUrl: (s.seasonTicketsUrl as string) ?? null,
    storeUrl: pick("storeUrl"),
    printifyStoreUrl: pick("printifyStoreUrl"),
    storeOpen: s.storeOpen === true,
    contactEmail: (s.contactEmail as string) ?? null,
    phone: pick("phone"),
    address: fixPlaceName(pick("address")),
    social: {
      facebook: (s.facebook as string) || defaultSettings.social.facebook,
      instagram: (s.instagram as string) || defaultSettings.social.instagram,
      x: (s.x as string) || defaultSettings.social.x,
      youtube: (s.youtube as string) || defaultSettings.social.youtube,
    },
    videos: (s.videos as SiteSettings["videos"] | undefined)?.length
      ? (s.videos as SiteSettings["videos"])
      : defaultSettings.videos,
  });
}

export async function getPosts({
  limit = 100,
  category,
}: { limit?: number; category?: PostCategory } = {}): Promise<PostSummary[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("post");
  if (!client) {
    return seedPosts
      .filter((p) => !category || p.category === category)
      .slice(0, limit)
      .map(toSummary);
  }
  return query<PostSummary[]>(
    `*[_type == "post" && defined(slug.current) && ($category == null || category == $category)]
      | order(publishedAt desc)[0...$limit]${POST_SUMMARY}`,
    { limit, category: category ?? null },
  );
}

export async function getPost(slug: string): Promise<Post | null> {
  "use cache";
  cacheLife("days");
  cacheTag("post", `post:${slug}`);
  if (!client) return seedPosts.find((p) => p.slug === slug) ?? null;
  const post = await query<Post | null>(
    `*[_type == "post" && slug.current == $slug][0]{${POST_FIELDS},
      "body": body[]{..., _type == "image" => {..., "url": asset->url}}, "html": legacyHtml}`,
    { slug },
  );
  return post && { ...post, body: post.body ? splitLineBreaks(post.body) : null, html: post.html ?? null };
}

export async function getPostsForPlayer(
  slug: string,
  limit = 3,
): Promise<PostSummary[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("post");
  if (!client)
    return seedPosts
      .filter((p) => p.playerSlugs.includes(slug))
      .slice(0, limit)
      .map(toSummary);
  return query<PostSummary[]>(
    `*[_type == "post" && $slug in players[]->slug.current] | order(publishedAt desc)[0...$limit]${POST_SUMMARY}`,
    { slug, limit },
  );
}

/** Team per-game averages: BSN's (regular season), else worked out from the schedule's final scores. */
export async function getTeamStats(): Promise<TeamStats | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("bsn", "game");
  const [{ season }, full] = await Promise.all([
    getBsnTeam(),
    getBsnTeamSeasonStats(),
  ]);
  if (season) {
    // BSN's own team line when available (it counts every player, traded ones included); else summed from the roster.
    const { ppg, rpg, apg, ...more } = full ?? {
      ppg: season.ppg,
      rpg: season.rpg,
      apg: season.apg,
    };
    return {
      season: String(season.year),
      played: season.games,
      ppg: ppg ?? season.ppg,
      rpg: rpg ?? season.rpg,
      apg: apg ?? season.apg,
      oppPpg: null,
      more: full ? (more as TeamStats["more"]) : null,
    };
  }
  return teamStats(await getGames());
}

/**
 * The Estadísticas tab's player table: every player's season with the Leones from BSN (traded players included),
 * linked to our player pages where we have them. Falls back to the roster's averages if BSN can't be reached.
 */
export async function getPlayerStatLines(): Promise<PlayerStatLine[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("bsn", "player");
  const [lines, players, roster] = await Promise.all([
    getBsnPlayerLines(),
    getPlayers(),
    getBsnRoster(),
  ]);
  if (!lines.length) return playerLinesFromRoster(players);
  const byId = new Map(
    players.flatMap((p) => {
      const id = bsnIdFor(p, roster);
      return id ? [[id, p] as const] : [];
    }),
  );
  return lines.map(({ id, photo, ...line }) => {
    const ours = byId.get(id) ?? matchBsnRoster(line.name, players);
    void photo; // the table has no photos
    return {
      ...line,
      key: id,
      slug: ours?.slug ?? null,
      // Our roster's number wins: BSN sends numbers, so its "00" reads as 0.
      number: ours?.number ?? (line.number != null ? String(line.number) : null),
    };
  });
}

/** The player's BSN id: the profile link set in Sanity, else a name match on BSN's current roster. */
function bsnIdFor(player: Player, roster: BsnRosterEntry[]) {
  return (
    (player.bsnUrl && bsnIdFrom(player.bsnUrl)) ||
    matchBsnRoster(player.name, roster)?.id ||
    null
  );
}

const hasSeason = (
  s:
    | { ppg: number | null; rpg: number | null; apg: number | null }
    | null
    | undefined,
) => Boolean(s && (s.ppg != null || s.rpg != null || s.apg != null));

// Hourly (not daily): stats come live from BSN (lib/bsn.ts) and an outer cache's lifetime wins over inner ones.
async function loadPlayers(): Promise<Player[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("player", "bsn");
  const [players, roster, { storeOpen }] = await Promise.all([
    client
      ? query<Player[]>(
          `*[_type == "player" && active != false] | order(number asc, coalesce(doubleZero, false) desc)${PLAYER}`,
        )
      : seedPlayers,
    getBsnRoster(),
    getSettings(),
  ]);
  // BSN's season averages win; the Panel's numbers are the fallback. Photos: the Panel's first, else BSN's headshot.
  return Promise.all(
    players.map(async (p) => {
      const id = bsnIdFor(p, roster);
      const live = id ? roster.find((r) => r.id === id) : undefined;
      const stats =
        live && hasSeason(live)
          ? { ppg: live.ppg, rpg: live.rpg, apg: live.apg }
          : p.stats;
      const photo =
        p.photo ?? (id ? ((await getBsnPlayer(id))?.photo ?? null) : null);
      return withMockStats({
        ...p,
        stats,
        photo,
        jersey: storeOpen ? p.jersey : null,
      });
    }),
  );
}

export async function getPlayers(): Promise<Player[]> {
  return withJerseyPrices(await loadPlayers());
}

export async function getPlayer(slug: string): Promise<Player | null> {
  const player = await loadPlayer(slug);
  return player ? (await withJerseyPrices([player]))[0] : null;
}

/** Outside the players' hourly cache, so a jersey's price always matches /tienda. */
async function withJerseyPrices(players: Player[]): Promise<Player[]> {
  if (!client || !players.some((p) => p.jersey)) return players;
  const catalog = await getAcSportsProducts();
  return players.map((p) =>
    p.jersey ? { ...p, jersey: withAcSportsPrices([p.jersey], catalog)[0] ?? null } : p,
  );
}

async function loadPlayer(slug: string): Promise<Player | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("player", `player:${slug}`, "bsn");
  const [player, roster, { storeOpen }] = await Promise.all([
    client
      ? query<Player | null>(
          `*[_type == "player" && slug.current == $slug][0]${PLAYER}`,
          { slug },
        )
      : (seedPlayers.find((p) => p.slug === slug) ?? null),
    getBsnRoster(),
    getSettings(),
  ]);
  if (!player) return null;
  const id = bsnIdFor(player, roster);
  const live = id ? await getBsnPlayer(id) : null;
  // Season: the profile's regular season, else the team roster's line (same as the Equipo page), else the Panel.
  const fromRoster = id ? roster.find((r) => r.id === id) : undefined;
  const season = [live?.season, fromRoster].find(hasSeason);
  return withMockStats({
    ...player,
    stats: season
      ? { ppg: season.ppg, rpg: season.rpg, apg: season.apg }
      : player.stats,
    career: live?.career ?? player.career,
    photo: player.photo ?? live?.photo ?? null,
    jersey: storeOpen ? player.jersey : null,
  });
}

export async function getStaff(): Promise<Staff[]> {
  "use cache";
  cacheLife("days");
  cacheTag("staff");
  if (!client) return defaultStaff;
  return query<Staff[]>(
    `*[_type == "staff"] | order(order asc){ name, role, "photo": photo.asset->url }`,
  );
}

/**
 * The latest season's games: BSN's schedule (playoffs, final scores, box scores) merged with the Panel's
 * games (tickets, broadcast, recap, and games BSN hasn't published yet). Panel games only if BSN can't be reached.
 */
export async function getGames(): Promise<Game[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("game", "team", "bsn");
  if (!client) return seedGames;
  // A wide window (last year to next year) so the cached list doesn't depend on the exact time; mergeSeasonGames picks the season.
  const year = new Date().getUTCFullYear();
  const [panel, teams, bsn] = await Promise.all([
    query<Game[]>(`*[_type == "game"] | order(date asc)${GAME}`),
    query<Team[]>(`*[_type == "team"]${TEAM}`),
    getBsnSchedule(`${year - 1}-01-01`, `${year + 1}-12-31`),
  ]);
  return mergeSeasonGames(panel, bsn, teams);
}

/** The standings as BSN publishes them; the Panel's tables only if BSN can't be reached. */
export async function getStandings(): Promise<StandingsTable[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("standingsTable", "team", "bsn");
  if (!client) return seedStandings;
  const bsn = await getBsnStandings();
  if (bsn.length) {
    const teams = await query<Team[]>(`*[_type == "team"]${TEAM}`);
    return bsn.map((t) => ({
      name: t.name,
      rows: t.rows.map((r) => ({ team: teamFor(r.code, r.nickname, teams), w: r.w, l: r.l })),
    }));
  }
  return query<StandingsTable[]>(
    `*[_type == "standingsTable"] | order(order asc){ name, "rows": rows[]{ "team": team->${TEAM}, w, l } }`,
  );
}

/** The featured products, with AC Sports' current prices: the same catalogue /tienda shows, so both always match. */
export async function getProducts(): Promise<Product[]> {
  // Closed store: no products anywhere, which also skips the slow AC Sports checks.
  if (!(await getSettings()).storeOpen) return [];
  if (!client) return seedProducts;
  const [picked, catalog] = await Promise.all([getPickedProducts(), getAcSportsProducts()]);
  return withAcSportsPrices(picked, catalog);
}

async function getPickedProducts(): Promise<PickedProduct[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("featuredProduct");
  return query<PickedProduct[]>(`*[_type == "featuredProduct"] | order(order asc)${PRODUCT}`);
}

export async function getSponsors(): Promise<Sponsor[]> {
  "use cache";
  cacheLife("days");
  cacheTag("sponsor");
  if (!client) return defaultSponsors;
  return query<Sponsor[]>(
    `*[_type == "sponsor" && active != false] | order(order asc){ name, "logo": coalesce(logo.asset->url, legacyLogoUrl), url, "tier": coalesce(tier, "oficial") }`,
  );
}

export async function getMediaItems({
  homeOnly = false,
  limit = 24,
}: { homeOnly?: boolean; limit?: number } = {}): Promise<MediaItem[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("mediaItem");
  if (!client) return [];
  const rows = await query<
    {
      id: string;
      caption: string;
      date: string;
      image: string | null;
      youtubeUrl: string | null;
      showOnHome: boolean;
    }[]
  >(
    `*[_type == "mediaItem" && ($homeOnly != true || showOnHome != false)]
      | order(publishedAt desc)[0...$limit]{
        "id": _id,
        "caption": coalesce(caption, ""),
        "date": publishedAt,
        "image": image.asset->url,
        youtubeUrl,
        "showOnHome": coalesce(showOnHome, true)
      }`,
    { homeOnly, limit },
  );
  return rows.map((r) => ({
    id: r.id,
    caption: r.caption,
    date: r.date,
    image: r.image,
    youtubeId: youtubeIdFromUrl(r.youtubeUrl),
    showOnHome: r.showOnHome,
  }));
}

/** Prefer mediaItem docs; fall back to siteSettings.videos during migration. */
export async function getHomeVideos(fallback: Video[]): Promise<Video[]> {
  const items = await getMediaItems({ homeOnly: true, limit: 12 });
  const fromDocs = items
    .filter((m): m is MediaItem & { youtubeId: string } => Boolean(m.youtubeId))
    .map((m) => ({ youtubeId: m.youtubeId, title: m.caption }));
  return fromDocs.length ? fromDocs : fallback;
}

export async function getHomeMediaPhotos(
  fallback: string[],
): Promise<string[]> {
  const items = await getMediaItems({ homeOnly: true, limit: 24 });
  const fromDocs = items
    .map((m) => m.image)
    .filter((src): src is string => Boolean(src));
  return fromDocs.length ? fromDocs.slice(0, 6) : fallback;
}

export interface History {
  intro: string | null;
  championships: number[];
  eras: (HistoryEra & { image?: string | null })[];
  html: string | null;
  /** The real banners hanging in the Pachín, uploaded in the Panel. */
  bannersPhoto: string | null;
}

export async function getHistory(): Promise<History> {
  "use cache";
  cacheLife("days");
  cacheTag("history");
  const fallback: History = {
    intro: null,
    championships,
    eras: historyEras,
    html: null,
    bannersPhoto: null,
  };
  if (!client) return fallback;
  const h = await query<Partial<History> | null>(
    `*[_id == "history"][0]{ intro, championships, "eras": eras[]{ years, title, text, "image": image.asset->url }, "html": legacyHtml, "bannersPhoto": bannersPhoto.asset->url }`,
  );
  return {
    intro: h?.intro ?? null,
    championships: h?.championships?.length ? h.championships : championships,
    eras: h?.eras?.length ? h.eras : historyEras,
    html: h?.html ?? null,
    bannersPhoto: h?.bannersPhoto ?? null,
  };
}

/** Retired numbers for the Historia wall, in the order the club retired them (kept in code: src/content/retired-numbers.ts). */
export async function getRetiredNumbers(): Promise<RetiredNumber[]> {
  return sortRetired(RETIRED_NUMBERS);
}

export async function getRetiredNumber(number: string): Promise<RetiredNumber | null> {
  return (await getRetiredNumbers()).find((r) => r.number === number) ?? null;
}

export async function getNow(): Promise<number> {
  "use cache";
  cacheLife("hours");
  return previewNow() ?? Date.now();
}

/**
 * The Leones' record (overall, home, away) as BSN shows it on the team page; null if BSN can't be reached.
 * BSN is the source of truth: the Panel's schedule may be missing games.
 */
export async function getLeonesRecord() {
  return getBsnRecord();
}

/** Offseason or not, and which season the latest games belong to (labels last season's numbers as such). */
export async function getSeasonState(): Promise<SeasonState> {
  const [games, results, now] = await Promise.all([
    getGames(),
    getRecentResults(),
    getNow(),
  ]);
  return seasonState(games, results, now);
}

// Derived helpers (pure; callers pass the current time so caching stays deterministic)

/** The Panel's game played around the same time as a BSN game (within a day and a half). */
function sameDayGame(iso: string, games: Game[]) {
  const at = new Date(iso).getTime();
  return (
    games.find(
      (g) => Math.abs(new Date(g.date).getTime() - at) < 36 * 3_600_000,
    ) ?? null
  );
}

/** A BSN game as the home page's "Último juego" card shows it. Recap from the Sanity game played the same day, if any. */
function lastGameFromBsn(
  game: BsnGame,
  players: Player[],
  games: Game[],
): LastGame | null {
  const v = leonesView(game);
  if (!v?.result) return null;
  const sameDay = sameDayGame(game.date, games);
  return {
    date: game.date,
    home: v.home,
    venue: game.venue,
    opponent: {
      slug: v.them.code.toLowerCase(),
      name: v.them.nickname,
      logo: v.them.logo,
    },
    us: v.us.score,
    them: v.them.score,
    result: v.result,
    periods: v.us.periods.map((us, i) => ({
      us,
      them: v.them.periods[i] ?? 0,
      overtime: game.overtime[i] ?? false,
    })),
    leaders: gameLeaders(v.us).map(({ key, player }) => {
      const ours = matchBsnRoster(player.name, players);
      return {
        key,
        name: ours?.name ?? player.name,
        slug: ours?.slug ?? null,
        value: player.line[key],
      };
    }),
    boxHref: `/juegos/marcador/${game.id}`,
    recapHref: sameDay?.recapSlug ? `/noticias/${sameDay.recapSlug}` : null,
  };
}

/** Same card from a Sanity result (BSN unreachable): score only. */
function lastGameFromSchedule(game: Game): LastGame {
  return {
    date: game.date,
    home: game.home,
    venue: game.venue,
    opponent: game.opponent,
    us: game.leonesScore ?? 0,
    them: game.opponentScore ?? 0,
    result: (game.leonesScore ?? 0) > (game.opponentScore ?? 0) ? "W" : "L",
    periods: [],
    leaders: [],
    boxHref: null,
    recapHref: game.recapSlug
      ? `/noticias/${game.recapSlug}`
      : `/juegos/${encodeURIComponent(game.id)}/resumen`,
  };
}

/**
 * The Leones' recent results for the home page's game box, newest first (up to 5): BSN box scores
 * (score by quarter, team leaders) when BSN can be reached, else the final scores entered in the Panel.
 */
export async function getRecentResults(): Promise<LastGame[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("bsn", "game", "player");
  const [bsn, games, players] = await Promise.all([
    getBsnRecentGames(),
    getGames(),
    getPlayers(),
  ]);
  const fromPanel = games
    .filter((g) => g.leonesScore != null && g.opponentScore != null)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);
  const panelLatest = fromPanel[0] ? new Date(fromPanel[0].date).getTime() : 0;
  const bsnLatest = bsn[0] ? new Date(bsn[0].date).getTime() : 0;
  // Prefer BSN unless the Panel already has a later result (BSN's page can lag a little after a game).
  if (bsn.length && panelLatest - bsnLatest <= 36 * 3_600_000) {
    const cards = bsn.flatMap((g) => lastGameFromBsn(g, players, games) ?? []);
    if (cards.length) return cards;
  }
  return fromPanel.map(lastGameFromSchedule);
}

/** A Leones game's full box score from BSN (for /juegos/marcador/[id]), with links to our player pages. */
export async function getBoxScore(gameId: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("bsn", "player", "game");
  const [game, players, games] = await Promise.all([
    getBsnGame(gameId),
    getPlayers(),
    getGames(),
  ]);
  if (!game) return null;
  const recapSlug = sameDayGame(game.date, games)?.recapSlug ?? null;
  const slugs: Record<string, string> = {};
  for (const team of [game.home, game.visitor]) {
    if (team.code !== LEONES_CODE) continue;
    for (const p of team.players) {
      const slug = matchBsnRoster(p.name, players)?.slug;
      if (slug) slugs[p.name] = slug;
    }
  }
  return {
    game,
    slugs,
    recapHref: recapSlug ? `/noticias/${recapSlug}` : null,
  };
}

export function splitGames(games: Game[], now: number) {
  const played = games.filter(
    (g) => g.leonesScore != null && g.opponentScore != null,
  );
  const upcoming = games.filter(
    (g) => g.leonesScore == null && new Date(g.date).getTime() > now,
  );
  return { played, upcoming };
}

export function record(games: Game[]) {
  return games.reduce(
    (acc, g) => {
      if (g.leonesScore == null || g.opponentScore == null) return acc;
      if (g.leonesScore > g.opponentScore) acc.w++;
      else acc.l++;
      return acc;
    },
    { w: 0, l: 0 },
  );
}
