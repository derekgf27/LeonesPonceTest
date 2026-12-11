import { NextResponse, type NextRequest } from "next/server";
import { LAUNCH, showsPrelaunch } from "@/lib/launch";
import { PUBLICAR_COOKIE, verifySession } from "@/lib/panel/auth-core";

const PAGE = "/muy-pronto";

/** The page's HTML, kept in memory: it only changes with a new release. */
let html: string | null = null;

/** Next drops the status of a rewrite, so the page is read from this same server and sent with our own. Null if that fails. */
async function prelaunchHtml(): Promise<string | null> {
  if (html || process.env.NODE_ENV !== "production") return html;
  try {
    const res = await fetch(`http://127.0.0.1:${process.env.PORT ?? 3000}${PAGE}`, { signal: AbortSignal.timeout(5_000) });
    if (res.ok) html = await res.text();
  } catch {
    // Shown through a plain rewrite below.
  }
  return html;
}

/** Before launch, shows the "Muy pronto" page to everyone who isn't signed in to the Panel (see lib/launch.ts). */
export async function proxy(req: NextRequest) {
  if (req.nextUrl.pathname === PAGE) {
    // After launch the page has no use: send old visits home.
    return LAUNCH.gated ? NextResponse.next() : NextResponse.redirect(new URL("/", req.url));
  }
  const signedIn = Boolean(
    verifySession(req.cookies.get(PUBLICAR_COOKIE)?.value, process.env.PUBLICAR_SECRET ?? "", Date.now()),
  );
  if (!showsPrelaunch({ gated: LAUNCH.gated, host: req.headers.get("host"), signedIn })) return NextResponse.next();

  const body = await prelaunchHtml();
  if (!body) return NextResponse.rewrite(new URL(PAGE, req.url), { headers: { "Cache-Control": "no-store" } });
  // 503 + Retry-After: tells Google this is a short pause, so it keeps the site's pages.
  return new NextResponse(body, {
    status: 503,
    headers: { "Content-Type": "text/html; charset=utf-8", "Retry-After": "86400", "Cache-Control": "no-store" },
  });
}

export const config = {
  // Every page except the Panel, Studio, API routes, Next's own files and anything with an extension (images, robots.txt).
  matcher: ["/((?!(?:publicar|studio|api|_next)(?:/|$)|.*\\.[^/]+$).*)"],
};
