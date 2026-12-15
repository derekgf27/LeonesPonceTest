import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowIcon } from "@/components/icons";
import { PeriodTable, TeamBoxTable, TeamComparison } from "@/components/ciudad/BoxScore";
import { PageMasthead } from "@/components/ciudad/PageMasthead";
import { LocalDate, T, Tx } from "@/components/ciudad/T";
import { TeamLogo } from "@/components/ui/TeamLogo";
import { bsnIdFrom, leonesView } from "@/lib/bsn-parse";
import { getBoxScore } from "@/lib/data";

async function load(gameId: string) {
  const id = bsnIdFrom(gameId);
  return id ? getBoxScore(id) : null;
}

export async function generateMetadata({ params }: PageProps<"/juegos/marcador/[gameId]">): Promise<Metadata> {
  const { gameId } = await params;
  const box = await load(gameId);
  const v = box ? leonesView(box.game) : null;
  return {
    title: v ? `Box score · Leones ${v.us.score}, ${v.them.nickname} ${v.them.score}` : "Box score",
    alternates: { canonical: `/juegos/marcador/${gameId}` },
  };
}

export default function BoxScorePage({ params }: PageProps<"/juegos/marcador/[gameId]">) {
  return (
    <Suspense fallback={<Loading />}>
      <BoxScore params={params} />
    </Suspense>
  );
}

/** The first visit to a game waits for BSN's numbers, which can take a few seconds: say so instead of showing an empty page. */
function Loading() {
  return (
    <div role="status" className="container-x grid min-h-[60svh] place-content-center justify-items-center gap-4 py-16 text-center">
      <Image src="/brand/logo-mascot.png" alt="" width={56} height={60} className="h-16 w-auto motion-safe:animate-pulse" />
      <p className="font-wordmark text-2xl uppercase">
        <Tx es="Buscando el box score…" en="Getting the box score…" />
      </p>
    </div>
  );
}

async function BoxScore({ params }: { params: PageProps<"/juegos/marcador/[gameId]">["params"] }) {
  const { gameId } = await params;
  const box = await load(gameId);
  const v = box ? leonesView(box.game) : null;
  if (!box || !v) notFound();
  const { game, slugs, recapHref } = box;
  const won = v.result === "W";
  const rows = [game.visitor, game.home].map((team) => ({ team, ours: team === v.us }));

  return (
    <>
      <PageMasthead
        title={`${v.home ? "vs" : "@"} ${v.them.nickname}`}
        intro={
          <>
            <LocalDate iso={game.date} options={{ weekday: "long", day: "numeric", month: "long", year: "numeric" }} />
            {game.venue ? ` · ${game.venue}` : ""}
          </>
        }
      />

      <section aria-labelledby="box-score-title" className="container-x py-12 lg:py-16">
        <h2 id="box-score-title" className="sr-only">
          <Tx es="Marcador" en="Score" />
        </h2>
        <div className="mx-auto mb-6 max-w-3xl">
          <Link
            href="/calendario"
            className="group inline-flex min-h-11 items-center gap-2 border-2 border-ink px-4 text-sm font-bold tracking-[0.14em] uppercase transition hover:bg-ink hover:text-bone"
          >
            <ArrowIcon className="size-4 rotate-180 transition group-hover:-translate-x-1" />
            <Tx es="Volver al calendario" en="Back to schedule" />
          </Link>
        </div>
        <div className="mx-auto max-w-3xl border-y-[3px] border-ink">
          <div className="flex items-center justify-between gap-4 border-b border-ink/30 py-3">
            <span className="cd-stamp text-ink">{game.final ? <Tx es="Final" en="Final" /> : <Tx es="En juego" en="Live" />}</span>
            {v.result ? (
              <span className={won ? "cd-stamp -rotate-3 bg-crimson text-white" : "cd-stamp -rotate-3 text-ink"}>
                {won ? <T k="winFull" /> : <T k="lossFull" />}
              </span>
            ) : null}
          </div>
          <div className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-4 py-8">
            {rows.map(({ team, ours }) => {
              const winner = team.score === Math.max(game.home.score, game.visitor.score);
              return [
                <p key={`${team.code}-n`} className={`flex min-w-0 items-center gap-4 font-wordmark text-3xl uppercase sm:text-4xl ${winner ? "" : "text-ink/75"}`}>
                  {ours ? (
                    <Image src="/brand/logo-mascot.png" alt="" width={56} height={60} className="h-14 w-auto" />
                  ) : (
                    <TeamLogo team={{ slug: team.code.toLowerCase(), name: team.nickname, logo: team.logo }} size={56} className="ring-1 ring-ink/20" />
                  )}
                  <span className="truncate">{team.nickname}</span>
                </p>,
                <p
                  key={`${team.code}-s`}
                  className={`text-right font-display text-[clamp(4rem,12vw,7rem)] leading-[0.8] tabular-nums ${winner ? "" : "text-ink/75"}`}
                >
                  {team.score}
                </p>,
              ];
            })}
          </div>
          {game.overtime.length ? (
            <div className="border-t border-ink/30 py-4">
              <PeriodTable
                size="lg"
                overtime={game.overtime}
                caption={<Tx es="Puntos por cuarto" en="Points by quarter" />}
                rows={rows.map(({ team, ours }) => ({ name: team.nickname, ours, values: team.periods, total: team.score }))}
              />
            </div>
          ) : null}
          {recapHref ? (
            <div className="flex justify-end border-t border-ink/30 py-4">
              <Link
                href={recapHref}
                className="inline-flex min-h-12 items-center gap-2 bg-ink px-6 text-sm font-bold tracking-[0.12em] text-bone uppercase shadow-[4px_4px_0_var(--color-crimson)]"
              >
                <Tx es="Leer la crónica" en="Read the recap" />
                <ArrowIcon className="size-4" />
              </Link>
            </div>
          ) : null}
        </div>
      </section>

      <section aria-labelledby="box-compare-title" className="container-x pb-12 lg:pb-16">
        <div className="mx-auto max-w-3xl">
          <h2 id="box-compare-title" className="mb-4 font-wordmark text-3xl uppercase">
            <Tx es="Por equipo" en="Team stats" />
          </h2>
          <TeamComparison us={v.us} them={v.them} />
        </div>
      </section>

      <section aria-labelledby="box-players-title" className="container-x pb-16 lg:pb-20">
        <h2 id="box-players-title" className="sr-only">
          <Tx es="Estadísticas por jugador" en="Player stats" />
        </h2>
        <div className="flex flex-col gap-12">
          <TeamBoxTable team={v.us} ours slugs={slugs} />
          <TeamBoxTable team={v.them} />
        </div>
        <p className="mt-8 text-sm text-ink/80">
          <Tx es="Fuente: estadísticas oficiales del BSN." en="Source: official BSN statistics." />
        </p>
        <div className="mt-10 flex justify-center">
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
