import { CalendarPlus } from "lucide-react";
import Link from "next/link";
import { ArrowIcon, TicketIcon } from "@/components/icons";
import { LocalDate, T, Tx } from "@/components/ciudad/T";
import { TeamLogo } from "@/components/ui/TeamLogo";
import type { Game } from "@/lib/types";

const LABEL = "text-xs font-bold tracking-[0.14em] uppercase";

/** Next game: opponent, date/time, venue, tickets and calendar. Body of the hero's game box. */
export function NextGamePanel({ game }: { game: Game }) {
  return (
    <>
      <div className="flex items-center gap-3 border-b border-ink/30 py-4">
        <TeamLogo team={game.opponent} size={52} className="ring-1 ring-ink/20" />
        <p className="min-w-0 flex-1 font-wordmark leading-[0.9] uppercase">
          <span className="block font-sans text-xs font-bold tracking-[0.14em] text-crimson">{game.home ? "vs" : "@"}</span>
          <span className="block text-[1.75rem] break-words">{game.opponent.name}</span>
        </p>
        <span className="cd-stamp shrink-0 text-[0.75rem] text-crimson">{game.home ? <T k="home" /> : <T k="away" />}</span>
      </div>

      <dl className="grid grid-cols-2 border-b border-ink/30">
        <div className="py-3 pr-3">
          <dt className={LABEL}>
            <T k="gameDate" />
          </dt>
          <dd className="mt-1 font-display text-2xl leading-none uppercase">
            <LocalDate iso={game.date} options={{ weekday: "short", day: "numeric", month: "short" }} />
          </dd>
        </div>
        <div className="border-l border-ink/30 py-3 pl-3">
          <dt className={LABEL}>
            <T k="gameTime" />
          </dt>
          <dd className="mt-1 font-display text-2xl leading-none uppercase">
            <LocalDate iso={game.date} options={{ hour: "numeric", minute: "2-digit" }} />
          </dd>
        </div>
      </dl>

      {game.venue ? <p className="border-b border-ink/30 py-2.5 text-sm text-ink/80">{game.venue}</p> : null}

      <div className="flex flex-col gap-1 py-3">
        <Link
          href={`/boletos/${encodeURIComponent(game.id)}`}
          className="group inline-flex min-h-11 w-full items-center justify-center gap-2 bg-ink px-5 text-sm font-bold tracking-[0.14em] text-bone uppercase shadow-[4px_4px_0_var(--color-crimson)] transition hover:-translate-y-0.5"
        >
          <TicketIcon className="size-4" />
          <T k="tickets" />
          <ArrowIcon className="size-4 transition group-hover:translate-x-1" />
          <span className="sr-only">
            {" "}
            {game.home ? "vs" : "@"} {game.opponent.name}
          </span>
        </Link>
        <a
          href={`/api/calendario/${encodeURIComponent(game.id)}`}
          download
          className="inline-flex min-h-11 items-center justify-center gap-2 text-xs font-bold tracking-[0.12em] uppercase underline-offset-4 hover:underline"
        >
          <CalendarPlus aria-hidden className="size-4" />
          <Tx es="Añadir al calendario" en="Add to calendar" />
        </a>
      </div>
    </>
  );
}
