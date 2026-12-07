import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowIcon, TicketIcon } from "@/components/icons";
import { PageMasthead } from "@/components/ciudad/PageMasthead";
import { LocalDate, Tx } from "@/components/ciudad/T";
import { TeamLogo } from "@/components/ui/TeamLogo";
import { gameResult } from "@/lib/ciudad";
import { getGames } from "@/lib/data";

async function findGame(gameId: string) {
  const id = decodeURIComponent(gameId);
  const games = await getGames();
  return games.find((g) => g.id === id) ?? null;
}

export async function generateStaticParams() {
  const games = await getGames();
  return games.map((g) => ({ gameId: g.id }));
}

export async function generateMetadata({ params }: PageProps<"/juegos/[gameId]/resumen">): Promise<Metadata> {
  const { gameId } = await params;
  const game = await findGame(gameId);
  return {
    title: game ? `Resumen · ${game.home ? "vs" : "@"} ${game.opponent.name}` : "Resumen del juego",
    alternates: { canonical: `/juegos/${gameId}/resumen` },
  };
}

export default function GameRecapPage({ params }: PageProps<"/juegos/[gameId]/resumen">) {
  return (
    <Suspense fallback={<div className="container-x h-96 animate-pulse py-16" aria-busy />}>
      <Recap params={params} />
    </Suspense>
  );
}

async function Recap({ params }: { params: PageProps<"/juegos/[gameId]/resumen">["params"] }) {
  const { gameId } = await params;
  const game = await findGame(gameId);
  if (!game) notFound();
  const result = gameResult(game);

  return (
    <>
      <PageMasthead
        title={`${game.home ? "vs" : "@"} ${game.opponent.name}`}
        intro={
          <>
            <LocalDate iso={game.date} options={{ weekday: "long", day: "numeric", month: "long", year: "numeric" }} />
            {game.venue ? ` · ${game.venue}` : ""}
          </>
        }
      />

      <section aria-label="Marcador" className="container-x py-16 lg:py-20">
        {result ? (
          <div className="mx-auto max-w-3xl border-y-[3px] border-ink">
            <div className="flex items-center justify-between gap-4 border-b border-ink/30 py-3">
              <span className="cd-stamp text-ink"><Tx es="Final" en="Final" /></span>
              <span
                className={
                  result === "W"
                    ? "cd-stamp -rotate-3 bg-crimson text-white"
                    : "cd-stamp -rotate-3 text-ink"
                }
              >
                {result === "W" ? "Victoria" : "Derrota"}
              </span>
            </div>
            <div className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-4 py-8">
              <p className="flex items-center gap-4 font-wordmark text-3xl uppercase sm:text-4xl">
                <Image src="/brand/logo-mascot.png" alt="" width={56} height={60} className="h-14 w-auto" />
                Leones
              </p>
              <p className="text-right font-display text-[clamp(4.5rem,14vw,8rem)] leading-[0.8] tabular-nums">{game.leonesScore}</p>
              <p className="flex min-w-0 items-center gap-4 font-wordmark text-3xl text-ink/80 uppercase sm:text-4xl">
                <TeamLogo team={game.opponent} size={56} className="ring-1 ring-ink/20" />
                <span className="truncate">{game.opponent.name}</span>
              </p>
              <p className="text-right font-display text-[clamp(4.5rem,14vw,8rem)] leading-[0.8] text-ink/75 tabular-nums">
                {game.opponentScore}
              </p>
            </div>
            {game.recapSlug || game.broadcast ? (
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-ink/30 py-4">
                {game.broadcast ? <p className="text-ink/80">TV: {game.broadcast}</p> : <span />}
                {game.recapSlug ? (
                  <Link
                    href={`/noticias/${game.recapSlug}`}
                    className="inline-flex min-h-12 items-center gap-2 bg-ink px-6 text-sm font-bold tracking-[0.12em] text-bone uppercase shadow-[4px_4px_0_var(--color-crimson)]"
                  >
                    <Tx es="Leer la crónica" en="Read the recap" />
                    <ArrowIcon className="size-4" />
                  </Link>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : (
          <div className="mx-auto max-w-2xl border-y-[3px] border-ink py-14 text-center">
            <p className="font-wordmark text-4xl uppercase"><Tx es="Aún no se ha jugado" en="Not played yet" /></p>
            <p className="mt-3 text-lg text-ink/80"><Tx es="El resumen y el marcador final aparecerán aquí después del juego." en="The recap and final score will appear here after the game." /></p>
            <Link
              href={`/boletos/${encodeURIComponent(game.id)}`}
              className="mt-8 inline-flex min-h-12 items-center gap-2 bg-ink px-6 text-sm font-bold tracking-[0.12em] text-bone uppercase shadow-[4px_4px_0_var(--color-crimson)]"
            >
              <TicketIcon className="size-4" />
              <Tx es="Boletos" en="Tickets" />
            </Link>
          </div>
        )}

        <div className="mt-12 flex justify-center">
          <Link
            href="/calendario"
            className="group inline-flex min-h-11 items-center gap-2 text-sm font-bold tracking-[0.14em] uppercase underline-offset-4 hover:underline"
          >
            <ArrowIcon className="size-4 rotate-180 transition group-hover:-translate-x-1" />
            <Tx es="Calendario completo" en="Full schedule" />
          </Link>
        </div>
      </section>
    </>
  );
}
