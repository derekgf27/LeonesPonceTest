import clsx from "clsx";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { BagIcon } from "@/components/icons";
import { Tx } from "@/components/ciudad/T";
import { arrangeCatalog, SHOP_GROUPS, type JerseyKit, type JerseyVersion, type ShopGroup, type ShopItem } from "@/lib/shop";
import { formatPrice } from "@/lib/store";

const GROUP_LABEL: Record<ShopGroup | "all", { es: string; en: string }> = {
  all: { es: "Todo", en: "All" },
  jerseys: { es: "Jerseys", en: "Jerseys" },
  apparel: { es: "Ropa", en: "Apparel" },
  caps: { es: "Gorras", en: "Caps" },
  accessories: { es: "Accesorios y más", en: "Accessories & more" },
};

const KIT_LABEL = {
  home: { es: "Local", en: "Home" },
  away: { es: "Visitante", en: "Away" },
  alternate: { es: "Alterna", en: "Alternate" },
} as const;

const H2 = "font-wordmark text-4xl uppercase sm:text-5xl";

function groupHref(group: ShopGroup | null, utmContent: string) {
  const q = new URLSearchParams({ utm_content: utmContent });
  if (group) q.set("cat", group);
  return `/tienda?${q.toString()}#tienda-catalogo`;
}

/**
 * The whole store in one place, by type: this season's jerseys as home / away / alternate up top,
 * then everything else, then past editions. Each item opens its product (AC Sports inside the site, or the Printify page).
 */
export function StoreCatalog({ items, group, utmContent }: { items: ShopItem[]; group: ShopGroup | null; utmContent: string }) {
  const groups = SHOP_GROUPS.filter((g) => items.some((i) => i.group === g));
  const { season, kits, current, past } = arrangeCatalog(items, group);
  const someSoon = items.some((i) => !i.href);

  return (
    <div className="flex flex-col gap-14 lg:gap-20">
      <nav aria-label="Categorías" className="flex flex-wrap justify-center gap-2">
        {[null, ...groups].map((g) => {
          const on = g === group;
          const label = GROUP_LABEL[g ?? "all"];
          const count = g ? items.filter((i) => i.group === g).length : items.length;
          return (
            <Link
              key={g ?? "all"}
              href={groupHref(g, utmContent)}
              aria-current={on ? "page" : undefined}
              className={clsx(
                "inline-flex min-h-11 items-center gap-2 border-2 border-ink px-4 text-sm font-bold tracking-[0.12em] uppercase transition",
                on ? "bg-ink text-bone" : "hover:bg-ink/10",
              )}
            >
              <Tx es={label.es} en={label.en} />
              <span className={clsx("font-normal tabular-nums", on ? "text-bone/80" : "text-ink/70")}>{count}</span>
            </Link>
          );
        })}
      </nav>

      {kits.length ? (
        <section aria-labelledby="tienda-jerseys">
          <h2 id="tienda-jerseys" className={clsx(H2, "border-b-[3px] border-ink pb-3")}>
            Jerseys {season}
          </h2>
          <div className="mt-8 flex flex-col gap-14">
            {kits.map((kit) => (
              <KitSection key={kit.kit} kit={kit} />
            ))}
          </div>
        </section>
      ) : null}

      {current.length ? (
        <section aria-labelledby="tienda-mas">
          {kits.length ? (
            <h2 id="tienda-mas" className={clsx(H2, "mb-8 border-b-[3px] border-ink pb-3")}>
              <Tx es="Más de la tienda" en="More from the store" />
            </h2>
          ) : (
            <h2 id="tienda-mas" className="sr-only">
              <Tx es={GROUP_LABEL[group ?? "all"].es} en={GROUP_LABEL[group ?? "all"].en} />
            </h2>
          )}
          <ItemGrid items={current} />
        </section>
      ) : null}

      {past.length ? (
        <section aria-labelledby="tienda-anteriores">
          <h2 id="tienda-anteriores" className={clsx(H2, "mb-2 border-b-[3px] border-ink pb-3")}>
            <Tx es="Ediciones anteriores" en="Past editions" />
          </h2>
          <p className="mb-8 text-ink/80">
            <Tx es="Campeonatos y temporadas pasadas, mientras haya." en="Past seasons and championships, while they last." />
          </p>
          <ItemGrid items={past} />
        </section>
      ) : null}

      <p className="text-center text-sm text-ink/80">
        {someSoon ? (
          <>
            <Tx
              es="Los artículos marcados «Próximamente» estarán a la venta muy pronto."
              en="Items marked “Coming soon” will be on sale very soon."
            />{" "}
          </>
        ) : null}
        <Tx
          es="Los jerseys y la ropa oficial se pagan con AC Sports sin salir de esta página; el merch, con Printify."
          en="Official jerseys and gear are paid through AC Sports without leaving this page; merch, through Printify."
        />
      </p>
    </div>
  );
}

function versionLabel(v: JerseyVersion) {
  const kind = v.embroidered ? { es: "Bordada", en: "Embroidered" } : v.sublimated ? { es: "Sublimada", en: "Sublimated" } : { es: "Jersey", en: "Jersey" };
  return v.crop ? { es: `Crop ${kind.es.toLowerCase()}`, en: `${kind.en} crop` } : kind;
}

/** One kit (home / away / alternate): its name, then every version as its own card. */
function KitSection({ kit }: { kit: JerseyKit }) {
  const label = KIT_LABEL[kit.kit];
  return (
    <section aria-labelledby={`kit-${kit.kit}`}>
      <h3 id={`kit-${kit.kit}`} className="mb-6 border-b border-ink/25 pb-2 font-wordmark text-3xl leading-none uppercase">
        <Tx es={label.es} en={label.en} />
      </h3>
      <ul className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
        {kit.versions.map((v) => {
          const vl = versionLabel(v);
          return (
            <li key={v.key}>
              <ItemCard
                item={v}
                heading="h4"
                title={
                  <>
                    <Tx es={vl.es} en={vl.en} />
                    <span className="sr-only">
                      {" "}
                      · <Tx es={`Jersey ${label.es.toLowerCase()}`} en={`${label.en} jersey`} />
                    </span>
                  </>
                }
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function ItemGrid({ items }: { items: ShopItem[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
      {items.map((item) => (
        <li key={item.key}>
          <ItemCard item={item} />
        </li>
      ))}
    </ul>
  );
}

/**
 * A product card; items that can't be opened yet ("Próximamente") are shown without a link.
 * Jersey versions pass a short `title` ("Sublimada") and an h4, since they sit under their kit's heading.
 */
function ItemCard({ item, title, heading: Heading = "h3" }: { item: ShopItem; title?: ReactNode; heading?: "h3" | "h4" }) {
  const soon = !item.href;
  const body = (
    <>
      <div className="cd-mount">
        <div className="cd-panel relative aspect-[3/4] bg-white">
          {item.image ? (
            <Image
              src={item.image}
              alt=""
              fill
              quality={75}
              sizes="(min-width: 1024px) 22vw, 45vw"
              className={clsx("object-contain p-4 transition duration-500 group-hover:scale-105", !item.inStock && "opacity-50")}
            />
          ) : (
            <div className="absolute inset-0 bg-crimson" />
          )}
          {soon ? (
            <span className="cd-stamp absolute top-3 left-3 -rotate-3 bg-ink text-white">
              <Tx es="Próximamente" en="Coming soon" />
            </span>
          ) : !item.inStock ? (
            <span className="cd-stamp absolute top-3 left-3 -rotate-3 bg-white text-ink">
              <Tx es="Agotado" en="Sold out" />
            </span>
          ) : item.regularPrice != null ? (
            <span className="cd-stamp absolute top-3 left-3 -rotate-3 bg-crimson text-white">
              <Tx es="Oferta" en="Sale" />
            </span>
          ) : null}
        </div>
      </div>
      <div className="mt-4 flex flex-1 flex-col gap-2 border-t-[3px] border-ink pt-3">
        <Heading className="leading-snug font-semibold group-hover:underline group-hover:underline-offset-4">{title ?? item.name}</Heading>
        <div className="mt-auto flex items-center justify-between gap-2">
          <p className="font-display text-3xl leading-none">
            {item.price != null ? (
              <>
                {item.fromPrice ? (
                  <span className="font-sans text-sm font-semibold text-ink/75">
                    <Tx es="Desde" en="From" />{" "}
                  </span>
                ) : null}
                {formatPrice(item.price)}
                {item.regularPrice != null ? (
                  <span className="ml-2 font-sans text-sm font-semibold text-ink/75 line-through">
                    <span className="sr-only">
                      <Tx es="Antes " en="Was " />
                    </span>
                    {formatPrice(item.regularPrice)}
                  </span>
                ) : null}
              </>
            ) : (
              "—"
            )}
          </p>
          {soon ? null : (
            <span aria-hidden className="grid size-11 shrink-0 place-items-center bg-ink text-white transition group-hover:bg-crimson">
              <BagIcon className="size-4" />
            </span>
          )}
        </div>
      </div>
    </>
  );
  return item.href ? (
    <Link href={item.href} className="cd-reveal group flex h-full flex-col">
      {body}
    </Link>
  ) : (
    <div className="cd-reveal flex h-full flex-col">{body}</div>
  );
}

/** Shown only with PRINTIFY_MOCK=1: these are sample products, not the live catalogue. */
export function PreviewNotice() {
  return (
    <p className="mb-8 flex flex-wrap items-center justify-center gap-3 text-center text-sm text-ink/80">
      <span className="cd-stamp -rotate-2 text-crimson">
        <Tx es="Vista previa" en="Preview" />
      </span>
      <Tx
        es="Productos de muestra. El catálogo real de Printify aparece aquí al conectar la API."
        en="Sample products. The real Printify catalog appears here once the API is connected."
      />
    </p>
  );
}
