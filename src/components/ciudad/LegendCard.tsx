import clsx from "clsx";
import Image from "next/image";
import Link from "next/link";
import { ArrowIcon } from "@/components/icons";
import { DuoImage } from "@/components/ciudad/parts";
import { ChampionBanner } from "@/components/ciudad/RetiredBanner";
import { Tx } from "@/components/ciudad/T";
import { fmtDate, paragraphs, RETIRED_STATS, splitName, yearRanges, type Legend } from "@/lib/retired-shared";

const fmtNumber = (n: number) => n.toLocaleString("en-US");

/**
 * A legend's card (Celtics-style, in our colours): crimson header with the number, the name (first names
 * small, last name big) and the photo; then the career with the Leones, details, titles, records and bio.
 * Used in the pop-up on /historia and on /historia/retirados/[numero].
 */
export function LegendCard({
  legend: r,
  heading: Heading = "h2",
  preload = false,
  bordered = false,
  pageHref,
}: {
  legend: Legend;
  heading?: "h1" | "h2";
  preload?: boolean;
  /** An ink border around the card (the legend's page); a cut-out photo still comes out over it. */
  bordered?: boolean;
  /** Pop-up version: first bio paragraph full width, then details, titles and records in one row, then a button to the full page. */
  pageHref?: string;
}) {
  const [first, last] = splitName(r.name);
  const stats = RETIRED_STATS.flatMap((s) => (r[s.key] != null ? [{ ...s, value: r[s.key] as number }] : []));
  const hasRanks = stats.some((st) => r.ranks[st.key]);
  const fullBio = paragraphs(r.bio);
  const bio = pageHref ? fullBio.slice(0, 1) : fullBio;
  const cutout = Boolean(r.photo && r.cutout);
  const bornText = (lang: "es" | "en") => [r.born ? fmtDate(r.born, lang) : null, r.hometown].filter(Boolean).join(lang === "es" ? ", en " : ", in ");

  const details = [
    r.fullName && r.fullName !== r.name ? { es: "Nombre completo", en: "Full name", value: r.fullName } : null,
    r.nickname ? { es: "Apodo", en: "Nickname", value: `“${r.nickname}”` } : null,
    r.born || r.hometown
      ? { es: r.born ? "Nació" : "Natural de", en: r.born ? "Born" : "Hometown", value: <Tx es={bornText("es")} en={bornText("en")} /> }
      : null,
    r.died ? { es: "Falleció", en: "Died", value: <Tx es={fmtDate(r.died, "es")} en={fmtDate(r.died, "en")} /> } : null,
  ].filter((d) => d != null);

  // Position, height and weight on one unlabelled line (position always in English): "Point Guard · 6'2" · 175 lb"
  const profile = [r.position, r.height, r.weight ? `${r.weight} lb` : null].filter(Boolean).join(" · ");

  const detailsBlock =
    details.length || profile ? (
      <div className="border-t-[3px] border-ink">
        {profile ? <p className="border-b border-ink/25 py-3 font-display text-xl leading-tight tracking-[0.02em]">{profile}</p> : null}
        {details.length ? (
          <dl>
            {details.map((d) => (
              <div key={d.es} className="border-b border-ink/25 py-3">
                <dt className="font-heritage text-[0.6875rem] tracking-[0.2em] uppercase">
                  <Tx es={d.es} en={d.en} />
                </dt>
                <dd className="mt-0.5 font-semibold">{d.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
    ) : null;

  const titlesBlock = r.titles.length ? (
    <div>
      <p className="font-heritage text-xs tracking-[0.2em] uppercase">
        <Tx es={`Campeón con Ponce · ${r.titles.length}`} en={`Champion with Ponce · ${r.titles.length}`} />
      </p>
      {/* Mini championship banners, hung from a thin rafter like the wall in Historia */}
      <ul className={clsx("mt-3 gap-y-5", pageHref ? "flex flex-wrap" : "grid grid-cols-2")}>
        {r.titles.map((y) => (
          // each banner carries its own rafter segment, so every row has a beam
          <li key={y} className={clsx("border-t-[3px] border-ink px-2", pageHref && "w-32")}>
            <span aria-hidden className="mx-auto flex h-2.5 w-1/2 justify-between">
              <span className="w-px bg-ink" />
              <span className="w-px bg-ink" />
            </span>
            <span className="sr-only">
              <Tx es="Campeón" en="Champion" />{" "}
            </span>
            <ChampionBanner year={y} />
          </li>
        ))}
      </ul>
    </div>
  ) : null;

  const bioBlock = bio.length ? (
    <div className="max-w-3xl space-y-4 text-lg leading-relaxed text-ink/85">
      {bio.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </div>
  ) : null;

  return (
    <article
      className={clsx(
        "text-ink",
        // Room above for a cut-out's head; in the pop-up the controls float over this space.
        pageHref ? (cutout ? "pt-20 sm:pt-24" : "pt-[3.75rem] sm:pt-[4.25rem]") : cutout && "pt-24 sm:pt-32",
      )}
    >
      <div className={clsx(bordered && "border-[3px] border-ink")}>
        <header
          className={clsx(
            "cd-crimson relative border-b-4 border-crimson text-white",
            // Black behind the gold number and name, red behind the photo: top-to-bottom on phones (photo on top),
            // left-to-right on wider screens (photo on the right).
            "bg-[linear-gradient(to_top,var(--color-ink)_0%,var(--color-ink)_40%,var(--color-crimson)_75%)]",
            "sm:bg-[linear-gradient(to_right,var(--color-ink)_0%,var(--color-ink)_40%,var(--color-crimson)_66%)]",
          )}
        >
          {cutout && r.photo ? (
            // Celtics-style: the player stands on the bottom edge of the header, big, and comes out over the top.
            <div className="pointer-events-none relative h-60 sm:absolute sm:inset-y-0 sm:right-0 sm:h-auto sm:w-[48%] lg:right-6">
              {/* A soft dark spotlight behind the player, so the photo (even a red jersey) stands off the red. */}
              <div
                aria-hidden
                className="absolute inset-0 bg-[radial-gradient(ellipse_48%_60%_at_50%_58%,rgb(18_3_7/0.62),rgb(18_3_7/0.25)_55%,transparent_80%)] sm:bg-[radial-gradient(ellipse_42%_62%_at_62%_55%,rgb(18_3_7/0.62),rgb(18_3_7/0.25)_55%,transparent_80%)]"
              />
              {/* Rises exactly as far as the room left above the card (smaller in the pop-up), so the head is never cut. */}
              <div className={clsx("absolute inset-x-0 bottom-0", pageHref ? "-top-20 sm:-top-24" : "-top-24 sm:-top-32")}>
                <Image
                  src={r.photo}
                  alt={r.name}
                  fill
                  sizes="(min-width: 1024px) 480px, (min-width: 640px) 48vw, 100vw"
                  preload={preload}
                  className="object-contain object-bottom drop-shadow-[0_12px_24px_rgb(0_0_0/0.45)] sm:object-right-bottom"
                />
              </div>
            </div>
          ) : null}

          <div
            className={clsx(
              "relative grid gap-6 p-6 sm:items-end sm:gap-10 sm:p-10",
              cutout ? "sm:min-h-[26rem] sm:pr-[50%]" : "sm:grid-cols-[1fr_auto]",
            )}
          >
            <div className="min-w-0">
              {/* The number in metallic gold (a gradient clipped to the digits), the brightest thing on the card */}
              <p className="w-fit font-display text-[clamp(7rem,18vw,11.5rem)] leading-[0.8] tabular-nums drop-shadow-[0_3px_0_rgb(70_8_14/0.55)]">
                <span className="sr-only">
                  <Tx es="Número retirado" en="Retired number" />{" "}
                </span>
                <span className="cd-gold">{r.number}</span>
              </p>
              <Heading className="mt-5">
                {first ? <span className="mb-1 block font-wordmark text-2xl leading-tight uppercase sm:text-3xl">{first}</span> : null}
                <span className="block font-wordmark text-[clamp(3rem,9vw,5.75rem)] leading-[0.96] tracking-[-0.02em] break-words uppercase">
                  {last}
                </span>
              </Heading>
              {r.years ? (
                <p className="mt-6 font-display text-2xl leading-tight tabular-nums">
                  <span className="sr-only">
                    <Tx es="Con los Leones:" en="With the Leones:" />{" "}
                  </span>
                  {yearRanges(r.years).join(" · ")}
                </p>
              ) : null}
            </div>

            {r.photo && !cutout ? (
              <div className="cd-mount order-first w-40 rotate-[-1.5deg] shadow-[8px_8px_0_var(--color-ink)] sm:order-none sm:w-56 lg:w-64">
                <DuoImage
                  src={r.photo}
                  alt={r.name}
                  sizes="(min-width: 1024px) 256px, (min-width: 640px) 224px, 160px"
                  preload={preload}
                  className="aspect-[4/5] w-full"
                />
              </div>
            ) : null}
          </div>
        </header>

        {stats.length ? (
          <section aria-label="Con los Leones" className="border-b-[3px] border-ink bg-bone px-6 py-6 sm:px-10">
            <h3 className="font-heritage text-xs tracking-[0.2em] text-crimson uppercase">
              <Tx es="Su carrera con los Leones" en="Career with the Leones" />
            </h3>
            {/* Short vertical lines between the columns; one long line under the numbers when there are ranks
                (no column gap, so the cells' top borders join up). */}
            <dl className="mt-4 grid grid-cols-3 gap-y-5 sm:grid-cols-4 lg:grid-cols-7">
              {stats.map((s) => {
                const rank = r.ranks[s.key];
                return (
                  // Read as label, number, rank; shown as number, label, rank.
                  <div key={s.key} className="flex flex-col">
                    <dt className="order-2 border-l-2 border-ink/20 pr-2 pl-3 text-xs font-bold tracking-[0.1em] text-ink/75 uppercase">
                      <Tx es={s.es} en={s.en} />
                    </dt>
                    <dd className="order-1 border-l-2 border-ink/20 pr-2 pl-3 font-display text-[clamp(1.75rem,4vw,2.5rem)] leading-none tabular-nums">
                      {fmtNumber(s.value)}
                    </dd>
                    {hasRanks ? (
                      <dd aria-hidden={rank ? undefined : true} className="order-3 mt-3 border-t border-ink/30 pt-2.5 pr-2 pl-3.5">
                        {rank ? (
                          <>
                            <span className="block font-display text-xl leading-none text-crimson tabular-nums">
                              <Tx es={`${rank.rank}.º`} en={`#${rank.rank}`} />
                            </span>
                            <span className="mt-1 block text-[0.625rem] leading-tight font-bold tracking-[0.12em] text-ink/60 uppercase">
                              <Tx
                                es={rank.tied ? "en la franquicia · empate" : "en la franquicia"}
                                en={rank.tied ? "in franchise · tie" : "in franchise"}
                              />
                            </span>
                          </>
                        ) : null}
                      </dd>
                    ) : null}
                  </div>
                );
              })}
            </dl>
          </section>
        ) : null}

        {pageHref ? (
          // Pop-up: the story first, full width; then the facts in one row; then the way to the full page.
          <div className="space-y-10 bg-bone px-6 py-8 sm:px-10 sm:py-10">
            {bioBlock}
            {detailsBlock || titlesBlock ? (
              <div className="flex flex-wrap items-start gap-x-10 gap-y-8">
                {detailsBlock ? <div className="w-full sm:w-60">{detailsBlock}</div> : null}
                {titlesBlock ? <div className="sm:ml-auto">{titlesBlock}</div> : null}
              </div>
            ) : null}
            <Link href={pageHref} className="group inline-flex min-h-12 items-center gap-3 bg-ink px-5 py-3 text-bone transition hover:bg-crimson">
              <span className="font-wordmark text-lg uppercase">
                <Tx es="Leer su historia completa" en="Read the full story" />
              </span>
              <ArrowIcon className="size-5 shrink-0 transition group-hover:translate-x-1" />
            </Link>
          </div>
        ) : (
          <div className="grid gap-10 bg-bone px-6 py-8 sm:px-10 sm:py-10 lg:grid-cols-[17rem_1fr] lg:gap-14">
            <div className="space-y-8">
              {detailsBlock}
              {titlesBlock}
            </div>
            {bioBlock}
          </div>
        )}
      </div>
    </article>
  );
}
