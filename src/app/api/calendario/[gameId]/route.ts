import { getGames } from "@/lib/data";
import { gameToIcs } from "@/lib/ics";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://leonesponcebsn.com";

/** GET /api/calendario/[gameId] → downloadable .ics for that game. */
export async function GET(_req: Request, { params }: { params: Promise<{ gameId: string }> }) {
  const { gameId } = await params;
  const id = decodeURIComponent(gameId);
  const game = (await getGames()).find((g) => g.id === id);
  if (!game) return new Response("Juego no encontrado", { status: 404 });

  const ics = gameToIcs(game, { siteUrl: SITE_URL, stamp: Date.now() });
  const filename = `leones-${game.id.replace(/[^\w-]+/g, "-")}.ics`;
  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "public, max-age=300",
    },
  });
}
