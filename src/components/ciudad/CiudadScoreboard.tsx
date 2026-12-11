import clsx from "clsx";
import Image from "next/image";
import Link from "next/link";
import { ArrowIcon } from "@/components/icons";
import { RuledStandings } from "@/components/ciudad/cards";
import { CiudadHeading } from "@/components/ciudad/parts";
import { LocalDate, T, Tx } from "@/components/ciudad/T";
import { TeamLogo } from "@/components/ui/TeamLogo";
import { leonesTable } from "@/lib/ciudad";
import type { LastGame, StandingsTable } from "@/lib/types";

function ResultStamp({ game, size = "sm" }: { game: LastGame; size?: "sm" | "lg" }) {
  const win = game.result === "W";
  return (
    <span
      className={clsx(
        "inline-grid place-items-center border-[3px] font-display leading-none uppercase",
        size === "lg" ? "size-20 -rotate-6 text-5xl" : "size-12 text-2xl",
        win ? "border-crimson bg-crimson text-white" : "border-ink text-ink",
      )}
    >
      <span aria-hidden>{win ? <T k="win" /> : <T k="loss" />}</span>
      <span className="sr-only">{win ? <T k="winFull" /> : <T k="lossFull" />}</span>
    </span>
  );
}

/**
 * Home scoreboard: last result, record, recent results and the Leones standings table.
 * Results are the same ones as the hero box: BSN box scores, or the Panel's scores if BSN has none.
 */
export function CiudadScoreboard({
  results,
  record,
  standings,
  pastSeason = null,
}: {
  /** Newest first. */
  results: LastGame[];
  record: { w: number; l: number };
  standings: StandingsTable[];
  /** In the offseason, the season these numbers belong to: every label then says it's last season. */
  pastSeason?: number | null;
}) {
  const past = pastSeason != null;
  const last = results[0] ?? null;
  const recent = results;
  const table = leonesTable(standings);
  const hasResults = Boolean(last) || recent.length > 0;
  if (!hasResults && !table) return null;

  return (
    <section
      aria-labelledby="cd-score-title"
      className="border-y-[3px] border-ink bg-[var(--cd-paper-deep)] py-14 sm:py-20 lg:py-28"
    >
      <div className="container-x">
        <CiudadHeading
          size="lg"
          id="cd-score-title"
          kicker={past ? <Tx es={`Temporada ${pastSeason} · Finalizada`} en={`${pastSeason} season · Final`} /> : <T k="scoreKicker" />}
          title={past ? <Tx es="Así terminó la temporada pasada" en="How last season ended" /> : <T k="scoreTitle" />}
          href="/calendario"
          linkLabel={<T k="schedule" />}
        />

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-0">
          <div className="lg:col-span-6 lg:border-r lg:border-ink/30 lg:pr-10">
            {last ? (
              <article aria-labelledby="cd-last-title">
                <div className="flex items-center justify-between gap-4">
                  <h3 id="cd-last-title" className="font-heritage text-xs tracking-[0.28em] uppercase sm:text-[0.8125rem]">
                    {past ? <Tx es="Último juego de la temporada pasada" en="Last game of last season" /> : <T k="lastResult" />}
                  </h3>
                  <span className="cd-stamp text-ink">
                    <T k="final" />
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 border-y border-ink/30 py-5">
                  <p className="flex items-center gap-3 font-wordmark text-2xl uppercase">
                    <Image src="/brand/logo-mascot.png" alt="" width={44} height={48} className="h-11 w-auto" />
                    Leones
                  </p>
                  <p className="text-right font-display text-[clamp(3.5rem,9vw,6rem)] leading-[0.85] tabular-nums">
                    {last.us}
                  </p>
                  <p className="flex min-w-0 items-center gap-3 font-wordmark text-2xl text-ink/80 uppercase">
                    <TeamLogo team={last.opponent} size={44} className="ring-1 ring-ink/20" />
                    <span className="truncate">{last.opponent.name}</span>
                  </p>
                  <p className="text-right font-display text-[clamp(3.5rem,9vw,6rem)] leading-[0.85] text-ink/75 tabular-nums">
                    {last.them}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                  <p className="text-base text-ink/80">
                    <LocalDate
                      iso={last.date}
                      options={past ? { day: "numeric", month: "long", year: "numeric" } : { weekday: "long", day: "numeric", month: "long" }}
                    />
                    {last.venue ? <> · {last.venue}</> : null}
                  </p>
                  <ResultStamp game={last} size="lg" />
                </div>
                {last.boxHref ? (
                  <Link
                    href={last.boxHref}
                    className="mt-2 mr-6 inline-flex min-h-11 items-center gap-2 text-sm font-bold tracking-[0.14em] uppercase underline-offset-4 hover:underline"
                  >
                    <Tx es="Box score completo" en="Full box score" /> <ArrowIcon className="size-4" />
                  </Link>
                ) : null}
                {last.recapHref ? (
                  <Link
                    href={last.recapHref}
                    className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-bold tracking-[0.14em] uppercase underline-offset-4 hover:underline"
                  >
                    <T k="recap" /> <ArrowIcon className="size-4" />
                  </Link>
                ) : null}
              </article>
            ) : (
              <p className="font-wordmark text-3xl">
                <T k="noResults" />
              </p>
            )}

            <div className="mt-10 grid gap-8 sm:grid-cols-[auto_1fr] sm:items-end">
              {record.w + record.l > 0 ? (
                <div>
                  <p className="mb-2.5 font-heritage text-xs tracking-[0.28em] uppercase sm:text-[0.8125rem]">
                    {past ? <Tx es={`Récord final ${pastSeason}`} en={`${pastSeason} final record`} /> : <T k="record" />}
                  </p>
                  <p className="font-display text-[clamp(4.5rem,12vw,7.5rem)] leading-[0.8] tabular-nums">
                    {record.w}
                    <span className="text-crimson">–</span>
                    {record.l}
                  </p>
                </div>
              ) : null}
              {recent.length ? (
                <div>
                  <p className="mb-3 font-heritage text-xs tracking-[0.28em] uppercase sm:text-[0.8125rem]">
                    {past ? <Tx es="Últimos juegos de la temporada pasada" en="Last games of last season" /> : <T k="recent" />}
                  </p>
                  <ol className="flex flex-wrap gap-2">
                    {recent.map((g) => (
                      <li key={g.date} className="flex flex-col items-center gap-1">
                        <ResultStamp game={g} />
                        <span className="text-xs font-bold tracking-wide text-ink/75 tabular-nums">
                          <span className="sr-only">{g.opponent.name} </span>
                          {g.us}–{g.them}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              ) : null}
            </div>
          </div>

          {table ? (
            <div className="lg:col-span-6 lg:pl-10">
              <h3 className="mb-4 flex items-baseline justify-between gap-3 font-heritage text-xs tracking-[0.28em] uppercase sm:text-[0.8125rem]">
                {past ? <Tx es={`Posiciones finales ${pastSeason}`} en={`${pastSeason} final standings`} /> : <T k="standings" />}
                {/* The name only matters when there is more than one group. */}
                {standings.filter((t) => t.rows.length > 0).length > 1 ? (
                  <span className="shrink-0 font-sans text-sm font-bold tracking-[0.14em] whitespace-nowrap">{table.name}</span>
                ) : null}
              </h3>
              <RuledStandings table={table} />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
