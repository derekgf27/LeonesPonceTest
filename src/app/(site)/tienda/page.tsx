import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowIcon } from "@/components/icons";
import { Tx } from "@/components/ciudad/T";
import { PreviewNotice, StoreCatalog } from "@/components/tienda/StoreCatalog";
import { StoreComingSoon } from "@/components/tienda/StoreComingSoon";
import { TiendaHero } from "@/components/tienda/TiendaHero";
import { getAcSportsProducts } from "@/lib/acsports";
import { getSettings } from "@/lib/data";
import { isPrintifyMock, listAllPrintifyProducts } from "@/lib/printify";
import { fromAcSports, fromPrintify, parseShopGroup, withoutCopies } from "@/lib/shop";
import { storeLink, storeProductPath } from "@/lib/store";
import type { SiteSettings } from "@/lib/types";

export const metadata: Metadata = {
  title: "Tienda",
  description: "Tienda oficial de los Leones de Ponce — jerseys, gorras y merch de la melena.",
  alternates: { canonical: "/tienda" },
};

type Params = Promise<{ utm_content?: string; producto?: string; cat?: string }>;

export default async function TiendaPage({ searchParams }: { searchParams: Params }) {
  const settings = await getSettings();

  // Closed store (Sanity: Configuración → Boletos y tienda → "Tienda abierta"): a "coming soon" page, no catalog.
  if (!settings.storeOpen) {
    return (
      <>
        <TiendaHero />
        <StoreComingSoon social={settings.social} />
      </>
    );
  }

  return (
    <>
      <TiendaHero />

      <section aria-label="Catálogo" id="tienda-catalogo" className="container-x scroll-mt-28 pb-16 lg:pb-20">
        <Suspense fallback={<CatalogFallback />}>
          <TiendaCatalog settings={settings} searchParams={searchParams} />
        </Suspense>
      </section>
    </>
  );
}

async function TiendaCatalog({ settings, searchParams }: { settings: SiteSettings; searchParams: Params }) {
  const params = await searchParams;
  const content = params.utm_content ?? "tienda";
  // ?producto=/product/… opens that AC Sports product (size, cart, payment) inside the site.
  const product = storeProductPath(params.producto);

  if (product) {
    return (
      <>
        <Link
          href={`/tienda?${new URLSearchParams({ utm_content: content }).toString()}#tienda-catalogo`}
          className="group mb-5 inline-flex min-h-11 items-center gap-2 border-2 border-ink px-4 text-sm font-bold tracking-[0.14em] uppercase transition hover:bg-ink hover:text-bone"
        >
          <ArrowIcon className="size-4 rotate-180 transition group-hover:-translate-x-1" />
          <Tx es="Todos los productos" en="All products" />
        </Link>
        <AcSportsFrame src={storeLink(new URL(product, settings.storeUrl).toString(), content)} />
      </>
    );
  }

  const [acsports, printify] = await Promise.all([getAcSportsProducts(), listAllPrintifyProducts()]);
  const items = [...(acsports ?? []).map((p) => fromAcSports(p, content)), ...withoutCopies(printify ?? []).map(fromPrintify)];

  return (
    <div className="flex flex-col gap-14">
      {printify?.length && isPrintifyMock() ? <PreviewNotice /> : null}
      {/* Without AC Sports' product feed, its whole store opens in the frame so jerseys can still be bought. */}
      {!acsports ? (
        <section aria-labelledby="tienda-acsports">
          <h2 id="tienda-acsports" className="mb-6 font-wordmark text-4xl uppercase sm:text-5xl">
            <Tx es="Jerseys y ropa oficial" en="Official jerseys and gear" />
          </h2>
          <AcSportsFrame src={storeLink(settings.storeUrl, content)} />
        </section>
      ) : null}
      {items.length ? <StoreCatalog items={items} group={parseShopGroup(params.cat)} utmContent={content} /> : null}
    </div>
  );
}

/** AC Sports inside the site: one product (size, cart, payment) or, if the product feed is down, the whole store. */
function AcSportsFrame({ src }: { src: string }) {
  return (
    <>
      <div className="border-[3px] border-ink bg-white shadow-[8px_8px_0_var(--color-crimson)]">
        <iframe
          src={src}
          title="Tienda AC Sports — Leones de Ponce"
          referrerPolicy="no-referrer-when-downgrade"
          className="block h-[min(85vh,62rem)] min-h-[40rem] w-full"
        />
      </div>
      <p className="mt-4 text-center text-sm text-ink/80">
        <Tx es="¿No carga la tienda?" en="Store not loading?" />{" "}
        <a href={src} className="font-semibold underline underline-offset-4">
          <Tx es="Ábrela en la misma pestaña" en="Open it in this tab" />
        </a>
        .
      </p>
    </>
  );
}

function CatalogFallback() {
  return (
    <>
      <div className="mx-auto h-11 max-w-2xl animate-pulse bg-ink/10" />
      <div className="mt-14 grid grid-cols-2 gap-5 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="aspect-[3/4] animate-pulse bg-ink/10" />
        ))}
      </div>
    </>
  );
}
