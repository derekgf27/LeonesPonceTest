import clsx from "clsx";
import Link from "next/link";
import { ArrowIcon } from "@/components/icons";
import { ClawFill, DuoImage } from "@/components/ciudad/parts";
import { isSquareCutout } from "@/lib/player-photo";
import { CategoryLabel, LocalDate, T, Tx } from "@/components/ciudad/T";
import { TeamLogo } from "@/components/ui/TeamLogo";
import { discountPercent } from "@/lib/ciudad";
import { formatPrice, productPath, shopPath } from "@/lib/store";
import type { Player, PostSummary, Product, StandingsTable } from "@/lib/types";

/* ---------- News ---------- */

export function Dateline({ post }: { post: PostSummary }) {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold tracking-[0.16em] uppercase sm:text-[0.8125rem]">
      <span className="border border-crimson px-1.5 py-0.5 text-crimson">
        <CategoryLabel category={post.category} />
      </span>
      <LocalDate iso={post.date} className="text-ink/75" />
    </p>
  );
}

/** Newspaper story: rectangular duotone photo, dateline, slab headline. */
export function StoryCard({ post, lead = false }: { post: PostSummary; lead?: boolean }) {
  return (
    <article className="h-full">
      <Link href={`/noticias/${post.slug}`} className="cd-reveal group flex h-full flex-col">
        {post.image ? (
          <div className={clsx("relative mb-4 border border-ink p-1.5", lead ? "aspect-[16/10]" : "aspect-[3/2]")}>
            <DuoImage
              src={post.image}
              alt={post.imageAlt ?? ""}
              sizes={lead ? "(min-width: 1024px) 60vw, 92vw" : "(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw"}
              quality={lead ? 75 : 60}
              preload={lead}
              className="size-full"
              whole
            />
          </div>
        ) : (
          <div
            aria-hidden
            className={clsx(
              "relative mb-4 grid place-items-center overflow-hidden border border-ink bg-crimson",
              lead ? "aspect-[16/10]" : "aspect-[3/2]",
            )}
          >
            <ClawFill className="w-2/5 opacity-25" />
          </div>
        )}
        <Dateline post={post} />
        <h3
          className={clsx(
            "mt-2 font-wordmark leading-[1] text-balance group-hover:underline group-hover:decoration-crimson group-hover:underline-offset-4",
            lead ? "text-[clamp(2rem,4.4vw,3.5rem)] group-hover:decoration-4" : "text-2xl group-hover:decoration-2",
          )}
        >
          {post.title}
        </h3>
        {lead && post.excerpt ? <p className="mt-3 max-w-2xl text-lg text-ink/80">{post.excerpt}</p> : null}
        <span className="mt-auto inline-flex min-h-11 items-center gap-2 pt-3 text-sm font-bold tracking-[0.14em] uppercase">
          <T k="readStory" />
          <ArrowIcon className="size-4 transition group-hover:translate-x-1" />
        </span>
      </Link>
    </article>
  );
}

/* ---------- Players ---------- */

export type ArchPlayer = Pick<Player, "slug" | "name" | "number" | "position" | "isImport" | "photo">;

/** Arch player card: duotone photo (or crimson arch with claw + number), huge number, name. */
export function PlayerArchCard({ player, sizes = "240px" }: { player: ArchPlayer; sizes?: string }) {
  return (
    <Link href={`/equipo/${player.slug}`} className="cd-reveal group @container block">
      <div className="cd-mount transition group-hover:-translate-y-1">
        <div className="relative aspect-[3/4] w-full">
          {player.photo ? (
            <DuoImage
              src={player.photo}
              alt={player.name}
              sizes={sizes}
              className="cd-panel absolute inset-0 bg-crimson"
              imgClassName={isSquareCutout(player.photo) ? "object-contain! object-bottom origin-bottom scale-[1.14]" : "object-top"}
            />
          ) : (
            <div className="cd-panel absolute inset-0 grid place-items-center overflow-hidden bg-crimson">
              <ClawFill className="cd-claw cd-claw-hover absolute inset-[12%] size-[76%] opacity-25" />
              <span aria-hidden className="relative font-display text-[min(8.5rem,72cqi)] leading-none text-bone">
                {player.number ?? ""}
              </span>
            </div>
          )}
        </div>
      </div>
      <div className="mt-4 flex items-start gap-3 border-t-[3px] border-ink pt-3">
        {player.number != null ? (
          <span className="font-display text-4xl leading-[0.85] text-crimson tabular-nums">
            <span className="sr-only">
              <T k="jersey" />{" "}
            </span>
            {player.number}
          </span>
        ) : null}
        <div className="min-w-0">
          <h3 className="font-wordmark text-[min(1.25rem,11cqi)] leading-[1.05] uppercase group-hover:underline group-hover:underline-offset-4">
            {player.name}
          </h3>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-xs font-bold tracking-[0.14em] text-ink/75 uppercase sm:text-[0.8125rem]">
            {player.position ? <span>{player.position}</span> : null}
            {player.isImport ? (
              <span className="border border-ink px-1.5 py-0.5 text-ink">
                <T k="importTag" />
              </span>
            ) : null}
          </p>
        </div>
      </div>
    </Link>
  );
}

/* ---------- Products ---------- */

/** Product in an arch frame, for crimson bands. Always links in-site; while its AC Sports page is down it opens the store. */
export function ProductArchCard({ product, source }: { product: Product; source: string }) {
  const off = discountPercent(product.price, product.compareAt);
  const soon = product.live === false;
  return (
    <Link
      href={soon ? shopPath(`${source}-product`) : productPath(product.url, `${source}-product`)}
      className="cd-reveal group block"
    >
      <div className="relative border border-white/80 p-1.5 transition group-hover:shadow-[6px_6px_0_var(--color-ink)]">
        <div className="relative aspect-[3/4] w-full">
          {product.image ? (
            <DuoImage src={product.image} alt={product.name} sizes="(min-width: 1024px) 280px, 46vw" className="cd-panel absolute inset-0" />
          ) : (
            <div className="cd-panel absolute inset-0 grid place-items-center bg-blood">
              <ClawFill className="w-2/3 opacity-30" />
            </div>
          )}
        </div>
        {product.badge || off ? (
          <span className="cd-stamp absolute top-[38%] -left-2 z-10 -rotate-6 bg-ink text-white">
            {product.badge ?? `−${off}%`}
          </span>
        ) : null}
      </div>
      <h3 className="mt-4 line-clamp-2 text-base leading-snug font-semibold group-hover:underline group-hover:underline-offset-4">
        {product.name}
      </h3>
      {product.price != null ? (
        <p className="mt-1 flex flex-wrap items-baseline gap-x-3">
          <span className="sr-only">
            <T k="now" />:
          </span>
          {product.fromPrice ? (
            <span className="text-sm font-semibold">
              <Tx es="Desde" en="From" />
            </span>
          ) : null}
          <span className="font-display text-3xl leading-none tabular-nums">{formatPrice(product.price)}</span>
          {product.compareAt && product.compareAt > product.price ? (
            <s className="text-base text-white/90 tabular-nums">
              <span className="sr-only">
                <T k="was" />:{" "}
              </span>
              {formatPrice(product.compareAt)}
            </s>
          ) : null}
        </p>
      ) : null}
      <span className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-xs font-bold tracking-[0.14em] uppercase sm:text-[0.8125rem]">
        {soon ? <T k="shopSoon" /> : <T k="shopView" />}
        <ArrowIcon className="size-3.5 transition group-hover:translate-x-1" />
      </span>
    </Link>
  );
}

/* ---------- Standings ---------- */

/** Compact ruled standings table with the Leones row inked. */
/** Win percentage as BSN prints it: ".441", "1.000". */
export function winPct(w: number, l: number) {
  if (w + l === 0) return "—";
  const p = (w / (w + l)).toFixed(3);
  return p.startsWith("0") ? p.slice(1) : p;
}

export function RuledStandings({ table, caption }: { table: StandingsTable; caption?: boolean }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[20rem] border-collapse text-left tabular-nums">
        {caption ? (
          <caption className="mb-2 text-left font-wordmark text-3xl uppercase">{table.name}</caption>
        ) : null}
        <thead>
          <tr className="border-y-[3px] border-ink text-xs font-bold tracking-[0.16em] uppercase sm:text-[0.8125rem]">
            <th scope="col" className="w-10 py-2.5 pr-2">#</th>
            <th scope="col" className="py-2.5 pr-2"><T k="team" /></th>
            <th scope="col" className="w-12 py-2.5 text-right"><T k="wins" /></th>
            <th scope="col" className="w-12 py-2.5 text-right"><T k="losses" /></th>
            <th scope="col" className="w-16 py-2.5 pr-2 text-right">
              <abbr title="Porcentaje de victorias" className="no-underline">%</abbr>
            </th>
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, i) => {
            const us = row.team.slug === "leones";
            return (
              <tr
                key={row.team.slug}
                {...(us ? { "aria-current": "true" as const } : {})}
                className={clsx(
                  "border-b border-ink/25",
                  us && "cd-dark bg-ink text-bone shadow-[inset_6px_0_0_var(--color-crimson)]",
                )}
              >
                <td className={clsx("py-2.5 pr-2 font-display text-xl", us && "pl-3")}>{i + 1}</td>
                <th scope="row" className="py-2.5 pr-2 font-semibold">
                  <span className="flex min-w-0 items-center gap-2.5">
                    <TeamLogo team={row.team} size={28} className="ring-1 ring-ink/15" />
                    <span className="truncate">{row.team.name}</span>
                  </span>
                </th>
                <td className="py-2.5 text-right font-display text-xl">{row.w}</td>
                <td className="py-2.5 text-right font-display text-xl">{row.l}</td>
                <td className="py-2.5 pr-2 text-right font-display text-xl">{winPct(row.w, row.l)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
