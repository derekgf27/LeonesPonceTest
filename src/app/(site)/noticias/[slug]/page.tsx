import clsx from "clsx";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowIcon, BagIcon } from "@/components/icons";
import { PlayerArchCard, StoryCard } from "@/components/ciudad/cards";
import { CiudadShop } from "@/components/ciudad/CiudadShop";
import { CiudadHeading, DuoImage } from "@/components/ciudad/parts";
import { CategoryLabel, LocalDate, Tx } from "@/components/ciudad/T";
import { RichText } from "@/components/ui/RichText";
import { getPlayers, getPost, getPosts, getProducts } from "@/lib/data";
import { cleanLegacyHtml, excerptRepeatsBody, firstParagraphText } from "@/lib/html";
import { imageSize, SHARE_IMAGE, shareImage } from "@/lib/share-image";
import { ShareBar } from "@/components/ciudad/ShareBar";
import { formatPrice, shopPath } from "@/lib/store";
import { articleJsonLd, JsonLd } from "@/lib/structured-data";

export async function generateStaticParams() {
  const posts = await getPosts({ limit: 1000 });
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/noticias/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt || undefined,
    alternates: { canonical: `/noticias/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt || undefined,
      publishedTime: post.date,
      images: post.image ? [shareImage(post.image, post.imageAlt ?? post.title)] : [SHARE_IMAGE],
    },
  };
}

export default function ArticlePage({ params }: PageProps<"/noticias/[slug]">) {
  return (
    <Suspense
      fallback={
        <div className="container-x py-16" aria-busy>
          <div className="h-4 w-40 animate-pulse bg-ink/10" />
          <div className="mt-6 h-24 w-3/4 animate-pulse bg-ink/10" />
          <div className="mt-10 aspect-[16/9] animate-pulse bg-ink/10" />
        </div>
      }
    >
      <ArticleContent params={params} />
    </Suspense>
  );
}

async function ArticleContent({ params }: { params: PageProps<"/noticias/[slug]">["params"] }) {
  const { slug } = await params;
  const [post, players, products, latest] = await Promise.all([
    getPost(slug),
    getPlayers(),
    getProducts(),
    getPosts({ limit: 4 }),
  ]);
  if (!post) notFound();

  const mentioned = players.filter((p) => post.playerSlugs.includes(p.slug));
  const jersey = mentioned.find((p) => p.jersey)?.jersey ?? products.find((p) => p.spotlight) ?? null;
  const more = latest.filter((p) => p.slug !== post.slug).slice(0, 3);
  const heroSize = post.image ? imageSize(post.image) : null;

  return (
    <>
      <JsonLd data={articleJsonLd(post)} />
      <article>
        <header className="container-x pt-8 lg:pt-12">
          <div className="flex min-h-12 flex-wrap items-center justify-between gap-4 border-b border-ink/30 pb-3">
            <Link
              href="/noticias"
              className="group inline-flex min-h-11 items-center gap-2 text-sm font-bold tracking-[0.14em] uppercase"
            >
              <ArrowIcon className="size-4 rotate-180 transition group-hover:-translate-x-1" />
              <Tx es="Todas las noticias" en="All news" />
            </Link>
            <p className="flex flex-wrap items-center gap-3 text-xs font-bold tracking-[0.16em] uppercase sm:text-[0.8125rem]">
              <Link
                href={`/noticias?categoria=${post.category}`}
                className="inline-flex min-h-9 items-center border border-crimson px-2 text-crimson hover:bg-crimson hover:text-white"
              >
                <CategoryLabel category={post.category} />
              </Link>
              <LocalDate iso={post.date} options={{ weekday: "long", day: "numeric", month: "long", year: "numeric" }} />
            </p>
          </div>

          <h1 className="mt-8 max-w-6xl font-wordmark text-[clamp(2.6rem,7vw,6rem)] leading-[0.92] tracking-[-0.02em] text-balance">
            {post.title}
          </h1>
          {/* The lede box, unless the excerpt is just the opening of the first paragraph. */}
          {post.excerpt && !excerptRepeatsBody(post.excerpt, firstParagraphText(post.body, post.html) || post.excerpt) ? (
            <p className="mt-6 max-w-3xl border-l-[6px] border-crimson pl-5 text-xl leading-snug text-ink/85 sm:text-2xl">
              {post.excerpt}
            </p>
          ) : null}

          <ShareBar path={`/noticias/${post.slug}`} title={post.title} />

          {post.image ? (
            <figure className="cd-reveal mt-10">
              {/* The frame takes the image's own shape (centred, at most 70% of the screen tall), so a square or
                  vertical graphic isn't shown on wide blurred sides. Unknown sizes keep the 16:9 frame. */}
              <div
                className={clsx("relative mx-auto border border-ink p-1.5", !heroSize && "aspect-[16/9]")}
                style={
                  heroSize
                    ? {
                        aspectRatio: `${heroSize.width} / ${heroSize.height}`,
                        width: `min(100%, calc(70svh * ${(heroSize.width / heroSize.height).toFixed(4)}))`,
                      }
                    : undefined
                }
              >
                <DuoImage
                  src={post.image}
                  alt={post.imageAlt ?? post.title}
                  sizes="(min-width: 1280px) 1216px, 100vw"
                  quality={90}
                  className="size-full"
                  whole
                />
              </div>
            </figure>
          ) : null}
          <div className="mt-8 cd-rule-double" />
        </header>

        {/* With the store box the text keeps a column beside it; without it (store closed) the text uses the page width. */}
        <div className={clsx("container-x grid gap-12 py-12 lg:py-16", jersey && "lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16")}>
          <div className={clsx("prose-leones", jersey ? "max-w-3xl" : "prose-wide max-w-5xl")}>
            {post.body?.length ? (
              <RichText value={post.body} />
            ) : post.html ? (
              <div dangerouslySetInnerHTML={{ __html: cleanLegacyHtml(post.html) }} />
            ) : (
              <p>{post.excerpt}</p>
            )}
          </div>

          {jersey ? (
            <aside aria-label="Tienda oficial" className="lg:sticky lg:top-28 lg:self-start">
              <Link href={shopPath("articulo")} className="cd-crimson cd-reveal group block bg-crimson p-5 text-white">
                <p className="border-b border-white/60 pb-2 font-heritage text-xs tracking-[0.24em] uppercase sm:text-[0.8125rem]">
                  {mentioned.length ? "Lleva su camiseta" : "Tienda oficial"}
                </p>
                {jersey.image ? (
                  <div className="mt-4 border border-white/80 p-1.5 transition group-hover:shadow-[6px_6px_0_var(--color-ink)]">
                    <div className="relative aspect-[3/4]">
                      <DuoImage src={jersey.image} alt={jersey.name} sizes="300px" className="cd-panel absolute inset-0" />
                    </div>
                  </div>
                ) : null}
                <p className="mt-4 font-semibold leading-snug">{jersey.name}</p>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <p className="flex items-baseline gap-2">
                    {jersey.fromPrice ? <span className="text-sm font-semibold"><Tx es="Desde" en="From" /></span> : null}
                    <span className="font-display text-3xl leading-none">{formatPrice(jersey.price)}</span>
                    {jersey.compareAt && jersey.price != null && jersey.compareAt > jersey.price ? (
                      <s className="text-base text-white/90">{formatPrice(jersey.compareAt)}</s>
                    ) : null}
                  </p>
                  <span className="grid size-11 shrink-0 place-items-center bg-ink transition group-hover:-translate-y-0.5">
                    <BagIcon className="size-4" />
                    <span className="sr-only"><Tx es="Comprar en la tienda" en="Buy in the shop" /></span>
                  </span>
                </div>
              </Link>
            </aside>
          ) : null}
        </div>
      </article>

      {mentioned.length > 0 && (
        <section aria-labelledby="mentioned-title" className="container-x pb-16">
          <CiudadHeading id="mentioned-title" kicker={<Tx es="Roster" en="Roster" />} title={<Tx es="En esta nota" en="In this story" />} />
          <ul className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
            {mentioned.map((p) => (
              <li key={p.slug}>
                <PlayerArchCard player={p} sizes="(min-width: 1024px) 220px, 46vw" />
              </li>
            ))}
          </ul>
        </section>
      )}

      <CiudadShop products={products} source="articulo-strip" id="article-shop-title" />

      {more.length > 0 && (
        <section aria-labelledby="more-title" className="container-x py-14 sm:py-20">
          <CiudadHeading
            id="more-title"
            kicker={<Tx es="Sala de prensa" en="Newsroom" />}
            title={<Tx es="Más noticias" en="More news" />}
            href="/noticias"
            linkLabel={<Tx es="Todas las noticias" en="All news" />}
          />
          <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {more.map((p) => (
              <li key={p.slug} className="border-t border-ink/30 pt-5">
                <StoryCard post={p} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
