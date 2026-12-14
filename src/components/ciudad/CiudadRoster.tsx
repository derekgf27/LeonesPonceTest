"use client";

import clsx from "clsx";
import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ArrowIcon } from "@/components/icons";
import type { ArchPlayer } from "@/components/ciudad/cards";
import { ClawFill, CiudadHeading } from "@/components/ciudad/parts";
import { T, Tx } from "@/components/ciudad/T";
import { isSquareCutout } from "@/lib/player-photo";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { Player } from "@/lib/types";

export type RosterPlayer = ArchPlayer & { stats?: Player["stats"] };

const LABEL = "text-xs font-bold tracking-[0.14em] uppercase";
const STATS = [
  { key: "ppg", es: "PPJ", en: "PPG", title: { es: "Puntos por juego", en: "Points per game" } },
  { key: "rpg", es: "RPJ", en: "RPG", title: { es: "Rebotes por juego", en: "Rebounds per game" } },
  { key: "apg", es: "APJ", en: "APG", title: { es: "Asistencias por juego", en: "Assists per game" } },
] as const;

const fmt = (n: number | null | undefined) => (n == null ? "—" : n.toFixed(1));

/** The featured player: big photo over their number, name, season averages, profile link. */
function Spotlight({ player }: { player: RosterPlayer }) {
  const bsn = isSquareCutout(player.photo);
  return (
    <div>
      <div className="relative aspect-[5/4] overflow-hidden bg-crimson lg:aspect-square">
        <span
          aria-hidden
          className="pointer-events-none absolute -top-[0.08em] -right-[0.04em] font-display text-[clamp(14rem,34vw,26rem)] leading-none text-white/15 select-none"
        >
          {player.number ?? ""}
        </span>
        {player.photo ? (
          <Image
            key={player.slug}
            src={player.photo}
            alt={player.name}
            fill
            sizes="(min-width: 1024px) 40vw, 100vw"
            quality={75}
            className={clsx("cd-fade-in", bsn ? "object-contain object-bottom pt-[8%]" : "object-cover object-top")}
          />
        ) : (
          <ClawFill className="absolute inset-[18%] size-[64%] opacity-25" />
        )}
      </div>

      <div className="@container mt-5 border-t-[3px] border-bone pt-4">
        <p className={clsx(LABEL, "flex flex-wrap items-center gap-2 text-bone/80")}>
          {player.number != null ? (
            <span>
              <span className="sr-only">
                <T k="jersey" />{" "}
              </span>
              #{player.number}
            </span>
          ) : null}
          {player.position ? <span>· {player.position}</span> : null}
          {player.isImport ? (
            <span className="border border-bone/70 px-1.5 py-0.5">
              <T k="importTag" />
            </span>
          ) : null}
        </p>
        {/* One line, always: the size shrinks with the name's length to fit the column (slab caps ≈ 0.74em each). */}
        <h3
          className="mt-1 truncate font-wordmark leading-[1.05] whitespace-nowrap uppercase"
          style={{ fontSize: `min(3rem, calc(100cqi / ${(player.name.length * 0.74).toFixed(2)}))` }}
        >
          {player.name}
        </h3>
      </div>

      {player.stats ? (
        <dl className="mt-5 grid grid-cols-3 border-y border-bone/25">
          {STATS.map((s, i) => (
            <div key={s.key} className={clsx("py-3", i > 0 && "border-l border-bone/25 pl-4")}>
              <dt className={clsx(LABEL, "text-bone/80")}>
                <abbr title={s.title.es} className="no-underline">
                  <Tx es={s.es} en={s.en} />
                </abbr>
              </dt>
              <dd className="mt-1 font-display text-4xl leading-none tabular-nums">{fmt(player.stats?.[s.key])}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      <Link
        href={`/equipo/${player.slug}`}
        className="group mt-6 inline-flex min-h-12 items-center gap-2 bg-crimson px-6 text-sm font-bold tracking-[0.14em] text-white uppercase shadow-[4px_4px_0_var(--color-bone)] transition hover:-translate-y-0.5"
      >
        <Tx es="Ver perfil" en="View profile" />
        <span className="sr-only">: {player.name}</span>
        <ArrowIcon className="size-4 transition group-hover:translate-x-1" />
      </Link>
    </div>
  );
}

/** Small screens: the tapped player's photo, averages and profile link, opened right under their row. */
function RowPreview({ id, player }: { id: string; player: RosterPlayer }) {
  const bsn = isSquareCutout(player.photo);
  return (
    <div id={id} className="cd-fade-in flex gap-4 bg-bone/10 px-3 pt-1 pb-4 lg:hidden">
      <div className="relative size-24 shrink-0 overflow-hidden bg-crimson">
        {player.photo ? (
          <Image
            src={player.photo}
            alt=""
            fill
            sizes="96px"
            quality={75}
            className={bsn ? "object-contain object-bottom pt-[8%]" : "object-cover object-top"}
          />
        ) : (
          <ClawFill className="absolute inset-[18%] size-[64%] opacity-25" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        {player.stats ? (
          <dl className="grid grid-cols-3 gap-2">
            {STATS.map((s) => (
              <div key={s.key}>
                <dt className={clsx(LABEL, "text-bone/80")}>
                  <abbr title={s.title.es} className="no-underline">
                    <Tx es={s.es} en={s.en} />
                  </abbr>
                </dt>
                <dd className="mt-1 font-display text-2xl leading-none tabular-nums">{fmt(player.stats?.[s.key])}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        <Link
          href={`/equipo/${player.slug}`}
          className="group mt-3 inline-flex min-h-11 items-center gap-2 bg-crimson px-4 text-xs font-bold tracking-[0.14em] text-white uppercase"
        >
          <Tx es="Ver perfil" en="View profile" />
          <span className="sr-only">: {player.name}</span>
          <ArrowIcon className="size-4 transition group-hover:translate-x-1" />
        </Link>
      </div>
    </div>
  );
}

/**
 * Home roster board on ink: a spotlight player on the left, the whole roster as a sheet on the right.
 * Each row links to the player's profile; hovering or focusing a row previews that player in the spotlight (starts on the top scorer).
 */
export function CiudadRoster({
  players,
  title,
  kicker,
  allLink = true,
}: {
  players: RosterPlayer[];
  title?: string;
  /** Replaces "Roster", e.g. "Roster 2027 · Promedios de 2026" in the offseason, so the averages say which season they're from. */
  kicker?: ReactNode;
  allLink?: boolean;
}) {
  const { t } = useLocale();
  const top = players.reduce<RosterPlayer | null>((a, p) => ((p.stats?.ppg ?? -1) > (a?.stats?.ppg ?? -1) ? p : a), null);
  const [slug, setSlug] = useState(top?.slug ?? players[0]?.slug);
  /** The row whose preview is open on small screens (one at a time). */
  const [open, setOpen] = useState<string | null>(null);
  if (!players.length) return null;
  const selected = players.find((p) => p.slug === slug) ?? players[0];
  const hasPos = players.some((p) => p.position);
  const cols = hasPos ? "grid-cols-[3rem_1fr_auto_4rem]" : "grid-cols-[3rem_1fr_4rem]";

  const canHover = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  return (
    <section aria-labelledby="cd-roster-title" className="cd-dark relative overflow-hidden bg-ink py-14 sm:py-20 text-bone lg:py-28">
      <div className="container-x">
        <CiudadHeading
          size="lg"
          tone="crimson"
          id="cd-roster-title"
          kicker={kicker ?? t.ciudad.rosterKicker}
          title={title ?? t.ciudad.rosterTitle}
          href={allLink ? "/equipo" : undefined}
          linkLabel={allLink ? t.ciudad.rosterAll : undefined}
        />

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <Spotlight player={selected} />
          </div>

          <div className="lg:col-span-7">
            <p id="cd-roster-hint" className="sr-only">
              <Tx
                es="Cada nombre abre el perfil del jugador, o en pantallas pequeñas, una vista previa con enlace al perfil."
                en="Each name opens the player's profile, or on small screens, a preview with a link to the profile."
              />
            </p>
            <div className={clsx(LABEL, cols, "grid gap-3 border-b-[3px] border-bone pb-2 text-bone/80")} aria-hidden>
              <span className="pl-3">#</span>
              <span>
                <Tx es="Jugador" en="Player" />
              </span>
              {hasPos ? (
                <span className="hidden sm:block">
                  <Tx es="Posición" en="Position" />
                </span>
              ) : null}
              <span className="col-start-[-2] pr-3 text-right">
                <Tx es="PPJ" en="PPG" />
              </span>
            </div>
            <ul aria-label={t.ciudad.rosterRegion} aria-describedby="cd-roster-hint">
              {players.map((p) => {
                const on = p.slug === selected.slug;
                const expanded = open === p.slug;
                const cells = (
                  <>
                    <span className={clsx("pl-3 font-display text-2xl leading-none tabular-nums", on ? "text-white" : "text-bone/80")}>
                      {p.number ?? ""}
                    </span>
                    <span className="min-w-0 truncate font-semibold underline-offset-4 group-hover:underline group-focus-visible:underline">{p.name}</span>
                    {hasPos ? <span className="hidden text-sm text-bone/75 sm:block">{p.position ?? ""}</span> : null}
                    <span className="col-start-[-2] pr-3 text-right font-semibold tabular-nums">
                      <span className="sr-only">
                        <Tx es="Puntos por juego: " en="Points per game: " />
                      </span>
                      {fmt(p.stats?.ppg)}
                    </span>
                  </>
                );
                const rowClass = (active: boolean) =>
                  clsx(
                    cols,
                    "group min-h-11 w-full items-center gap-3 py-1.5 text-left transition-colors",
                    active ? "bg-bone/10 shadow-[inset_4px_0_0_var(--color-crimson)]" : "hover:bg-bone/5",
                  );
                return (
                  <li key={p.slug} className="border-b border-bone/20">
                    {/* Wide screens: the spotlight sits beside the list. Hover (or a first tap on touch screens) previews; a click opens the profile. */}
                    <Link
                      href={`/equipo/${p.slug}`}
                      onMouseEnter={() => canHover() && setSlug(p.slug)}
                      onFocus={() => setSlug(p.slug)}
                      onClick={(e) => {
                        if (!canHover() && !on) {
                          e.preventDefault();
                          setSlug(p.slug);
                        }
                      }}
                      className={clsx(rowClass(on), "hidden lg:grid")}
                    >
                      {cells}
                    </Link>
                    {/* Phones and tablets: the spotlight is above, out of view, so a tap opens a preview right under the row. */}
                    <button
                      type="button"
                      aria-expanded={expanded}
                      aria-controls={`cd-roster-pv-${p.slug}`}
                      onClick={() => {
                        setOpen(expanded ? null : p.slug);
                        setSlug(p.slug);
                      }}
                      className={clsx(rowClass(expanded), "grid lg:hidden")}
                    >
                      {cells}
                    </button>
                    {expanded ? <RowPreview id={`cd-roster-pv-${p.slug}`} player={p} /> : null}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
