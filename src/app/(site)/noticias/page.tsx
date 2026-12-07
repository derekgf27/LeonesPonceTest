import clsx from "clsx";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { StoryCard } from "@/components/ciudad/cards";
import { CiudadShop } from "@/components/ciudad/CiudadShop";
import { PageMasthead } from "@/components/ciudad/PageMasthead";
import { getPosts, getProducts } from "@/lib/data";
import { CATEGORY_LABEL } from "@/lib/format";
import type { PostCategory } from "@/lib/types";
import { CategoryLabel, Tx } from "@/components/ciudad/T";

export const metadata: Metadata = {
  title: "Noticias",
  description: "Fichajes, resultados, comunicados y todo lo que pasa con los Leones de Ponce en el BSN.",
  alternates: { canonical: "/noticias" },
};

const PER_PAGE = 12;

export default async function NoticiasPage({ searchParams }: PageProps<"/noticias">) {
  const products = await getProducts();
  return (
    <>
      <PageMasthead
        title={<Tx es="Noticias" en="News" />}
        intro={<Tx es="Fichajes, resultados, comunicados oficiales y la vida de la manada dentro y fuera de la cancha." en="Signings, results, official announcements and life with the pride on and off the court." />}
      />
      <Suspense fallback={<NewsSkeleton />}>
        <NewsList searchParams={searchParams} />
      </Suspense>
      <CiudadShop products={products} source="noticias" id="noticias-shop-title" />
    </>
  );
}

async function NewsList({ searchParams }: Pick<PageProps<"/noticias">, "searchParams">) {
  const sp = await searchParams;
  const raw = typeof sp.categoria === "string" ? sp.categoria : undefined;
  const category = raw && raw in CATEGORY_LABEL ? (raw as PostCategory) : undefined;
  const page = Math.max(1, Number(sp.pagina) || 1);

  const all = await getPosts({ limit: 1000, category });
  const pages = Math.max(1, Math.ceil(all.length / PER_PAGE));
  const posts = all.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const href = (c?: string, p?: number) => {
    const q = new URLSearchParams();
    if (c) q.set("categoria", c);
    if (p && p > 1) q.set("pagina", String(p));
    const s = q.toString();
    return s ? `/noticias?${s}` : "/noticias";
  };
  const lead = page === 1 ? (posts[0] ?? null) : null;
  const rest = lead ? posts.slice(1) : posts;

  return (
    <section aria-label="Listado de noticias" className="container-x py-12 lg:py-16">
      <h2 className="sr-only">
        <Tx es="Últimas noticias" en="Latest news" />
      </h2>
      <nav aria-label="Categorías" className="mb-12 flex flex-wrap gap-2 border-b border-ink/30 pb-6">
        {[undefined, ...Object.keys(CATEGORY_LABEL)].map((c) => (
          <Link
            key={c ?? "todas"}
            href={href(c)}
            aria-current={c === category ? "page" : undefined}
            className={clsx(
              "inline-flex min-h-11 items-center border-2 px-4 text-sm font-bold tracking-[0.14em] uppercase transition",
              c === category ? "border-ink bg-ink text-bone" : "border-ink/70 hover:border-ink hover:bg-ink hover:text-bone",
            )}
          >
            {c ? <CategoryLabel category={c as PostCategory} /> : <Tx es="Todas" en="All" />}
          </Link>
        ))}
      </nav>

      {posts.length === 0 ? (
        <div className="border-y-[3px] border-ink py-16 text-center">
          <p className="font-wordmark text-4xl uppercase"><Tx es="Sin noticias por ahora" en="No news yet" /></p>
          <p className="mt-3 text-lg text-ink/80"><Tx es="No hay noticias en esta categoría todavía." en="No news in this category yet." /></p>
        </div>
      ) : (
        <>
          {lead ? (
            <div className="mb-12 border-b-[3px] border-ink pb-12">
              <StoryCard post={lead} lead />
            </div>
          ) : null}
          <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((post) => (
              <li key={post.slug} className="border-t border-ink/30 pt-5">
                <StoryCard post={post} />
              </li>
            ))}
          </ul>
        </>
      )}

      {pages > 1 && (
        <nav aria-label="Paginación" className="mt-14 flex flex-wrap items-center justify-center gap-2 border-t-[3px] border-ink pt-8">
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={href(category, p)}
              aria-current={p === page ? "page" : undefined}
              className={clsx(
                "grid size-11 place-items-center border-2 font-display text-xl tabular-nums transition",
                p === page ? "border-ink bg-ink text-bone" : "border-ink/60 hover:border-ink hover:bg-ink hover:text-bone",
              )}
            >
              {p}
            </Link>
          ))}
        </nav>
      )}
    </section>
  );
}

function NewsSkeleton() {
  return (
    <section className="container-x py-12 lg:py-16" aria-busy>
      <div className="mb-12 h-11 w-96 max-w-full animate-pulse bg-ink/10" />
      <div className="mb-12 aspect-[16/10] w-full animate-pulse bg-ink/10" />
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="aspect-[3/2] animate-pulse bg-ink/10" />
        ))}
      </div>
    </section>
  );
}
