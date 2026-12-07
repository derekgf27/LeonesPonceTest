// Imports the old WordPress content into Sanity: every news post, the 2026
// roster, BSN teams, the 2026 schedule, standings, store products, sponsors,
// staff, the Historia page and default site settings.
//
// Safe to re-run: documents use deterministic IDs and createOrReplace, so a
// second run updates instead of duplicating. Edits made in the Studio to
// imported documents are overwritten, so run it once before staff start editing.
//
// Usage:
//   npm run import:wp -- --dry-run          # fetch and report, write nothing
//   npm run import:wp                       # write, keep image URLs pointing at WordPress
//   npm run import:wp -- --upload-images    # also copy images into Sanity's asset CDN
//
// Requires NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET and
// SANITY_WRITE_TOKEN (Editor role) in .env.local.

import { createClient, type SanityClient } from "@sanity/client";
import { existsSync } from "node:fs";
import { championships, defaultSettings, defaultSponsors, defaultStaff, historyEras } from "../src/content/site.ts";
import {
  getAboutHtml,
  getGames,
  getPlayers,
  getPositions,
  getPosts,
  getProducts,
  getSeasonId,
  getStandings,
  getTeams,
} from "./wp.mjs";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

const DRY_RUN = process.argv.includes("--dry-run");
const UPLOAD_IMAGES = process.argv.includes("--upload-images");

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";
const token = process.env.SANITY_WRITE_TOKEN;

if (!DRY_RUN && (!projectId || !token)) {
  console.error("Missing NEXT_PUBLIC_SANITY_PROJECT_ID or SANITY_WRITE_TOKEN. Use --dry-run to test without them.");
  process.exit(1);
}

const client: SanityClient | null = DRY_RUN
  ? null
  : createClient({ projectId, dataset, token, apiVersion: "2026-11-01", useCdn: false });

type Doc = { _id: string; _type: string; [key: string]: unknown };

const id = (prefix: string, slug: string) =>
  `${prefix}-${decodeURIComponent(slug).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9_-]/g, "-")}`.slice(0, 120);
const ref = (_ref: string) => ({ _type: "reference", _ref });
const key = (i: number) => `k${i.toString(36)}`;
const prDate = (d: string) => (/[zZ]|[+-]\d\d:\d\d$/.test(d) ? new Date(d) : new Date(`${d}-04:00`)).toISOString();

const uploaded = new Map<string, string>();

async function imageField(url: string | null, legacyField: string, imageField: string) {
  if (!url) return {};
  if (!UPLOAD_IMAGES || !client) return { [legacyField]: url };
  try {
    let assetId = uploaded.get(url);
    if (!assetId) {
      const res = await fetch(url);
      if (!res.ok) throw new Error(String(res.status));
      const asset = await client.assets.upload("image", Buffer.from(await res.arrayBuffer()), {
        filename: decodeURIComponent(url.split("/").pop() ?? "image"),
      });
      assetId = asset._id;
      uploaded.set(url, assetId);
    }
    return { [imageField]: { _type: "image", asset: ref(assetId) } };
  } catch (err) {
    console.warn(`  image upload failed (${url}): ${(err as Error).message}; keeping URL`);
    return { [legacyField]: url };
  }
}

async function commit(label: string, docs: Doc[]) {
  console.log(`${label}: ${docs.length}`);
  if (!client || !docs.length) return;
  for (let i = 0; i < docs.length; i += 50) {
    const tx = client.transaction();
    for (const doc of docs.slice(i, i + 50)) tx.createOrReplace(doc);
    await tx.commit({ visibility: "async" });
  }
}

console.log(DRY_RUN ? "Dry run: nothing will be written.\n" : `Importing into ${projectId}/${dataset}\n`);

const [teams, seasonId, positions] = await Promise.all([getTeams(), getSeasonId("2026"), getPositions()]);
const [posts, players, games, standings, products, aboutHtml] = await Promise.all([
  getPosts({ limit: Infinity }),
  getPlayers(seasonId, positions),
  getGames(seasonId, teams),
  getStandings(teams),
  getProducts(24),
  getAboutHtml(),
]);

// Teams
const teamDocs: Doc[] = [];
for (const t of teams) {
  teamDocs.push({
    _id: id("team", t.slug),
    _type: "team",
    name: t.name,
    slug: { _type: "slug", current: t.slug },
    ...(await imageField(t.logo, "legacyLogoUrl", "logo")),
  });
}
await commit("Teams", teamDocs);

// Store products
const productDocs: Doc[] = [];
for (const [i, p] of products.entries()) {
  productDocs.push({
    _id: id("product", new URL(p.url).pathname.split("/").filter(Boolean).pop() ?? String(i)),
    _type: "featuredProduct",
    name: p.name,
    url: p.url,
    price: p.price,
    compareAt: p.compareAt,
    badge: p.compareAt ? "Oferta" : null,
    spotlight: p.name.includes("Home Sublimated Jersey"),
    order: i,
    ...(await imageField(p.image, "legacyImageUrl", "image")),
  });
}
await commit("Products", productDocs);
const jerseyId = productDocs.find((p) => p.spotlight)?._id;

// Players (2026 roster)
const playerDocs: Doc[] = players.map((p) => ({
  _id: id("player", p.slug),
  _type: "player",
  name: p.name,
  slug: { _type: "slug", current: p.slug },
  active: true,
  number: p.number,
  nationality: p.nationality,
  isImport: p.nationality !== "Puerto Rico",
  ...(jerseyId ? { jerseyProduct: ref(jerseyId) } : {}),
}));
await commit("Players", playerDocs);

// News posts
const postDocs: Doc[] = [];
for (const [i, p] of posts.entries()) {
  const mentioned = players.filter((pl) => p.title.includes(pl.name.split(" ").at(-1) ?? "\0"));
  postDocs.push({
    _id: id("post", p.slug),
    _type: "post",
    title: p.title,
    slug: { _type: "slug", current: decodeURIComponent(p.slug) },
    publishedAt: prDate(p.date),
    category: p.category,
    featured: i === 0,
    excerpt: p.excerpt,
    legacyHtml: p.html,
    players: mentioned.map((pl, k) => ({ ...ref(id("player", pl.slug)), _key: key(k) })),
    ...(await imageField(p.image, "legacyImageUrl", "mainImage")),
  });
  if (UPLOAD_IMAGES && i % 20 === 19) console.log(`  posts processed: ${i + 1}/${posts.length}`);
}
await commit("Posts", postDocs);

// 2026 schedule
await commit(
  "Games",
  games
    .filter((g) => g.opponent)
    .map((g) => ({
      _id: id("game", g.slug),
      _type: "game",
      opponent: ref(id("team", g.opponent!)),
      date: prDate(g.date),
      home: g.home,
      venue: g.venue,
      phase: "Serie regular",
      season: "2026",
      leonesScore: g.leonesScore,
      opponentScore: g.opponentScore,
    })),
);

// Standings
await commit(
  "Standings",
  standings.map((t, i) => ({
    _id: id("standings", t.name),
    _type: "standingsTable",
    name: t.name,
    order: i + 1,
    rows: t.rows.map((r, k) => ({ _key: key(k), _type: "standingsRow", team: ref(id("team", r.team)), w: r.w, l: r.l, diff: r.diff })),
  })),
);

// Sponsors and staff
const sponsorDocs: Doc[] = [];
for (const [i, s] of defaultSponsors.entries()) {
  sponsorDocs.push({
    _id: id("sponsor", s.name),
    _type: "sponsor",
    name: s.name,
    url: s.url,
    tier: s.tier,
    order: i,
    ...(await imageField(s.logo, "legacyLogoUrl", "logo")),
  });
}
await commit("Sponsors", sponsorDocs);
await commit(
  "Staff",
  defaultStaff.map((s, i) => ({ _id: id("staff", s.name), _type: "staff", name: s.name, role: s.role, order: i })),
);

// Historia
await commit("History", [
  {
    _id: "history",
    _type: "history",
    championships,
    eras: historyEras.map((e, k) => ({ _key: key(k), _type: "era", years: e.years, title: e.title, text: e.text })),
    legacyHtml: aboutHtml,
  },
]);

// Site settings: only created if missing so re-runs never overwrite staff edits.
const { social, videos, announcement, ...settings } = defaultSettings;
const settingsDoc: Doc = {
  _id: "siteSettings",
  _type: "siteSettings",
  ...Object.fromEntries(Object.entries(settings).filter(([k, v]) => v != null && k !== "heroImages" && k !== "nextGameId")),
  announcement,
  ...social,
  videos: videos.map((v, k) => ({ _key: key(k), _type: "video", ...v })),
};
console.log("Site settings: 1 (create if missing)");
if (client) await client.createIfNotExists(settingsDoc);

console.log("\nDone.");
