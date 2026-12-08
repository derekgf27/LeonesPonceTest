import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { BagIcon } from "@/components/icons";
import { PrintifyProductDetail } from "@/components/tienda/PrintifyProductDetail";
import { getSettings } from "@/lib/data";
import { getPrintifyProduct, isPrintifyConfigured, isPrintifyMock } from "@/lib/printify";
import { PreviewNotice } from "@/components/tienda/StoreCatalog";
import { storeLink } from "@/lib/store";
import { Tx } from "@/components/ciudad/T";

export async function generateMetadata({
  params,
}: PageProps<"/tienda/printify/[productId]">): Promise<Metadata> {
  const { productId } = await params;
  const product = await getPrintifyProduct(productId);
  if (!product) {
    return { title: "Merch Printify" };
  }
  const description = product.description
    ? product.description.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 160)
    : `${product.title} — merch oficial de los Leones de Ponce.`;
  return {
    title: product.title,
    description,
    alternates: { canonical: `/tienda/printify/${product.id}` },
    openGraph: {
      title: `${product.title} | Leones de Ponce`,
      description,
      images: product.image ? [product.image] : undefined,
    },
  };
}

export default function PrintifyProductPage({ params }: PageProps<"/tienda/printify/[productId]">) {
  return (
    <Suspense fallback={<ProductFallback />}>
      <PrintifyProductContent params={params} />
    </Suspense>
  );
}

async function PrintifyProductContent({
  params,
}: {
  params: PageProps<"/tienda/printify/[productId]">["params"];
}) {
  const { productId } = await params;
  const settings = await getSettings();
  if (!settings.storeOpen) redirect("/tienda");

  if (!isPrintifyConfigured()) {
    return (
      <MissingCatalog
        href={storeLink(settings.printifyStoreUrl, "printify-pdp")}
        title={<Tx es="Catálogo no configurado" en="Catalog not configured" />}
        body={<Tx es="Falta la API de Printify en este entorno. Entra a la tienda Printify para ver el producto." en="The Printify API isn't set up here. Visit the Printify shop to see this product." />}
      />
    );
  }

  const product = await getPrintifyProduct(productId);
  if (!product) notFound();

  return (
    <>
      {isPrintifyMock() ? (
        <div className="container-x pt-8">
          <PreviewNotice />
        </div>
      ) : null}
      <PrintifyProductDetail product={product} storeUrl={settings.printifyStoreUrl} />
    </>
  );
}

function MissingCatalog({ href, title, body }: { href: string; title: ReactNode; body: ReactNode }) {
  return (
    <div className="container-x py-16 lg:py-24">
      <Link
        href="/tienda#tienda-catalogo"
        className="inline-flex min-h-11 items-center text-sm font-bold tracking-[0.14em] uppercase underline-offset-4 hover:underline"
      >
        ← <Tx es="Tienda" en="Shop" />
      </Link>
      <h1 className="mt-6 font-wordmark text-5xl uppercase sm:text-7xl">{title}</h1>
      <p className="mt-4 max-w-md border-t-[3px] border-ink pt-4 text-lg text-ink/85">{body}</p>
      <a
        href={href}
        className="mt-8 inline-flex min-h-12 items-center gap-2 bg-crimson px-7 py-4 font-bold tracking-[0.12em] text-white uppercase shadow-[5px_5px_0_var(--color-ink)] transition hover:-translate-y-0.5"
      >
        <BagIcon className="size-5" />
        <Tx es="Entrar a la tienda Printify" en="Go to the Printify shop" />
      </a>
    </div>
  );
}

function ProductFallback() {
  return (
    <div className="container-x py-10 lg:py-14">
      <div className="h-4 w-40 animate-pulse bg-ink/10" />
      <div className="mt-8 grid gap-10 lg:grid-cols-2">
        <div className="aspect-square animate-pulse bg-ink/10" />
        <div className="space-y-4">
          <div className="h-4 w-24 animate-pulse bg-ink/10" />
          <div className="h-12 w-3/4 animate-pulse bg-ink/10" />
          <div className="h-8 w-32 animate-pulse bg-ink/10" />
          <div className="h-32 animate-pulse bg-ink/10" />
        </div>
      </div>
    </div>
  );
}
