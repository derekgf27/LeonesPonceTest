import Image from "next/image";
import { ChampionshipRafter, type ChampionshipDetail } from "@/components/ciudad/ChampionshipRafter";
import { championshipRosters } from "@/content/championship-rosters";
import { championshipRecords } from "@/content/championships";
import { rosterSlots } from "@/lib/roster-slots";
import { CiudadHeading, type HeadingSize } from "@/components/ciudad/parts";
import { T, Tx } from "@/components/ciudad/T";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";

export type LegacyStat = { value: number; label: string; labelEn?: string; suffix?: string; plain?: boolean };

export function CiudadHistory({
  championships,
  stats,
  link = true,
  headingSize = "md",
  details = false,
}: {
  championships: number[];
  stats: LegacyStat[];
  link?: boolean;
  headingSize?: HeadingSize;
  /** Make the banners selectable with a finals "box score" panel (Historia page). */
  details?: boolean;
}) {
  if (!championships.length && !stats.length) return null;

  const slots = details ? rosterSlots(championshipRosters) : null;
  const finals: ChampionshipDetail[] | undefined = details
    ? championships.map((year) => {
        const roster = championshipRosters.find((r) => r.year === year);
        const record = championshipRecords.find((r) => r.year === year);
        return {
          year,
          opponent: record?.opponent ?? null,
          seriesResult: record?.seriesResult ?? null,
          verified: record?.verified ?? false,
          finalsMvp: record?.finalsMvp ?? null,
          coach: record?.coach ?? null,
          roster: roster ? { ...roster, slots: slots?.get(year) ?? roster.players } : null,
        };
      })
    : undefined;

  return (
    <section
      aria-labelledby="cd-history-title"
      className={details ? "relative overflow-hidden pt-6 pb-14 sm:pb-20 lg:pt-8 lg:pb-28" : "relative overflow-hidden py-14 sm:py-20 lg:py-28"}
    >
      <div className="container-x">
        <CiudadHeading
          size={headingSize}
          rule={!details}
          id="cd-history-title"
          kicker={<T k="historyKicker" />}
          title={<T k="historyTitle" />}
          href={link ? "/historia" : undefined}
          linkLabel={<T k="historyAll" />}
          aside={
            championships.length ? (
              <div className="flex items-end gap-4">
                <Image
                  src="/brand/ponce-shield.png"
                  alt=""
                  width={300}
                  height={401}
                  className="h-20 w-auto sm:h-24"
                />
                <p aria-hidden className="font-display text-[6rem] leading-[0.78] text-crimson tabular-nums sm:text-[8rem]">
                  {championships.length}
                </p>
              </div>
            ) : null
          }
        />
        <p className="-mt-4 mb-10 max-w-xl text-lg text-ink/80">
          <T k="historyLede" />
        </p>

        {championships.length ? <ChampionshipRafter years={championships} details={finals} /> : null}

        {stats.length ? <LegacyStats stats={stats} ruled={!details} className="mt-12" /> : null}
      </div>
    </section>
  );
}

/** The legacy numbers (14 · 25 · 1946 · 1,000+) with animated counters. */
export function LegacyStats({ stats, ruled = true, className }: { stats: LegacyStat[]; ruled?: boolean; className?: string }) {
  if (!stats.length) return null;
  return (
    <dl className={`grid grid-cols-2 lg:grid-cols-4 ${ruled ? "border-t-[3px] border-ink" : ""} ${className ?? ""}`}>
      {stats.map((stat, i) => (
        <div
          key={stat.label}
          className={
            "flex flex-col-reverse justify-end gap-2 border-ink/30 py-6 pr-4 " +
            (ruled ? "border-b " : "") +
            (i % 2 === 1 ? "pl-4 border-l lg:pl-6 " : "lg:pl-6 ") +
            (i > 0 ? "lg:border-l" : "lg:pl-0")
          }
        >
          <dt className="font-heritage text-xs tracking-[0.2em] uppercase sm:text-[0.8125rem]">
            <Tx es={stat.label} en={stat.labelEn ?? stat.label} />
          </dt>
          <dd className="font-display text-[clamp(3rem,7vw,5.5rem)] leading-[0.85]">
            <AnimatedCounter value={stat.value} plain={stat.plain} />
            {stat.suffix ? <span className="text-crimson">{stat.suffix}</span> : null}
          </dd>
        </div>
      ))}
    </dl>
  );
}
