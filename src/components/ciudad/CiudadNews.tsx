import Link from "next/link";
import { ArrowIcon } from "@/components/icons";
import { Dateline } from "@/components/ciudad/cards";
import { DuoImage } from "@/components/ciudad/parts";
import { LocalDate, T } from "@/components/ciudad/T";
import { pickFrontPage } from "@/lib/ciudad";
import type { PostSummary } from "@/lib/types";

export function CiudadNews({ posts }: { posts: PostSummary[] }) {
  const { featured, secondary } = pickFrontPage(posts, 4);
  if (!featured) return null;

  return (
    <section aria-labelledby="cd-news-title" className="container-x pt-4 pb-14 sm:pb-20 lg:pt-6 lg:pb-28">
      {/* Masthead */}
      <header className="mb-10 text-center lg:mb-12">
        <div className="border-t-[3px] border-ink" />
        <div className="grid items-center gap-3 pt-8 pb-4 md:grid-cols-[1fr_auto_1fr] lg:pt-10">
          <p className="font-heritage text-xs tracking-[0.28em] uppercase md:text-left sm:text-[0.8125rem]">
            <T k="newsKicker" />
          </p>
          <h2
            id="cd-news-title"
            className="font-wordmark text-[clamp(3.5rem,11vw,8.5rem)] leading-[0.8] tracking-[-0.03em] uppercase"
          >
            <T k="newsTitle" />
          </h2>
          <p className="text-xs font-bold tracking-[0.16em] uppercase md:text-right sm:text-[0.8125rem]">
            <T k="newsDated" /> · <LocalDate iso={posts[0]?.date ?? featured.date} />
          </p>
        </div>
      </header>

      <div className="grid gap-10 lg:grid-cols-12 lg:gap-0">
        {/* Lead story */}
        <article className="lg:col-span-7 lg:border-r lg:border-ink/30 lg:pr-10">
          <Link href={`/noticias/${featured.slug}`} className="cd-reveal group block">
            {featured.image ? (
              <div className="relative mb-6 aspect-[16/10] border border-ink p-1.5">
                <DuoImage
                  src={featured.image}
                  alt={featured.imageAlt ?? featured.title}
                  sizes="(min-width: 1280px) 720px, (min-width: 1024px) 58vw, 92vw"
                  className="size-full"
                  whole
                />
                <span className="cd-stamp absolute top-4 left-4 z-10 bg-bone text-ink">
                  <T k="cover" />
                </span>
              </div>
            ) : null}
            <Dateline post={featured} />
            <h3 className="mt-3 font-wordmark text-[clamp(2rem,4.6vw,3.75rem)] leading-[0.95] tracking-[-0.01em] text-balance group-hover:underline group-hover:decoration-crimson group-hover:decoration-4 group-hover:underline-offset-8">
              {featured.title}
            </h3>
            {featured.excerpt ? (
              <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink/80 first-letter:float-left first-letter:mr-2 first-letter:font-wordmark first-letter:text-[3.6rem] first-letter:leading-[0.8] first-letter:text-crimson">
                {featured.excerpt}
              </p>
            ) : null}
            <span className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-bold tracking-[0.14em] uppercase">
              <T k="readStory" />
              <ArrowIcon className="size-4 transition group-hover:translate-x-1" />
            </span>
          </Link>
        </article>

        {/* Ruled columns */}
        {secondary.length ? (
          <div className="grid border-t border-ink/30 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1 lg:border-t-0 lg:pl-10">
            {secondary.map((post, i) => (
              <article
                key={post.slug}
                className={
                  "border-b border-ink/30 py-6 first:pt-6 lg:first:pt-0 " +
                  (i % 2 === 0 ? "sm:border-r sm:pr-6 lg:border-r-0 lg:pr-0" : "sm:pl-6 lg:pl-0")
                }
              >
                <Link href={`/noticias/${post.slug}`} className="cd-reveal group flex gap-4">
                  <div className="min-w-0 flex-1">
                    <Dateline post={post} />
                    <h3 className="mt-2 font-wordmark text-2xl leading-[1.02] text-balance group-hover:underline group-hover:decoration-crimson group-hover:decoration-2 group-hover:underline-offset-4">
                      {post.title}
                    </h3>
                  </div>
                  {post.image ? (
                    <div className="relative size-24 shrink-0 border border-ink p-1 sm:size-28">
                      <DuoImage src={post.image} alt="" sizes="112px" quality={60} className="size-full" />
                    </div>
                  ) : null}
                </Link>
              </article>
            ))}
          </div>
        ) : null}
      </div>

      <div className="mt-10 flex justify-center">
        <Link
          href="/noticias"
          className="inline-flex min-h-12 items-center gap-2 border-2 border-ink px-7 text-sm font-bold tracking-[0.14em] uppercase transition hover:bg-ink hover:text-bone"
        >
          <T k="allNews" />
          <ArrowIcon className="size-4" />
        </Link>
      </div>
    </section>
  );
}
