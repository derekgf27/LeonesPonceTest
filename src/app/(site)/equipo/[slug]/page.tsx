import clsx from "clsx";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { ArrowIcon, BagIcon } from "@/components/icons";
import { StoryCard } from "@/components/ciudad/cards";
import { CiudadHeading, ClawFill, DuoImage } from "@/components/ciudad/parts";
import { RichText } from "@/components/ui/RichText";
import { isBsnPhoto } from "@/lib/bsn-parse";
import { getPlayer, getPlayers, getPostsForPlayer, getSeasonState } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { SHARE_IMAGE } from "@/lib/share-image";
import { formatPrice, productPath, shopPath } from "@/lib/store";
import { Tx } from "@/components/ciudad/T";

export async function generateStaticParams() {
  const players = await getPlayers();
  return players.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/equipo/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const player = await getPlayer(slug);
  if (!player) return {};
  const desc = `#${player.number ?? ""} ${player.name}${player.position ? `, ${player.position}` : ""} de los Leones de Ponce.`;
  return {
    title: player.name,
    description: desc,
    alternates: { canonical: `/equipo/${player.slug}` },
    openGraph: {
      title: `${player.name} | Leones de Ponce`,
      description: desc,
      images: player.photo ? [player.photo] : [SHARE_IMAGE],
    },
  };
}

export default function PlayerPage({ params }: PageProps<"/equipo/[slug]">) {
  return (
    <Suspense fallback={<PlayerFallback />}>
      <PlayerContent params={params} />
    </Suspense>
  );
}

async function PlayerContent({
  params,
}: {
  params: PageProps<"/equipo/[slug]">["params"];
}) {
  const { slug } = await params;
  const [player, news, { offseason, season }] = await Promise.all([
    getPlayer(slug),
    getPostsForPlayer(slug, 3),
    getSeasonState(),
  ]);
  if (!player) notFound();

  const [first, ...rest] = player.name.split(" ");
  // Size the name so its widest word fits its column on one line, capped at the design size.
  // Rokkitt 900 caps average ≈ 0.62em; M/W are ≈ 1em and I/J narrow, so weight them, plus a small margin.
  const capWidth = (c: string) =>
    /[MW]/.test(c) ? 1.02 : /[IJ1]/.test(c) ? 0.4 : 0.68;
  const widestWord = Math.max(
    ...player.name
      .toUpperCase()
      .split(/\s+/)
      .map((w) => [...w].reduce((n, c) => n + capWidth(c), 0)),
    1,
  );
  const nameSize = `min(7rem, ${(100 / widestWord).toFixed(2)}cqi)`;
  const facts: { es: string; en: string; value: ReactNode }[] = [
    {
      es: "Número",
      en: "Number",
      value: player.number != null ? `#${player.number}` : null,
    },
    { es: "Posición", en: "Position", value: player.position },
    { es: "Estatura", en: "Height", value: player.height },
    { es: "Peso", en: "Weight", value: player.weight },
    {
      es: "Nacimiento",
      en: "Born",
      value: player.birthDate && formatDate(`${player.birthDate}T12:00:00Z`),
    },
    { es: "Natural de", en: "Hometown", value: player.hometown },
    { es: "Nacionalidad", en: "Nationality", value: player.nationality },
    { es: "Universidad", en: "College", value: player.college },
    {
      es: "Estatus",
      en: "Status",
      value: player.isImport ? (
        <Tx es="Refuerzo" en="Import" />
      ) : (
        <Tx es="Nativo" en="Native" />
      ),
    },
  ].filter((f) => Boolean(f.value));
  const stats = player.stats
    ? [
        {
          es: "PPJ",
          en: "PPG",
          esLabel: "Puntos por juego",
          enLabel: "Points per game",
          value: player.stats.ppg,
        },
        {
          es: "RPJ",
          en: "RPG",
          esLabel: "Rebotes por juego",
          enLabel: "Rebounds per game",
          value: player.stats.rpg,
        },
        {
          es: "APJ",
          en: "APG",
          esLabel: "Asistencias por juego",
          enLabel: "Assists per game",
          value: player.stats.apg,
        },
      ].filter((st): st is typeof st & { value: number } => st.value != null)
    : [];
  const c = player.career;
  const careerStats = c
    ? [
        {
          es: "PPJ",
          en: "PPG",
          esLabel: "Puntos por juego",
          enLabel: "Points per game",
          value: c.ppg,
          pct: false,
        },
        {
          es: "RPJ",
          en: "RPG",
          esLabel: "Rebotes por juego",
          enLabel: "Rebounds per game",
          value: c.rpg,
          pct: false,
        },
        {
          es: "APJ",
          en: "APG",
          esLabel: "Asistencias por juego",
          enLabel: "Assists per game",
          value: c.apg,
          pct: false,
        },
        {
          es: "TC%",
          en: "FG%",
          esLabel: "Porcentaje de campo",
          enLabel: "Field goal percentage",
          value: c.fgPct,
          pct: true,
        },
        {
          es: "3P%",
          en: "3P%",
          esLabel: "Porcentaje de tres",
          enLabel: "Three-point percentage",
          value: c.threePct,
          pct: true,
        },
        {
          es: "TL%",
          en: "FT%",
          esLabel: "Porcentaje de tiros libres",
          enLabel: "Free throw percentage",
          value: c.ftPct,
          pct: true,
        },
      ].filter((st): st is typeof st & { value: number } => st.value != null)
    : [];
  const careerSpan = c?.firstYear
    ? c.lastYear && c.lastYear !== c.firstYear
      ? `${c.firstYear}–${c.lastYear}`
      : String(c.firstYear)
    : null;
  const hasBody =
    stats.length > 0 ||
    careerStats.length > 0 ||
    Boolean(player.bio?.length) ||
    news.length > 0;

  return (
    <>
      <header className="container-x overflow-x-clip pt-6 lg:pt-10">
        <div className="flex min-h-12 items-center justify-between gap-4 border-b border-ink/30 pb-3">
          <Link
            href="/equipo"
            className="group inline-flex min-h-11 items-center gap-2 text-sm font-bold tracking-[0.14em] uppercase"
          >
            <ArrowIcon className="size-4 rotate-180 transition group-hover:-translate-x-1" />
            <Tx es="Roster" en="Roster" />
          </Link>
          {player.isImport ? (
            <span className="cd-stamp -rotate-2 text-crimson">
              <Tx es="Refuerzo" en="Import" />
            </span>
          ) : null}
        </div>

        {/* Poster: name | player on a crimson disc | facts. Phones stack disc → name → facts. */}
        <div className="grid items-center gap-x-10 gap-y-10 py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)_minmax(0,1fr)] lg:py-14">
          <div className="@container order-2 lg:order-1">
            {player.position ? (
              <p className="mb-4 font-heritage text-sm tracking-[0.28em] uppercase">
                {player.position}
              </p>
            ) : null}
            <h1
              style={{ fontSize: nameSize }}
              className="font-wordmark leading-[0.82] tracking-[-0.03em] break-words uppercase"
            >
              <span className="cd-rise">
                <span>{first}</span>
              </span>
              {rest.length ? (
                <span className="cd-rise text-crimson">
                  <span style={{ animationDelay: "0.08s" }}>
                    {rest.join(" ")}
                  </span>
                </span>
              ) : null}
            </h1>
          </div>

          <div className="order-1 lg:order-2">
            <div className="relative mx-auto aspect-square w-full max-w-[min(100%-0.75rem,18rem)] animate-fade-up sm:max-w-[22rem] lg:max-w-none">
              {/* Offset ink ring behind the disc: the "misregistered print" look used across the site. */}
              <div
                aria-hidden
                className="absolute inset-0 translate-x-3 translate-y-3 rounded-full border-2 border-ink"
              />
              <div className="absolute inset-0 overflow-hidden rounded-full bg-crimson">
                {player.photo ? (
                  <Image
                    src={player.photo}
                    alt={player.name}
                    fill
                    preload
                    sizes="(min-width: 1024px) 420px, 90vw"
                    quality={75}
                    className={isBsnPhoto(player.photo) ? "object-contain object-bottom px-[12%] pt-[14%]" : "object-cover object-top"}
                  />
                ) : (
                  <>
                    <ClawFill className="cd-claw cd-claw-in absolute inset-[14%] size-[72%] opacity-25" />
                    <span
                      aria-hidden
                      className="absolute inset-0 grid place-items-center font-display text-[clamp(7rem,30vw,13rem)] leading-none text-bone tabular-nums"
                    >
                      {player.number ?? ""}
                    </span>
                  </>
                )}
              </div>
              {player.photo && player.number != null ? (
                <span
                  aria-hidden
                  className="absolute right-[4%] bottom-[4%] grid size-[24%] place-items-center rounded-full border-[3px] border-bone bg-ink font-display text-[clamp(2rem,7vw,3.5rem)] leading-none text-bone tabular-nums"
                >
                  {player.number}
                </span>
              ) : null}
            </div>
          </div>

          {facts.length > 0 ? (
            <dl className="order-3 animate-fade-up border-t-[3px] border-ink [animation-delay:0.15s] lg:order-3">
              {facts.map((f) => (
                <div
                  key={f.es}
                  className="flex items-baseline justify-between gap-4 border-b border-ink/25 py-3"
                >
                  <dt className="text-sm font-bold tracking-[0.12em] uppercase">
                    <Tx es={f.es} en={f.en} />
                  </dt>
                  <dd className="text-right text-lg font-semibold">
                    {f.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
        <div className="cd-rule-double" />
      </header>

      {hasBody ? (
        <div className="container-x grid gap-12 py-12 lg:grid-cols-[1fr_20rem] lg:gap-16 lg:py-16">
          <div className="flex flex-col gap-12">
            {stats.length > 0 && (
              <section aria-labelledby="season-title">
                <h2
                  id="season-title"
                  className="mb-3 text-sm font-bold tracking-[0.12em] uppercase"
                >
                  {/* In the offseason these are last season's numbers: say which season. */}
                  {offseason && season != null ? (
                    <Tx es={`Temporada ${season} (pasada)`} en={`${season} season (last season)`} />
                  ) : (
                    <Tx es="Esta temporada" en="This season" />
                  )}
                </h2>
                <dl className="grid grid-cols-3 border-y-[3px] border-ink">
                  {stats.map((st, i) => (
                    <div
                      key={st.es}
                      className={
                        i > 0 ? "border-l border-ink/30 py-5 pl-5" : "py-5"
                      }
                    >
                      <dt className="text-sm font-bold tracking-[0.08em] uppercase sm:text-base">
                        <span aria-hidden>
                          <Tx es={st.es} en={st.en} />
                        </span>
                        <span className="sr-only">
                          <Tx es={st.esLabel} en={st.enLabel} />
                        </span>
                      </dt>
                      <dd className="mt-1 font-display text-[clamp(3rem,8vw,5rem)] leading-[0.85] tabular-nums">
                        {st.value.toFixed(1)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            {careerStats.length > 0 && (
              <section aria-labelledby="career-title">
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <h2
                    id="career-title"
                    className="text-sm font-bold tracking-[0.12em] uppercase"
                  >
                    <Tx es="Carrera en el BSN" en="BSN career" />
                    {careerSpan ? (
                      <span className="tabular-nums"> · {careerSpan}</span>
                    ) : null}
                  </h2>
                  {c?.seasons || c?.games ? (
                    <p className="text-sm font-bold tracking-[0.12em] uppercase tabular-nums">
                      {c.seasons ? (
                        <Tx
                          es={`${c.seasons} temporada${c.seasons === 1 ? "" : "s"}`}
                          en={`${c.seasons} season${c.seasons === 1 ? "" : "s"}`}
                        />
                      ) : null}
                      {c.seasons && c.games ? " · " : null}
                      {c.games ? (
                        <Tx es={`${c.games} juegos`} en={`${c.games} games`} />
                      ) : null}
                    </p>
                  ) : null}
                </div>
                <dl className="grid grid-cols-3 border-y-[3px] border-ink">
                  {careerStats.map((st, i) => (
                    <div
                      key={st.es}
                      className={clsx(
                        "py-5",
                        i % 3 !== 0 && "border-l border-ink/30 pl-5",
                        i >= 3 && "border-t border-ink/30",
                      )}
                    >
                      <dt className="text-sm font-bold tracking-[0.08em] uppercase sm:text-base">
                        <span aria-hidden>
                          <Tx es={st.es} en={st.en} />
                        </span>
                        <span className="sr-only">
                          <Tx es={st.esLabel} en={st.enLabel} />
                        </span>
                      </dt>
                      <dd className="mt-1 font-display text-[clamp(2.5rem,6vw,4rem)] leading-[0.85] tabular-nums">
                        {st.value.toFixed(1)}
                        {st.pct ? (
                          <span className="text-[0.55em]">%</span>
                        ) : null}
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-2 text-sm text-ink/80">
                  <Tx
                    es="Fuente: estadísticas oficiales del BSN. Todos los equipos."
                    en="Source: official BSN statistics. All teams."
                  />
                </p>
              </section>
            )}

            {player.bio?.length ? (
              <div className="prose-leones max-w-3xl">
                <RichText value={player.bio} />
              </div>
            ) : null}

            {news.length > 0 && (
              <section aria-labelledby="player-news">
                <CiudadHeading
                  id="player-news"
                  kicker={<Tx es="Sala de prensa" en="Newsroom" />}
                  title={`Noticias de ${first}`}
                />
                <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                  {news.map((p) => (
                    <li key={p.slug} className="border-t border-ink/30 pt-5">
                      <StoryCard post={p} />
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          {player.jersey && (
            <aside
              aria-label="Su camiseta"
              className="lg:sticky lg:top-28 lg:self-start"
            >
              <JerseyCard slug={player.slug} jersey={player.jersey} />
            </aside>
          )}
        </div>
      ) : player.jersey ? (
        // Nothing else to show yet (no stats, bio or news): the jersey becomes a full-width band instead of a lone sidebar.
        <aside aria-label="Su camiseta" className="container-x py-12 lg:py-16">
          <JerseyCard slug={player.slug} jersey={player.jersey} wide />
        </aside>
      ) : null}
    </>
  );
}

type Jersey = NonNullable<
  NonNullable<Awaited<ReturnType<typeof getPlayer>>>["jersey"]
>;

/** "Wear his jersey" card: a sidebar card, or (`wide`) a horizontal band with the photo beside the text. */
function JerseyCard({
  slug,
  jersey,
  wide = false,
}: {
  slug: string;
  jersey: Jersey;
  wide?: boolean;
}) {
  return (
    <Link
      // While the jersey's AC Sports page is down, the card opens the store instead of a broken page.
      href={jersey.live === false ? shopPath(`jugador-${slug}`) : productPath(jersey.url, `jugador-${slug}`)}
      className={clsx(
        "cd-crimson cd-reveal group block bg-crimson p-5 text-white",
        wide &&
          "sm:grid sm:grid-cols-[minmax(0,13rem)_1fr] sm:items-center sm:gap-8 sm:p-6 lg:grid-cols-[minmax(0,15rem)_1fr]",
      )}
    >
      {wide ? null : (
        <p className="border-b border-white/60 pb-2 text-sm font-bold tracking-[0.12em] uppercase">
          <Tx es="Lleva su camiseta" en="Wear his jersey" />
        </p>
      )}
      {jersey.image && (
        <div
          className={clsx(
            "border border-white/80 p-1.5 transition group-hover:shadow-[6px_6px_0_var(--color-ink)]",
            wide ? "mx-auto max-w-[13rem] sm:mx-0 sm:max-w-none" : "mt-4",
          )}
        >
          <div className="relative aspect-[3/4]">
            <DuoImage
              src={jersey.image}
              alt={jersey.name}
              sizes={wide ? "240px" : "300px"}
              className="cd-panel absolute inset-0"
            />
          </div>
        </div>
      )}
      <div className={wide ? "mt-5 sm:mt-0" : undefined}>
        {wide ? (
          <>
            <p className="text-sm font-bold tracking-[0.12em] uppercase">
              <Tx es="Lleva su camiseta" en="Wear his jersey" />
            </p>
            <p className="mt-3 font-wordmark text-[clamp(1.75rem,4vw,3rem)] leading-[0.95] uppercase">
              {jersey.name}
            </p>
          </>
        ) : (
          <p className="mt-4 font-semibold leading-snug">{jersey.name}</p>
        )}
        <div
          className={clsx(
            "flex items-center gap-3",
            wide ? "mt-6 flex-wrap gap-x-6" : "mt-2 justify-between",
          )}
        >
          <p className="flex items-baseline gap-2">
            {jersey.fromPrice ? <span className="text-sm font-semibold"><Tx es="Desde" en="From" /></span> : null}
            <span
              className={clsx(
                "font-display leading-none",
                wide ? "text-5xl" : "text-3xl",
              )}
            >
              {formatPrice(jersey.price)}
            </span>
            {jersey.compareAt &&
            jersey.price != null &&
            jersey.compareAt > jersey.price ? (
              <s className="text-base text-white/90">
                {formatPrice(jersey.compareAt)}
              </s>
            ) : null}
          </p>
          <span className="inline-flex min-h-11 shrink-0 items-center gap-2 bg-ink px-4 text-sm font-bold tracking-[0.12em] uppercase">
            {jersey.live === false ? (
              <Tx es="Próximamente" en="Coming soon" />
            ) : (
              <>
                <BagIcon className="size-4" />
                <Tx es="Comprar" en="Buy" />
              </>
            )}
          </span>
        </div>
      </div>
    </Link>
  );
}

function PlayerFallback() {
  return (
    <div className="container-x py-12" aria-busy>
      <div className="h-4 w-24 animate-pulse bg-ink/10" />
      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <div className="h-48 animate-pulse bg-ink/10 lg:col-span-7" />
        <div className="cd-panel mx-auto aspect-[3/4] w-full max-w-sm animate-pulse bg-ink/10 lg:col-span-5" />
      </div>
    </div>
  );
}
