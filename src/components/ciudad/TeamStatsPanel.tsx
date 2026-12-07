import clsx from "clsx";
import Link from "next/link";
import { ClawFill, DuoImage } from "@/components/ciudad/parts";
import { isBsnPhoto } from "@/lib/bsn-parse";
import { Tx } from "@/components/ciudad/T";
import type { StatKey, TeamLeader, TeamStats } from "@/lib/team-stats";

const LEADER_LABEL: Record<StatKey, { es: string; en: string }> = {
  ppg: { es: "Puntos", en: "Points" },
  rpg: { es: "Rebotes", en: "Rebounds" },
  apg: { es: "Asistencias", en: "Assists" },
};

const LABEL = "text-sm font-bold tracking-[0.12em] uppercase";

function Figure({ es, en, value }: { es: string; en: string; value: string }) {
  return (
    <div className="border-t border-ink/25 pt-3">
      <dt className="text-sm font-bold tracking-[0.06em] uppercase">
        <Tx es={es} en={en} />
      </dt>
      <dd className="mt-2 font-display text-5xl leading-none tabular-nums">{value}</dd>
    </div>
  );
}

/** One leader: jersey tile (or photo), category, average, and the player's name large enough to read at a glance. */
function LeaderCard({ leader }: { leader: TeamLeader }) {
  const { key, player, value } = leader;
  const body = (
    <>
      <div className="relative h-24 w-[4.5rem] shrink-0 overflow-hidden bg-crimson">
        {player?.photo ? (
          <DuoImage
            src={player.photo}
            alt=""
            sizes="72px"
            quality={60}
            className="absolute inset-0 bg-crimson"
            imgClassName={isBsnPhoto(player.photo) ? "object-contain! object-bottom pt-[12%]" : "object-top"}
          />
        ) : (
          <>
            <ClawFill className="absolute inset-[10%] size-[80%] opacity-25" />
            <span aria-hidden className="absolute inset-0 grid place-items-center font-display text-5xl leading-none text-bone">
              {player?.number ?? "—"}
            </span>
          </>
        )}
      </div>
      <div className="min-w-0">
        <p className="text-sm font-bold tracking-[0.06em] uppercase">
          <Tx es={LEADER_LABEL[key].es} en={LEADER_LABEL[key].en} />
        </p>
        <p className="mt-1 font-display text-5xl leading-none tabular-nums">{value != null ? value.toFixed(1) : "—"}</p>
        {player ? (
          <p className="mt-2 font-wordmark text-lg leading-[1.05] uppercase group-hover:underline group-hover:underline-offset-4">
            {player.name}
            {/* The tile shows the number visually; say it for screen readers. */}
            {player.number != null ? <span className="sr-only">, #{player.number}</span> : null}
          </p>
        ) : (
          <p className="mt-2 text-base">
            <Tx es="Por anunciar" en="Coming soon" />
          </p>
        )}
      </div>
    </>
  );
  const cls = "flex items-center gap-4 border-t-[3px] border-ink pt-3";
  return player ? (
    <Link href={`/equipo/${player.slug}`} className={clsx(cls, "group")}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

/** "Los números": team scoring averages (from the schedule's final scores) and per-game leaders. No records or standings. */
export function TeamStatsPanel({ stats, leaders }: { stats: TeamStats; leaders: TeamLeader[] }) {
  // BSN gives points, rebounds and assists; the schedule fallback gives points scored and allowed.
  const figures = [
    { es: "Puntos", en: "Points", value: stats.ppg },
    { es: "Rebotes", en: "Rebounds", value: stats.rpg },
    { es: "Asistencias", en: "Assists", value: stats.apg },
    { es: "Permitidos", en: "Allowed", value: stats.oppPpg },
  ].filter((f): f is { es: string; en: string; value: number } => f.value != null);
  return (
    <section
      id="estadisticas"
      aria-labelledby="stats-title"
      className="scroll-mt-28 border-y-[3px] border-ink bg-[var(--cd-paper-deep)] py-8 lg:py-10"
    >
      <div className="container-x">
        <p className="text-sm font-bold tracking-[0.12em] uppercase">
          <Tx es={`Temporada ${stats.season} · ${stats.played} juegos`} en={`${stats.season} season · ${stats.played} games`} />
        </p>
        <h2 id="stats-title" className="mt-1 font-wordmark text-4xl leading-none uppercase">
          <Tx es="Los números" en="By the numbers" />
        </h2>

        <div className="mt-6 grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,2.4fr)]">
          <div>
            <h3 className={LABEL}>
              <Tx es="Promedio por juego" en="Per-game average" />
            </h3>
            <dl className={clsx("mt-2 grid gap-x-6", figures.length > 2 ? "grid-cols-3" : "grid-cols-2")}>
              {figures.map((f) => (
                <Figure key={f.es} es={f.es} en={f.en} value={f.value.toFixed(1)} />
              ))}
            </dl>
          </div>
          <div>
            <h3 className={LABEL}>
              <Tx es="Líderes del equipo" en="Team leaders" />
            </h3>
            <ul className="mt-2 grid gap-x-6 gap-y-5 md:grid-cols-3">
              {leaders.map((leader) => (
                <li key={leader.key} className="min-w-0">
                  <LeaderCard leader={leader} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
