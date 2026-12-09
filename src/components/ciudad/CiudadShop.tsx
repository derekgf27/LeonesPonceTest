import Link from "next/link";
import type { ReactNode } from "react";
import { BagIcon } from "@/components/icons";
import { ProductArchCard } from "@/components/ciudad/cards";
import { CiudadHeading, type HeadingSize } from "@/components/ciudad/parts";
import { T } from "@/components/ciudad/T";
import { shopPath } from "@/lib/store";
import type { Product } from "@/lib/types";

/** Full-bleed crimson shop band. Every link stays in-site (/tienda). */
export function CiudadShop({
  products,
  source = "ciudad",
  title,
  id = "cd-shop-title",
  headingSize = "md",
  headingRule = true,
}: {
  products: Product[];
  source?: string;
  title?: ReactNode;
  id?: string;
  headingSize?: HeadingSize;
  headingRule?: boolean;
}) {
  // Nothing to sell (or the store is closed): no section.
  if (!products.length) return null;
  const ordered = [...products.filter((p) => p.spotlight), ...products.filter((p) => !p.spotlight)].slice(0, 4);

  return (
    <section aria-labelledby={id} className="cd-crimson relative bg-crimson py-14 sm:py-20 text-white lg:py-28">
      <div className="container-x">
        <CiudadHeading
          size={headingSize}
          rule={headingRule}
          id={id}
          kicker={<T k="shopKicker" />}
          title={title ?? <T k="shopTitle" />}
          tone="crimson"
          aside={
            <div className="flex flex-col items-start gap-4 sm:items-end">
              <p className="max-w-xs text-lg sm:text-right">
                <T k="shopLede" />
              </p>
              <Link
                href={shopPath(`${source}-shop`)}
                className="inline-flex min-h-12 items-center gap-2 bg-ink px-6 text-sm font-bold tracking-[0.14em] text-white uppercase shadow-[5px_5px_0_var(--color-bone)] transition hover:-translate-y-0.5"
              >
                <BagIcon className="size-4" />
                <T k="shopAll" />
              </Link>
            </div>
          }
        />

        {ordered.length ? (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {ordered.map((product, i) => (
              <li key={`${product.name}-${i}`}>
                <ProductArchCard product={product} source={source} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="font-wordmark text-3xl sm:text-4xl">
            <T k="shopEmpty" />
          </p>
        )}
      </div>
    </section>
  );
}
