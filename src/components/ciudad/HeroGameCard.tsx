import Image from "next/image";
import Link from "next/link";
import { ArrowIcon, BagIcon } from "@/components/icons";
import { PeriodLabel } from "@/components/ciudad/BoxScore";
import { GameCardSteps, type GameStep } from "@/components/ciudad/GameCardSteps";
import { NextGamePanel } from "@/components/ciudad/NextGameLine";
import { LocalDate, T, Tx } from "@/components/ciudad/T";
import { TeamLogo } from "@/components/ui/TeamLogo";
import { isOffseason } from "@/lib/offseason";
import { shopPath } from "@/lib/store";
import type { Game, LastGame } from "@/lib/types";

const LABEL = "text-xs font-bold tracking-[0.14em] uppercase";
const LEADER = {
  pts: { es: "PTS", en: "PTS", title: { es: "Puntos", en: "Points" } },
  reb: { es: "REB", en: "REB", title: { es: "Rebotes", en: "Rebounds" } },
  ast: { es: "AST", en: "AST", title: { es: "Asistencias", en: "Assists" } },
} as const;

/**
 * Latest result: one scoreboard (teams, points by quarter, final), Leones leaders, link to the full box score.
 * Kept about as tall as the next-game panel so the hero (and its skyline) doesn't grow when switching.
 */
function LastGamePanel({ game }: { game: LastGame }) {
  const won = game.result === "W";
  const rows = [
    { name: "Leones", score: game.us, ours: true },
    { name: game.opponent.name, score: game.them, ours: false },
  ];
  const ordered = game.home ? rows.reverse() : rows; // visitor first, like a scoreboard
  const overtime = game.periods.map((p) => p.overtime);

  return (
    <>
      <div className="flex items-center justify-between gap-3 border-b border-ink/30 py-2.5">
        <p className={LABEL}>
          <Tx es="Final" en="Final" /> ·{" "}
          <LocalDate iso={game.date} options={{ weekday: "short", day: "numeric", month: "short" }} />
        </p>
        <span className={won ? "cd-stamp -rotate-3 bg-crimson text-[0.75rem] text-white" : "cd-stamp -rotate-3 text-[0.75rem] text-ink"}>
          {won ? <T k="winFull" /> : <T k="lossFull" />}
        </span>
      </div>

      <table className="w-full border-collapse border-b border-ink/30 tabular-nums">
        <caption className="sr-only">
          <Tx es="Marcador por cuarto" en="Score by quarter" />
        </caption>
        {overtime.length ? (
          <thead>
            <tr className="text-[0.6875rem] font-bold tracking-[0.1em] uppercase">
              <th scope="col" className="pt-2 text-left">
                <span className="sr-only">
                  <Tx es="Equipo" en="Team" />
                </span>
              </th>
              {overtime.map((_, i) => (
                <th key={i} scope="col" className="w-7 pt-2 text-center">
                  <PeriodLabel overtime={overtime} i={i} />
                </th>
              ))}
              <th scope="col" className="w-14 pt-2 text-right">
                <abbr title="Total" className="no-underline">T</abbr>
              </th>
            </tr>
          </thead>
        ) : null}
        <tbody>
          {ordered.map((row) => {
            const winner = row.score === Math.max(game.us, game.them);
            const dim = winner ? "" : "text-ink/75";
            return (
              <tr key={row.name}>
                <th scope="row" className="py-1.5 pr-2 text-left font-normal">
                  <span className="flex min-w-0 items-center gap-2.5">
                    {row.ours ? (
                      <span className="inline-grid size-9 shrink-0 place-items-center">
                        <Image src="/brand/logo-mascot.png" alt="" width={36} height={39} className="h-9 w-auto" />
                      </span>
                    ) : (
                      <TeamLogo team={game.opponent} size={36} className="ring-1 ring-ink/20" />
                    )}
                    <span className={`min-w-0 truncate font-wordmark text-xl uppercase ${row.ours ? "text-crimson" : dim}`}>
                      {row.name}
                      {row.ours ? null : (
                        <span className="sr-only">
                          {" "}
                          {game.home ? <Tx es="(visitante)" en="(away)" /> : <Tx es="(local)" en="(home)" />}
                        </span>
                      )}
                    </span>
                  </span>
                </th>
                {game.periods.map((p, i) => (
                  <td key={i} className="py-1.5 text-center text-sm">
                    {row.ours ? p.us : p.them}
                  </td>
                ))}
                <td className={`py-1.5 text-right font-display text-4xl leading-none ${dim}`}>{row.score}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {game.leaders.length ? (
        <div className="border-b border-ink/30 py-2.5">
          <p className={LABEL}>
            <Tx es="Líderes de los Leones" en="Leones leaders" />
          </p>
          <dl className="mt-1.5 grid grid-cols-3 gap-2">
            {game.leaders.map((l) => (
              <div key={l.key} className="flex min-w-0 flex-col">
                <dt className="order-2 truncate text-sm font-semibold">
                  {l.slug ? (
                    <Link href={`/equipo/${l.slug}`} className="underline-offset-4 hover:underline">
                      {l.name}
                    </Link>
                  ) : (
                    l.name
                  )}
                </dt>
                <dd className="order-1 flex items-baseline gap-1.5">
                  <span className="font-display text-3xl leading-none">{l.value}</span>
                  <abbr title={LEADER[l.key].title.es} className="text-[0.6875rem] font-bold tracking-[0.1em] text-ink/80 no-underline">
                    <Tx es={LEADER[l.key].es} en={LEADER[l.key].en} />
                  </abbr>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}

      <div className="flex flex-col gap-1 py-3">
        {game.boxHref ? (
          <Link
            href={game.boxHref}
            className="group inline-flex min-h-11 w-full items-center justify-center gap-2 bg-ink px-5 text-sm font-bold tracking-[0.14em] text-bone uppercase shadow-[4px_4px_0_var(--color-crimson)] transition hover:-translate-y-0.5"
          >
            <Tx es="Box score completo" en="Full box score" />
            <ArrowIcon className="size-4 transition group-hover:translate-x-1" />
          </Link>
        ) : null}
        {game.recapHref ? (
          <Link
            href={game.recapHref}
            className="inline-flex min-h-11 items-center justify-center gap-2 text-xs font-bold tracking-[0.12em] uppercase underline-offset-4 hover:underline"
          >
            <Tx es="Resumen del juego" en="Game recap" />
            <ArrowIcon className="size-3.5" />
          </Link>
        ) : null}
      </div>
    </>
  );
}

/** Offseason box: "The Ponce Leones Store" logo and a button to the store; while it's closed (storeHref null), "Opening soon" leads to the store's coming-soon page. */
function StorePanel({ storeHref }: { storeHref: string | null }) {
  // Phones: one compact strip (small logo beside the label and button) so the skyline still fits on the first screen.
  // Wide screens: label, big logo, button, stacked.
  return (
    <div className="flex items-center gap-4 py-3 lg:flex-col lg:items-stretch lg:gap-0 lg:py-0">
      <div className="shrink-0 lg:flex lg:justify-center lg:border-b lg:border-ink/30 lg:py-5">
        <Image
          src="/brand/logo-leones-store-vertical.png"
          alt="The Ponce Leones Store"
          width={715}
          height={1024}
          quality={90}
          sizes="(min-width: 1024px) 200px, 64px"
          className="h-auto w-16 lg:w-[12.5rem]"
        />
      </div>
      <div className="min-w-0 flex-1 lg:contents">
        <div className="pb-2 lg:order-first lg:border-b lg:border-ink/30 lg:py-2.5">
          <h2 id="cd-game-label" className={LABEL}>
            <Tx es="Tienda oficial" en="Official store" />
          </h2>
        </div>
        <div className="lg:py-3">
          {storeHref ? (
            <Link
              href={storeHref}
              className="group inline-flex min-h-11 w-full items-center justify-center gap-2 bg-ink px-5 text-sm font-bold tracking-[0.14em] text-bone uppercase shadow-[4px_4px_0_var(--color-crimson)] transition hover:-translate-y-0.5"
            >
              <BagIcon className="size-4" />
              <Tx es="Ir a la tienda" en="Go to the store" />
              <ArrowIcon className="size-4 transition group-hover:translate-x-1" />
            </Link>
          ) : (
            <Link
              href={shopPath("hero-pronto")}
              className="group inline-flex min-h-11 w-full items-center justify-center gap-2 bg-crimson px-5 text-sm font-bold tracking-[0.14em] text-white uppercase shadow-[4px_4px_0_var(--color-ink)] transition hover:-translate-y-0.5"
            >
              <Tx es="Abre pronto" en="Opening soon" />
              <ArrowIcon className="size-4 transition group-hover:translate-x-1" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * The hero's game box, ruled like a newspaper box: one game at a time with ‹ › arrows,
 * from the oldest recent result through the latest result to the next game.
 * In the offseason it shows the team store instead (see isOffseason).
 */
export function HeroGameCard({
  next,
  results,
  now,
  storeHref,
}: {
  next: Game | null;
  results: LastGame[];
  now: number;
  storeHref: string | null;
}) {
  if (isOffseason(next, results, now)) {
    return (
      <aside aria-labelledby="cd-game-label" className="mx-auto max-w-sm border-y-[3px] border-ink lg:max-w-none">
        <StorePanel storeHref={storeHref} />
      </aside>
    );
  }
  const latest = results[0];
  const steps: GameStep[] = [
    ...[...results].reverse().map((game, n, list) => ({
      key: game.date,
      label: n === list.length - 1 ? <Tx es="Último juego" en="Last game" /> : <Tx es="Juego anterior" en="Previous game" />,
      panel: <LastGamePanel game={game} />,
    })),
    ...(next ? [{ key: "next", label: <T k="nextGame" />, panel: <NextGamePanel game={next} /> }] : []),
  ];
  if (!steps.length) return null;

  // Open on the next game, or on the latest result for a day after a game (or when nothing is scheduled).
  const fresh = latest && now - new Date(latest.date).getTime() < 24 * 3_600_000;
  const initial = next && !fresh ? steps.length - 1 : results.length - 1;

  return (
    <aside aria-labelledby="cd-game-label" className="mx-auto max-w-sm border-y-[3px] border-ink lg:max-w-none">
      <h2 id="cd-game-label" className="sr-only">
        <Tx es="Juegos de los Leones" en="Leones games" />
      </h2>
      <GameCardSteps steps={steps} initial={initial} />
    </aside>
  );
}
