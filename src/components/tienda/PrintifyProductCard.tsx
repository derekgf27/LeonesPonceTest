import Image from "next/image";
import Link from "next/link";
import { BagIcon } from "@/components/icons";
import { formatPrice } from "@/lib/store";
import type { PrintifyProduct } from "@/lib/printify";
import { Tx } from "@/components/ciudad/T";

export function PrintifyProductCard({ product }: { product: PrintifyProduct }) {
  return (
    <Link
      href={`/tienda/printify/${product.id}`}
      className="cd-reveal group flex h-full flex-col"
    >
      <div className="cd-mount">
      <div className="cd-panel relative aspect-[3/4] bg-white">
        {product.image ? (
          <Image
            src={product.image}
            alt={product.title}
            fill
            sizes="(min-width: 1024px) 22vw, (min-width: 640px) 40vw, 70vw"
            className="object-contain p-4 transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 bg-crimson" />
        )}
      </div>
      </div>
      <div className="mt-4 flex flex-1 flex-col gap-2 border-t-[3px] border-ink pt-3">
        <h3 className="leading-snug font-semibold group-hover:underline group-hover:underline-offset-4">{product.title}</h3>
        <div className="mt-auto flex items-center justify-between gap-2">
          <p className="font-display text-3xl leading-none">
            {product.fromPrice != null ? (
              <>
                <span className="font-sans text-sm font-semibold text-ink/75"><Tx es="Desde" en="From" /> </span>
                {formatPrice(product.fromPrice)}
              </>
            ) : (
              "—"
            )}
          </p>
          <span className="grid size-11 place-items-center bg-ink text-white transition group-hover:bg-crimson">
            <BagIcon className="size-4" />
            <span className="sr-only">Ver producto</span>
          </span>
        </div>
      </div>
    </Link>
  );
}
