import type { Metadata } from "next";
import type { PortableTextBlock } from "next-sanity";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { RichText } from "@/components/ui/RichText";
import { CATEGORY_LABEL } from "@/lib/format";
import { cleanLegacyHtml } from "@/lib/html";
import { getPreviewPost } from "@/lib/panel/queries";
import { getPanelUser } from "@/lib/publicar";

export const metadata: Metadata = {
  title: "Vista previa",
  robots: { index: false, follow: false },
};

/** Staff-only preview of a news story exactly as it will read, including unpublished drafts. */
export default function PreviewPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="min-h-svh bg-bone text-ink">
      <Suspense fallback={<div className="container-x py-20 text-center text-ink/70">Cargando…</div>}>
        <Preview params={params} />
      </Suspense>
    </main>
  );
}

async function Preview({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // Same rule as the Panel: signed in, and not still on a temporary password.
  const user = await getPanelUser();
  if (!user || user.mustChangePassword) redirect("/publicar");
  const post = await getPreviewPost(decodeURIComponent(id));
  const editHref = `/publicar?s=noticias&edit=${encodeURIComponent(id)}`;

  if (!post) {
    return (
      <div className="container-x py-20 text-center">
        <p>Esa noticia no existe.</p>
        <Link href="/publicar" className="mt-4 inline-block font-semibold underline">
          Volver al panel
        </Link>
      </div>
    );
  }

  const draft = post._id.startsWith("drafts.");
  const date = new Intl.DateTimeFormat("es-PR", { timeZone: "America/Puerto_Rico", dateStyle: "long" }).format(new Date(post.publishedAt));
  const body = Array.isArray(post.body) ? (post.body as PortableTextBlock[]) : [];

  return (
    <>
      <div role="status" className="cd-crimson sticky top-0 z-20 bg-crimson text-white">
        <div className="container-x flex min-h-12 flex-wrap items-center justify-between gap-x-6 gap-y-1 py-2">
          <p className="text-sm font-bold tracking-[0.12em] uppercase">
            Vista previa · {draft ? "borrador, no publicado" : "versión publicada"}
          </p>
          <Link href={editHref} className="inline-flex min-h-11 items-center text-sm font-bold tracking-[0.12em] uppercase underline underline-offset-4">
            ← Volver a editar
          </Link>
        </div>
      </div>

      <article>
        <header className="container-x pt-10 lg:pt-14">
          <p className="font-heritage text-xs tracking-[0.24em] text-crimson uppercase sm:text-[0.8125rem]">
            {CATEGORY_LABEL[post.category] ?? post.category} · <time dateTime={post.publishedAt}>{date}</time>
          </p>
          <h1 className="mt-4 max-w-5xl font-wordmark text-[clamp(2.5rem,7vw,5.5rem)] leading-[0.9] uppercase">{post.title}</h1>
          {post.excerpt ? (
            <p className="mt-6 max-w-3xl border-l-[6px] border-crimson pl-5 text-xl leading-snug text-ink/85 sm:text-2xl">{post.excerpt}</p>
          ) : null}
          {post.image ? (
            <figure className="mt-10 border border-ink p-1.5">
              {/* eslint-disable-next-line @next/next/no-img-element -- staff-only preview of an arbitrary CMS URL */}
              <img src={post.image} alt={post.imageAlt ?? post.title} className="aspect-[16/9] w-full object-cover" />
            </figure>
          ) : (
            <p className="mt-8 border-2 border-dashed border-ink/50 px-4 py-6 text-center text-sm text-ink/70">
              Sin foto principal: hace falta una para publicar.
            </p>
          )}
        </header>
        <div className="container-x py-12 lg:py-16">
          <div className="prose-leones max-w-3xl">
            {body.length ? (
              <RichText value={body} />
            ) : post.html ? (
              <div dangerouslySetInnerHTML={{ __html: cleanLegacyHtml(post.html) }} />
            ) : (
              <p className="text-ink/70">Esta noticia todavía no tiene texto.</p>
            )}
          </div>
        </div>
      </article>
    </>
  );
}
