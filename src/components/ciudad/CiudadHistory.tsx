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
  photo = null,
}: {
  championships: number[];
  stats: LegacyStat[];
  link?: boolean;
  headingSize?: HeadingSize;
  /** Make the banners selectable with a finals "box score" panel (Historia page). */
  details?: boolean;
  /** Historia: the real banners in the Pachín, full width above the drawn ones (uploaded in the Panel). */
  photo?: string | null;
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
      id={details ? "campeonatos" : undefined}
      aria-labelledby="cd-history-title"
      className={details ? "relative scroll-mt-24 overflow-hidden lg:scroll-mt-32 pt-6 pb-14 sm:pb-20 lg:pt-8 lg:pb-28" : "relative overflow-hidden py-14 sm:py-20 lg:py-28"}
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

        {photo ? (
          <figure className="-mx-5 mb-12 sm:-mx-8 lg:mx-0">
            <div className="lg:border lg:border-[var(--cd-rule)] lg:bg-[var(--cd-paper)] lg:p-[0.4rem]">
              <div className="cd-duo relative aspect-[4/3] w-full sm:aspect-[16/9] lg:aspect-[21/9]">
                <Image
                  src={photo}
                  alt=""
                  fill
                  sizes="(min-width: 1280px) 1200px, 100vw"
                  quality={75}
                  className="object-cover"
                />
                <div aria-hidden className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-ink/85 to-transparent" />
                <figcaption className="absolute inset-x-5 bottom-4 text-bone sm:inset-x-8 lg:inset-x-6 lg:bottom-5">
                  <span className="block font-heritage text-xs tracking-[0.24em] text-gold uppercase sm:text-[0.8125rem]">
                    <Tx es="Auditorio Juan Pachín Vicéns" en="Auditorio Juan Pachín Vicéns" />
                  </span>
                  <span className="mt-1 block font-wordmark text-xl uppercase sm:text-2xl lg:text-3xl">
                    <Tx es={`${championships.length} banderas en lo alto`} en={`${championships.length} banners in the rafters`} />
                  </span>
                </figcaption>
              </div>
            </div>
          </figure>
        ) : null}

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
