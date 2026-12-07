// Pulls current content from the old WordPress site and the AC Sports store
// into src/content/seed.json. The site renders this file whenever Sanity is
// not configured.
//
// Usage: npm run seed

import { mkdir, writeFile } from "node:fs/promises";
import { getGames, getPlayers, getPositions, getPosts, getProducts, getSeasonId, getStandings, getTeams } from "./wp.mjs";

const teams = await getTeams();
const seasonId = await getSeasonId("2026");
const positions = await getPositions();
const [posts, players, games, standings, products] = await Promise.all([
  getPosts({ limit: 24 }),
  getPlayers(seasonId, positions),
  getGames(seasonId, teams),
  getStandings(teams),
  getProducts(),
]);

await mkdir("src/content", { recursive: true });
await writeFile(
  "src/content/seed.json",
  JSON.stringify({ fetchedAt: new Date().toISOString(), teams, posts, players, games, standings, products }, null, 2),
);

console.log(
  `teams ${teams.length}, posts ${posts.length}, players ${players.length}, games ${games.length}, standings ${standings.length}, products ${products.length}`,
);
