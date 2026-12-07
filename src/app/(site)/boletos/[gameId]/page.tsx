import type { Metadata } from "next";
import { CalendarPlus } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type CSSProperties } from "react";
import { ArrowIcon, PinIcon, TicketIcon } from "@/components/icons";
import { LocalDate, Tx } from "@/components/ciudad/T";
import { TeamLogo } from "@/components/ui/TeamLogo";
import { getGames, getNow } from "@/lib/data";
import { gameJsonLd, JsonLd } from "@/lib/structured-data";

async function findGame(gameId: string) {
  const id = decodeURIComponent(gameId);
  const games = await getGames();
  return games.find((g) => g.id === id) ?? null;
}

export async function generateStaticParams() {
  const games = await getGames();
  return games.map((g) => ({ gameId: g.id }));
}

export async function generateMetadata({ params }: PageProps<"/boletos/[gameId]">): Promise<Metadata> {
  const { gameId } = await params;
  const game = await findGame(gameId);
  return {
    title: game ? `Boletos · ${game.home ? "vs" : "@"} ${game.opponent.name}` : "Boletos",
    alternates: { canonical: `/boletos/${gameId}` },
  };
}

export default function BoletosGamePage({ params }: PageProps<"/boletos/[gameId]">) {
  return (
    <Suspense fallback={<div className="container-x h-96 animate-pulse py-16" aria-busy />}>
      <GameTickets params={params} />
    </Suspense>
  );
}

async function GameTickets({ params }: { params: PageProps<"/boletos/[gameId]">["params"] }) {
  const { gameId } = await params;
  const [game, now] = await Promise.all([findGame(gameId), getNow()]);
  if (!game) notFound();

  const played = game.leonesScore != null && game.opponentScore != null;
  const upcoming = !played && new Date(game.date).getTime() > now;

  return (
    <>
      <JsonLd data={gameJsonLd(game)} />

      <section aria-label="Entrada" className="container-x pt-10 pb-16 lg:pt-14 lg:pb-20">
        <div className="cd-misregister mx-auto max-w-3xl">
          <div className="cd-ticket border-[3px] border-ink bg-bone text-ink" style={{ "--perf": "calc(100% - 5.5rem)" } as CSSProperties}>
            <div className="grid gap-8 p-6 sm:grid-cols-[auto_1fr] sm:items-center sm:p-8">
              <TeamLogo team={game.opponent} size={96} className="ring-1 ring-ink/20" />
              <div>
                <p className="font-heritage text-xs tracking-[0.28em] text-crimson uppercase sm:text-[0.8125rem]">
                  {game.home ? "En casa" : "Visitante"}
                  {game.phase ? ` · ${game.phase}` : ""}
                </p>
                {/* The ticket carries the page heading: no separate masthead repeating the opponent. */}
                <h1 className="mt-2 font-wordmark text-4xl leading-none uppercase sm:text-5xl">
                  Leones {game.home ? "vs" : "@"} {game.opponent.name}
                </h1>
                <p className="mt-3 text-lg font-semibold first-letter:uppercase">
                  <LocalDate iso={game.date} options={{ weekday: "long", day: "numeric", month: "long" }} />
                  {" · "}
                  <LocalDate iso={game.date} options={{ hour: "numeric", minute: "2-digit" }} />
                </p>
                {game.venue ? (
                  <p className="mt-1 flex items-center gap-2 text-ink/85">
                    <PinIcon className="size-4 shrink-0" />
                    {game.venue}
                  </p>
                ) : null}
                {upcoming ? (
                  <div className="mt-6">
                    <a
                      href={`/api/calendario/${encodeURIComponent(game.id)}`}
                      download
                      className="inline-flex min-h-11 items-center gap-2 text-sm font-bold tracking-[0.12em] uppercase underline-offset-4 hover:underline"
                    >
                      <CalendarPlus aria-hidden className="size-4" />
                      <Tx es="Añadir al calendario" en="Add to calendar" />
                    </a>
                  </div>
                ) : null}
                {played ? (
                  <p className="mt-6 font-display text-6xl leading-none tabular-nums">
                    {game.leonesScore}
                    <span className="mx-2 text-crimson">–</span>
                    {game.opponentScore}
                  </p>
                ) : null}
              </div>
            </div>
            <div className="flex h-[5.5rem] flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-ink/45 px-6 sm:px-8">
              <span className="cd-stamp -rotate-3 text-crimson"><Tx es="Admite uno" en="Admit one" /></span>
              {upcoming ? (
                <Link
                  href="/boletos#boletos-compra"
                  className="inline-flex min-h-12 items-center gap-2 bg-ink px-6 text-sm font-bold tracking-[0.12em] text-bone uppercase shadow-[3px_3px_0_var(--color-crimson)] transition hover:-translate-y-px"
                >
                  <TicketIcon className="size-4" />
                  <Tx es="Comprar boletos" en="Buy tickets" />
                </Link>
              ) : (
                <Link
                  href={`/juegos/${encodeURIComponent(game.id)}/resumen`}
                  className="inline-flex min-h-12 items-center gap-2 bg-ink px-6 text-sm font-bold tracking-[0.12em] text-bone uppercase shadow-[3px_3px_0_var(--color-crimson)] transition hover:-translate-y-px"
                >
                  <Tx es="Ver resumen" en="View recap" />
                  <ArrowIcon className="size-4" />
                </Link>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 flex justify-center">
          <Link
            href="/boletos"
            className="group inline-flex min-h-11 items-center gap-2 text-sm font-bold tracking-[0.14em] uppercase underline-offset-4 hover:underline"
          >
            <ArrowIcon className="size-4 rotate-180 transition group-hover:-translate-x-1" />
            <Tx es="Volver a boletos" en="Back to tickets" />
          </Link>
        </div>
      </section>
    </>
  );
}
