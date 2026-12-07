// Copies every photo that still loads from the old WordPress site into Sanity's image CDN, so nothing breaks
// when leonesponcebsn.com moves to the new site. Only the image fields are touched:
//   post.legacyImageUrl → mainImage   featuredProduct.legacyImageUrl → image
//   team/sponsor.legacyLogoUrl → logo  post/history.legacyHtml → <img>/<a> URLs rewritten to the CDN
// Every other field (and any edit made in the Studio or Panel) is left alone: each document is patched with
// its current revision, so a document edited while this runs is skipped and picked up by the next run.
//
// Safe to re-run: documents with nothing left on WordPress are skipped, and Sanity stores identical files once.
//
// Usage:
//   npm run migrate:wp-images -- --dry-run   # list what would move, write nothing
//   npm run migrate:wp-images
//
// Requires NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET and SANITY_WRITE_TOKEN (Editor) in .env.local.

import { createClient } from "@sanity/client";
import { existsSync } from "node:fs";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

const DRY_RUN = process.argv.includes("--dry-run");
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";
const token = process.env.SANITY_WRITE_TOKEN;
if (!projectId || !token) {
  console.error("Missing NEXT_PUBLIC_SANITY_PROJECT_ID or SANITY_WRITE_TOKEN in .env.local.");
  process.exit(1);
}
const client = createClient({ projectId, dataset, token, apiVersion: "2026-11-01", useCdn: false, perspective: "raw" });

/** Any file under the old site's uploads folder (the site also served it from /wp/wp-content/). */
const WP_URL = /https?:\/\/(?:www\.)?leonesponcebsn\.com\/(?:wp\/)?wp-content\/uploads\/[^\s"'<>()]+/gi;
const isWp = (v: unknown): v is string => typeof v === "string" && /leonesponcebsn\.com\/(?:wp\/)?wp-content\//i.test(v);
const normalize = (url: string) => url.replace(/^http:/i, "https:").replace(/\/\/www\./i, "//").replace(/\/wp\/wp-content\//i, "/wp-content/");

/** Field moves: legacy URL field → image field, per document type. */
const MOVES: Record<string, [legacy: string, image: string]> = {
  post: ["legacyImageUrl", "mainImage"],
  featuredProduct: ["legacyImageUrl", "image"],
  team: ["legacyLogoUrl", "logo"],
  sponsor: ["legacyLogoUrl", "logo"],
};

type Doc = { _id: string; _type: string; _rev: string; legacyHtml?: string; [key: string]: unknown };
type Asset = { id: string; url: string };

const assets = new Map<string, Promise<Asset | null>>();
const failed = new Map<string, string>();

/** Uploads a WordPress file once per run; null if it can't be fetched (already gone, not an image…). */
function upload(rawUrl: string): Promise<Asset | null> {
  const url = normalize(rawUrl);
  let p = assets.get(url);
  if (!p) {
    p = (async () => {
      try {
        const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
        const type = res.headers.get("content-type") ?? "";
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        if (!type.startsWith("image/")) throw new Error(`not an image (${type || "no type"})`);
        const body = Buffer.from(await res.arrayBuffer());
        if (DRY_RUN) return { id: "dry-run", url };
        const filename = decodeURIComponent(new URL(url).pathname.split("/").pop() ?? "image");
        const asset = await client.assets.upload("image", body, { filename, contentType: type });
        return { id: asset._id, url: asset.url };
      } catch (err) {
        failed.set(url, (err as Error).message);
        return null;
      }
    })();
    assets.set(url, p);
  }
  return p;
}

/** Rewrites the old site's file URLs in imported HTML. Size variants (srcset) are dropped: the site never shows them. */
async function migrateHtml(html: string): Promise<{ html: string; left: number }> {
  const stripped = html.replace(/\s(?:data-(?:lazy-)?)?(?:srcset|sizes)\s*=\s*("[^"]*"|'[^']*')/gi, "");
  const urls = [...new Set(stripped.match(WP_URL) ?? [])];
  const moved = new Map<string, string>();
  for (const u of urls) {
    const a = await upload(u);
    if (a) moved.set(u, a.url);
  }
  return { html: stripped.replace(WP_URL, (u) => moved.get(u) ?? u), left: urls.length - moved.size };
}

async function migrate(doc: Doc) {
  const set: Record<string, unknown> = {};
  const unset: string[] = [];
  let left = 0;

  const move = MOVES[doc._type];
  if (move && isWp(doc[move[0]])) {
    const [legacy, image] = move;
    const current = doc[image] as { asset?: unknown } | undefined;
    if (current?.asset) {
      unset.push(legacy); // an image was already chosen in the Studio or Panel; the old URL was only a fallback
    } else {
      const a = await upload(doc[legacy] as string);
      if (a) {
        set[image] = { ...(current ?? {}), _type: "image", asset: { _type: "reference", _ref: a.id } };
        unset.push(legacy);
      } else left++;
    }
  }

  if (isWp(doc.legacyHtml)) {
    const r = await migrateHtml(doc.legacyHtml);
    if (r.html !== doc.legacyHtml) set.legacyHtml = r.html;
    left += r.left;
  }

  if (!Object.keys(set).length && !unset.length) return { changed: false, left, conflict: false };
  if (DRY_RUN) return { changed: true, left, conflict: false };
  try {
    await client.patch(doc._id).ifRevisionId(doc._rev).set(set).unset(unset).commit({ visibility: "async" });
    return { changed: true, left, conflict: false };
  } catch (err) {
    console.warn(`  ${doc._id}: skipped (${(err as Error).message}); run again to retry`);
    return { changed: false, left, conflict: true };
  }
}

const docs = await client.fetch<Doc[]>(
  `*[!(_id in path("panel.**")) && (defined(legacyImageUrl) || defined(legacyLogoUrl) || defined(legacyHtml))]`,
);
const todo = docs.filter((d) => isWp(d.legacyImageUrl) || isWp(d.legacyLogoUrl) || isWp(d.legacyHtml));
console.log(`${DRY_RUN ? "Dry run: nothing will be written.\n" : ""}${todo.length} documents still use WordPress files (${projectId}/${dataset}).`);

let changed = 0;
let conflicts = 0;
let left = 0;
// A few at a time, to be gentle with the old server.
for (let i = 0; i < todo.length; i += 4) {
  const results = await Promise.all(todo.slice(i, i + 4).map(migrate));
  for (const r of results) {
    if (r.changed) changed++;
    if (r.conflict) conflicts++;
    left += r.left;
  }
  process.stdout.write(`\r  ${Math.min(i + 4, todo.length)}/${todo.length}`);
}

const copied = (await Promise.all(assets.values())).filter(Boolean).length;
console.log(`\n${DRY_RUN ? "Would update" : "Updated"} ${changed} documents; ${copied} files ${DRY_RUN ? "can be copied" : "copied"}.`);
if (conflicts) console.log(`${conflicts} documents changed while this ran; run again to finish them.`);
if (failed.size) {
  console.log(`\n${failed.size} files could not be copied (${left} references still point at WordPress):`);
  for (const [url, why] of failed) console.log(`  ${why}  ${url}`);
}
