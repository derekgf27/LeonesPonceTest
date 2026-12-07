// Readers for the old WordPress/SportsPress site and the AC Sports store.
// Shared by fetch-seed.mjs and import-wp.ts.

const WP = "https://leonesponcebsn.com/wp-json";
const STORE = "https://acsports.shop/leones-basketball/";
const LEONES_TEAM_ID = 57;

async function json(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

export const decode = (s = "") =>
  s
    .replace(/&#8211;/g, "–")
    .replace(/&#8212;/g, "—")
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/&#8216;|&#8217;/g, "'")
    .replace(/&#038;|&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));

export const stripTags = (html = "") => decode(html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());

export function guessCategory(title) {
  const t = title.toLowerCase();
  if (/(firma|renuev|extiend|asegur|import|llega|integra|contrat|refuerzo)/.test(t)) return "fichajes";
  if (/(vence|caen|cae |serie|juego|empata|arrolla|defienden|ventaja|campeon|subcampe|resucita|final|gana|roba|delantera)/.test(t)) return "juegos";
  return "comunicados";
}

function toPost(p) {
  const title = decode(p.title.rendered);
  return {
    slug: p.slug,
    title,
    date: p.date,
    excerpt: stripTags(p.excerpt.rendered).replace(/\s*\[…\]|\s*\.\.\.$/, "").slice(0, 240),
    image: p._embedded?.["wp:featuredmedia"]?.[0]?.source_url ?? null,
    html: p.content.rendered,
    category: guessCategory(title),
  };
}

/** Latest posts. Pass `limit: Infinity` to page through every post. */
export async function getPosts({ limit = 24 } = {}) {
  const posts = [];
  for (let page = 1; posts.length < limit; page++) {
    const res = await fetch(`${WP}/wp/v2/posts?per_page=100&page=${page}&_embed=wp:featuredmedia`);
    if (res.status === 400) break;
    if (!res.ok) throw new Error(`${res.status} posts page ${page}`);
    const batch = await res.json();
    posts.push(...batch.map(toPost));
    if (page >= Number(res.headers.get("x-wp-totalpages") ?? 1)) break;
  }
  return posts.slice(0, limit);
}

export async function getAboutHtml() {
  const [page] = await json(`${WP}/wp/v2/pages?slug=about-us`);
  return page?.content?.rendered ?? null;
}

export async function getTeams() {
  const raw = await json(`${WP}/sportspress/v2/teams?per_page=50&_embed`);
  return raw.map((t) => ({
    id: t.id,
    slug: t.slug,
    name: decode(t.title.rendered),
    logo: t._embedded?.["wp:featuredmedia"]?.[0]?.source_url ?? null,
  }));
}

export async function getSeasonId(name = "2026") {
  const seasons = await json(`${WP}/sportspress/v2/seasons?per_page=100`);
  return seasons.find((s) => s.name === name)?.id;
}

export async function getPositions() {
  const positions = await json(`${WP}/sportspress/v2/positions?per_page=100`);
  return Object.fromEntries(positions.map((p) => [p.id, p.name]));
}

export async function getPlayers(seasonId, positions) {
  const raw = await json(`${WP}/sportspress/v2/players?per_page=100&seasons=${seasonId}`);
  const seen = new Set();
  return raw
    .map((p) => ({
      slug: p.slug.replace(/-2$/, ""),
      name: decode(p.title.rendered),
      number: Number.isFinite(p.number) ? p.number : Number(p.number) || null,
      position: p.positions.map((id) => positions[id]).filter(Boolean)[0] ?? null,
      nationality: p.nationalities?.[0] === "pur" ? "Puerto Rico" : p.nationalities?.[0]?.toUpperCase() ?? null,
      photo: null,
      bio: stripTags(p.content.rendered) || null,
    }))
    .filter((p) => (seen.has(p.slug) ? false : seen.add(p.slug)))
    .sort((a, b) => (a.number ?? 99) - (b.number ?? 99));
}

export async function getGames(seasonId, teams) {
  const raw = await json(`${WP}/sportspress/v2/events?per_page=100&seasons=${seasonId}`);
  const venues = await json(`${WP}/sportspress/v2/venues?per_page=100`);
  const venueName = Object.fromEntries(venues.map((v) => [v.id, decode(v.name)]));
  const teamById = Object.fromEntries(teams.map((t) => [t.id, t]));
  return raw
    .map((e) => {
      const [homeId, awayId] = e.teams;
      const opponentId = homeId === LEONES_TEAM_ID ? awayId : homeId;
      const score = (id) => {
        const r = e.results?.[id];
        const v = r && !Array.isArray(r) ? r.points ?? r.t ?? null : null;
        return v === "" || v == null ? null : Number(v);
      };
      return {
        slug: e.slug,
        date: e.date,
        opponent: teamById[opponentId]?.slug ?? null,
        home: e.venues.some((v) => /pach/i.test(venueName[v] ?? "")),
        venue: venueName[e.venues[0]] ?? null,
        leonesScore: score(LEONES_TEAM_ID),
        opponentScore: score(opponentId),
      };
    })
    .sort((a, b) => a.date.localeCompare(b.date));
}

export async function getStandings(teams) {
  const tables = await json(`${WP}/sportspress/v2/tables?per_page=10`);
  const teamById = Object.fromEntries(teams.map((t) => [String(t.id), t]));
  return tables
    .map((t) => ({
      name: decode(t.title.rendered).replace("SECCIÓN", "Sección"),
      rows: Object.entries(t.data)
        .filter(([id]) => id !== "0")
        .map(([id, r]) => ({
          team: teamById[id]?.slug ?? r.name.toLowerCase(),
          w: Number(r.w),
          l: Number(r.l),
          pct: r.pct,
          diff: Number(r.diff),
          pos: Number(r.pos),
        }))
        .sort((a, b) => a.pos - b.pos),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function getProducts(limit = 12) {
  const html = await (await fetch(STORE)).text();
  const items = html.split(/<li class="[^"]*\btype-product\b/).slice(1);
  const products = [];
  for (const it of items) {
    const url = it.match(/href="(https:\/\/acsports\.shop\/product\/[^"]+)"/)?.[1];
    const title = it.match(/class="product-name"[^>]*>\s*([^<]+)</)?.[1];
    const img = it.match(/<img[^>]+data-original="([^"]+)"/)?.[1];
    const priceBlock = it.match(/<span class="price">([\s\S]*?)<\/span>\s*<\/a>/)?.[1] ?? "";
    const prices = [...priceBlock.matchAll(/<\/span>([0-9]+\.[0-9]{2})<\/bdi>/g)].map((m) => Number(m[1]));
    if (!url || !title) continue;
    products.push({
      name: decode(title).trim().replace(/\s+/g, " "),
      url,
      image: img ?? null,
      price: priceBlock.includes("<del") ? prices[1] : prices.length ? Math.min(...prices) : null,
      compareAt: priceBlock.includes("<del") ? prices[0] : null,
    });
  }
  const unique = [...new Map(products.map((p) => [p.url, p])).values()];
  return unique.slice(0, limit);
}
