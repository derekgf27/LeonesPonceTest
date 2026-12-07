import Link from "next/link";
import { ArrowIcon } from "@/components/icons";
import { Tx } from "@/components/ciudad/T";
import { PrintifyProductView } from "@/components/tienda/PrintifyProductView";
import { printifyCheckoutUrl, type PrintifyProduct } from "@/lib/printify";
import { splitDescription } from "@/lib/printify-description";

/** Product page laid out like the club's Printify store: photos left; options, buy button, description and accordions right. */
export function PrintifyProductDetail({ product, storeUrl }: { product: PrintifyProduct; storeUrl: string }) {
  return (
    <div className="container-x py-10 lg:py-14">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/tienda?utm_content=printify-pdp-back#tienda-catalogo"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-bold tracking-[0.14em] uppercase underline-offset-4 hover:underline"
        >
          <ArrowIcon className="size-4 rotate-180" />
          <Tx es="Tienda" en="Shop" />
        </Link>
        <PrintifyProductView
          key={product.id}
          product={{ title: product.title, images: product.images, variants: product.variants, options: product.options ?? [] }}
          description={splitDescription(product.description)}
          checkoutHref={printifyCheckoutUrl(product, storeUrl, "printify-pdp")}
          termsHref={new URL("/terms-and-conditions", storeUrl).toString()}
        />
      </div>
    </div>
  );
}
