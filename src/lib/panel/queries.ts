/** Server-side only (uses the write token). Imported only from server components and Server Actions. */
import { getWriteClient } from "@/lib/publicar";
import type { PostCategory, Sponsor } from "@/lib/types";

/** Panel reads go through the authenticated, CDN-less client so staff see drafts and their latest edits. */

const baseId = (id: string) => id.replace(/^drafts\./, "");

/* ---------- news (with drafts) ---------- */

export type PostStatus = "published" | "draft" | "changes";

export type PanelPost = {
  _id: string;
  title: string;
  slug: string;
  publishedAt: string;
  category: PostCategory;
  excerpt: string;
  featured: boolean;
  imageUrl: string | null;
  imageAlt: string | null;
  hasMainImage: boolean;
  body: unknown;
  hasLegacyHtml: boolean;
  /** Published id (without "drafts."). */
  id: string;
  status: PostStatus;
};

const POST_FIELDS = `
  _id, title, "slug": slug.current, publishedAt, "category": coalesce(category, "comunicados"),
  "excerpt": coalesce(excerpt, ""), "featured": coalesce(featured, false),
  "imageUrl": coalesce(mainImage.asset->url, legacyImageUrl), "imageAlt": mainImage.alt,
  "hasMainImage": defined(mainImage.asset), "hasLegacyHtml": defined(legacyHtml)`;

/** Published docs merged with their drafts: the draft wins for display, status says which. */
function mergeDrafts<T extends { _id: string }>(docs: T[]): (T & { id: string; status: PostStatus })[] {
  const byBase = new Map<string, { pub?: T; draft?: T }>();
  for (const d of docs) {
    const b = baseId(d._id);
    const entry = byBase.get(b) ?? {};
    if (d._id.startsWith("drafts.")) entry.draft = d;
    else entry.pub = d;
    byBase.set(b, entry);
  }
  return [...byBase.entries()].map(([id, { pub, draft }]) => ({
    ...(draft ?? pub)!,
    id,
    status: draft ? (pub ? "changes" : "draft") : "published",
  }));
}

export const POSTS_PER_PAGE = 25;

export async function listPanelPosts({ q, page }: { q: string; page: number }) {
  const client = getWriteClient();
  if (!client) return { posts: [], total: 0 };
  const docs = await client.fetch<Omit<PanelPost, "id" | "status" | "body">[]>(
    `*[_type == "post"${q ? " && title match $q" : ""}]{ ${POST_FIELDS} }`,
    { q: q ? `*${q}*` : "" },
  );
  const merged = mergeDrafts(docs).sort(
    (a, b) =>
      // unpublished drafts first, then newest
      Number(b.status === "draft") - Number(a.status === "draft") || Date.parse(b.publishedAt ?? "") - Date.parse(a.publishedAt ?? ""),
  );
  const start = (page - 1) * POSTS_PER_PAGE;
  return { posts: merged.slice(start, start + POSTS_PER_PAGE) as PanelPost[], total: merged.length };
}

/** Editable version of a post: its draft if one exists, else the published doc. */
export async function getPanelPost(id: string): Promise<PanelPost | null> {
  const client = getWriteClient();
  if (!client) return null;
  const docs = await client.fetch<Omit<PanelPost, "id" | "status">[]>(
    `*[_type == "post" && _id in [$id, $draft]]{ ${POST_FIELDS}, body }`,
    { id: baseId(id), draft: `drafts.${baseId(id)}` },
  );
  return (mergeDrafts(docs)[0] as PanelPost | undefined) ?? null;
}

/** Full draft-or-published post for the staff preview page. */
export async function getPreviewPost(id: string) {
  const client = getWriteClient();
  if (!client) return null;
  const docs = await client.fetch<
    { _id: string; title: string; publishedAt: string; category: PostCategory; excerpt: string | null; image: string | null; imageAlt: string | null; body: unknown; html: string | null; slug: string }[]
  >(
    `*[_type == "post" && _id in [$id, $draft]]{
      _id, title, publishedAt, "category": coalesce(category, "comunicados"), excerpt, "slug": slug.current,
      "image": coalesce(mainImage.asset->url, legacyImageUrl), "imageAlt": mainImage.alt,
      "body": body[]{..., _type == "image" => {..., "url": asset->url}}, "html": legacyHtml
    }`,
    { id: baseId(id), draft: `drafts.${baseId(id)}` },
  );
  return docs.find((d) => d._id.startsWith("drafts.")) ?? docs[0] ?? null;
}

/* ---------- games ---------- */

export type PanelGame = {
  _id: string;
  date: string;
  home: boolean;
  venue: string | null;
  phase: string | null;
  broadcast: string | null;
  leonesScore: number | null;
  opponentScore: number | null;
  opponentId: string | null;
  opponentName: string;
};

export type PanelTeam = { _id: string; name: string; slug: string };

const GAME_FIELDS = `{
  _id, date, "home": coalesce(home, true), venue, phase, broadcast, leonesScore, opponentScore,
  "opponentId": opponent._ref, "opponentName": coalesce(opponent->name, "Por definir")
}`;

export async function listPanelGames() {
  const client = getWriteClient();
  if (!client) return [];
  return client.fetch<PanelGame[]>(`*[_type == "game" && !(_id in path("drafts.**"))] | order(date asc)${GAME_FIELDS}`);
}

export async function getPanelGame(id: string) {
  const client = getWriteClient();
  if (!client) return null;
  return client.fetch<PanelGame | null>(`*[_type == "game" && _id == $id][0]${GAME_FIELDS}`, { id });
}

/** All teams; `includeLeones` for standings, where the Leones have a row too. */
export async function listPanelTeams({ includeLeones = false } = {}) {
  const client = getWriteClient();
  if (!client) return [];
  return client.fetch<PanelTeam[]>(
    `*[_type == "team" && !(_id in path("drafts.**"))${includeLeones ? "" : ` && slug.current != "leones"`}] | order(name asc){ _id, name, "slug": slug.current }`,
  );
}

/* ---------- standings ---------- */

export type PanelStandingsTable = {
  _id: string;
  name: string;
  rows: { _key: string; teamId: string | null; teamName: string; w: number; l: number; diff: number }[];
};

export async function listPanelStandings() {
  const client = getWriteClient();
  if (!client) return [];
  return client.fetch<PanelStandingsTable[]>(
    `*[_type == "standingsTable" && !(_id in path("drafts.**"))] | order(order asc){
      _id, name, "rows": coalesce(rows[]{ _key, "teamId": team._ref, "teamName": coalesce(team->name, "?"), "w": coalesce(w, 0), "l": coalesce(l, 0), "diff": coalesce(diff, 0) }, [])
    }`,
  );
}

/* ---------- roster ---------- */

export type PanelPlayer = {
  _id: string;
  name: string;
  slug: string;
  number: number | null;
  /** Wears 00 (stored as number 0). */
  doubleZero: boolean;
  position: string | null;
  isImport: boolean;
  active: boolean;
  height: string | null;
  weight: string | null;
  birthDate: string | null;
  hometown: string | null;
  nationality: string | null;
  photoUrl: string | null;
};

const PLAYER_FIELDS = `{
  _id, name, "slug": slug.current, number, "doubleZero": coalesce(doubleZero, false), position, "isImport": coalesce(isImport, false), "active": active != false,
  height, weight, birthDate, hometown, nationality, "photoUrl": photo.asset->url
}`;

export async function listPanelPlayers() {
  const client = getWriteClient();
  if (!client) return [];
  const players = await client.fetch<PanelPlayer[]>(
    `*[_type == "player" && !(_id in path("drafts.**"))] | order(number asc, coalesce(doubleZero, false) desc, name asc)${PLAYER_FIELDS}`,
  );
  // Current roster first (GROQ can't order by a boolean expression); sort is stable, so number order holds.
  return players.sort((a, b) => Number(b.active) - Number(a.active));
}

export async function getPanelPlayer(id: string) {
  const client = getWriteClient();
  if (!client) return null;
  return client.fetch<PanelPlayer | null>(`*[_type == "player" && _id == $id][0]${PLAYER_FIELDS}`, { id });
}

/* ---------- sponsors ---------- */

export type PanelSponsor = {
  _id: string;
  name: string;
  tier: Sponsor["tier"];
  url: string | null;
  order: number | null;
  logoUrl: string | null;
  active: boolean;
};

const SPONSOR_FIELDS = `{ _id, name, "tier": coalesce(tier, "oficial"), url, order, "logoUrl": coalesce(logo.asset->url, legacyLogoUrl), "active": active != false }`;

export async function listPanelSponsors() {
  const client = getWriteClient();
  if (!client) return [];
  const sponsors = await client.fetch<PanelSponsor[]>(
    `*[_type == "sponsor" && !(_id in path("drafts.**"))] | order(order asc, name asc)${SPONSOR_FIELDS}`,
  );
  // Current sponsors first; sort is stable, so the site's order holds.
  return sponsors.sort((a, b) => Number(b.active) - Number(a.active));
}

export async function getPanelSponsor(id: string) {
  const client = getWriteClient();
  if (!client) return null;
  return client.fetch<PanelSponsor | null>(`*[_type == "sponsor" && _id == $id][0]${SPONSOR_FIELDS}`, { id });
}

/* ---------- historia (admins) ---------- */

export async function getPanelBannersPhoto() {
  const client = getWriteClient();
  if (!client) return null;
  return client.fetch<string | null>(`*[_id == "history"][0].bannersPhoto.asset->url`);
}

/* ---------- settings + media ---------- */

export async function getPanelSettings() {
  const client = getWriteClient();
  if (!client) return null;
  return client.fetch<{ announcement: { text?: string; href?: string } | null; nextGameId: string | null } | null>(
    `*[_id == "siteSettings"][0]{ announcement, "nextGameId": nextGame._ref }`,
  );
}

export type PanelSiteSettings = {
  storeOpen: boolean;
  ticketsUrl: string | null;
  contactEmail: string | null;
  phone: string | null;
  address: string | null;
  facebook: string | null;
  instagram: string | null;
  x: string | null;
  youtube: string | null;
};

/** What the Configuración section edits, as saved (empty fields fall back to the site's built-in values). */
export async function getPanelSiteSettings() {
  const client = getWriteClient();
  if (!client) return null;
  return client.fetch<PanelSiteSettings | null>(
    `*[_id == "siteSettings"][0]{ "storeOpen": storeOpen == true, ticketsUrl, contactEmail, phone, address, facebook, instagram, x, youtube }`,
  );
}

export async function listPanelMedia() {
  const client = getWriteClient();
  if (!client) return [];
  return client.fetch<{ _id: string; caption: string; publishedAt: string; imageUrl: string | null; youtubeUrl: string | null; showOnHome: boolean }[]>(
    `*[_type == "mediaItem" && !(_id in path("drafts.**"))] | order(publishedAt desc)[0...30]{
      _id, "caption": coalesce(caption, ""), publishedAt, "imageUrl": image.asset->url, youtubeUrl, "showOnHome": coalesce(showOnHome, true)
    }`,
  );
}

/* ---------- accounts + activity (private "panel." documents) ---------- */

export type PanelAccount = {
  _id: string;
  name: string;
  email: string;
  role: "admin" | "editor";
  active: boolean;
  /** Still on the temporary password an admin gave them. */
  temporaryPassword: boolean;
  createdAt: string | null;
};

export async function listPanelAccounts() {
  const client = getWriteClient();
  if (!client) return [];
  return client.fetch<PanelAccount[]>(
    `*[_type == "panelUser"] | order(name asc){ _id, name, email, "role": coalesce(role, "editor"), "active": active != false, "temporaryPassword": mustChangePassword == true, createdAt }`,
  );
}

export async function listActivity(limit = 60) {
  const client = getWriteClient();
  if (!client) return [];
  return client.fetch<{ _id: string; at: string; userName: string; action: string; target: string | null }[]>(
    `*[_type == "panelLog"] | order(at desc)[0...$limit]{ _id, at, userName, action, target }`,
    { limit },
  );
}

export type PanelInquiry = {
  _id: string;
  kind: "sponsor" | "season";
  status: "nuevo" | "contactado" | "cerrado";
  createdAt: string;
  name: string;
  email: string;
  phone: string | null;
  message: string | null;
  locale: "es" | "en";
  company: string | null;
  interests: string[] | null;
  wantsDeck: boolean | null;
  seats: number | null;
};

/** Requests from the site's forms, newest first (private "panel.inquiry.*" docs). */
export async function listInquiries(kind?: "sponsor" | "season", limit = 200) {
  const client = getWriteClient();
  if (!client) return [];
  return client.fetch<PanelInquiry[]>(
    `*[_type == "inquiry" && (!defined($kind) || kind == $kind)] | order(createdAt desc)[0...$limit]{
      _id, kind, status, createdAt, name, email, phone, message, locale, company, interests, wantsDeck, seats
    }`,
    { kind: kind ?? null, limit },
  );
}

export async function countNewInquiries() {
  const client = getWriteClient();
  if (!client) return 0;
  return client.fetch<number>(`count(*[_type == "inquiry" && status == "nuevo"])`).catch(() => 0);
}
