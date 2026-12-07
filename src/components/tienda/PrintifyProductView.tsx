"use client";

import clsx from "clsx";
import { ChevronDown, RotateCcw } from "lucide-react";
import Image from "next/image";
import { useState, type ReactNode } from "react";
import { BagIcon } from "@/components/icons";
import { Tx } from "@/components/ciudad/T";
import type { PrintifyOption, PrintifyProduct, PrintifyVariant } from "@/lib/printify";
import type { ProductDescription } from "@/lib/printify-description";
import { formatPrice } from "@/lib/store";

const PAYMENTS = ["Visa", "Mastercard", "Amex", "Diners", "Apple Pay", "Google Pay"];

// .prose-leones is unlayered, so its overrides need !important.
const PROSE = "prose-leones prose-nodrop text-base! leading-relaxed! [&_h2]:mt-6! [&_h2]:text-xl! [&_h3]:mt-6! [&_h3]:text-xl! [&_p]:my-3!";

/** Printify names options after its suppliers ("Independent Trade Company Colors"); show a plain label instead. */
function OptionLabel({ option }: { option: PrintifyOption }) {
  if (/phone/i.test(option.name) && option.type === "size") return <Tx es="Modelo" en="Model" />;
  if (option.type === "size") return <Tx es="Tamaño" en="Size" />;
  if (option.type === "color") return <Tx es="Color" en="Color" />;
  if (option.type === "surface") return <Tx es="Acabado" en="Finish" />;
  if (option.type === "hands") return <Tx es="Manecillas" en="Hands" />;
  if (option.type === "paper") return <Tx es="Tipo" en="Type" />;
  if (option.type === "quantity") return <Tx es="Cantidad" en="Quantity" />;
  return option.name;
}

function Accordion({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <details className="group border-b border-ink/25">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-lg font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown aria-hidden className="size-5 shrink-0 transition-transform group-open:rotate-180" />
      </summary>
      <div className="pb-5">{children}</div>
    </details>
  );
}

export function PrintifyProductView({
  product,
  description,
  checkoutHref,
  termsHref,
}: {
  product: Pick<PrintifyProduct, "title" | "images" | "variants"> & { options: PrintifyOption[] };
  description: ProductDescription;
  checkoutHref: string;
  termsHref: string;
}) {
  const { variants, images } = product;
  // Products without option data (samples) get one option listing the variants.
  const options: PrintifyOption[] = product.options.length
    ? product.options
    : [{ name: "", type: "size", values: variants.map((v) => ({ id: v.id, title: v.title })) }];
  const valuesOf = (v: PrintifyVariant) => (product.options.length ? (v.options ?? []) : [v.id]);

  const [variantId, setVariantId] = useState(
    () => (variants.find((v) => v.isDefault && v.available) ?? variants.find((v) => v.available) ?? variants[0]).id,
  );
  const [photo, setPhoto] = useState(0);
  const variant = variants.find((v) => v.id === variantId) ?? variants[0];
  const selected = valuesOf(variant);

  const own = images.filter((img) => img.variantIds?.includes(variant.id));
  const gallery = own.length ? own : images;
  const main = gallery[photo] ?? gallery[0];

  /** The variant you get by choosing `valueId`, changing as little else as possible. */
  function variantFor(option: PrintifyOption, valueId: number): PrintifyVariant | undefined {
    const keep = selected.filter((id) => !option.values.some((v) => v.id === id));
    const score = (v: PrintifyVariant) => keep.filter((id) => valuesOf(v).includes(id)).length * 2 + (v.available ? 1 : 0);
    return variants.filter((v) => valuesOf(v).includes(valueId)).sort((a, b) => score(b) - score(a))[0];
  }

  function choose(option: PrintifyOption, valueId: number) {
    const next = variantFor(option, valueId);
    if (!next || next.id === variant.id) return;
    setVariantId(next.id);
    setPhoto(0);
  }

  return (
    <div className="mt-6 grid gap-8 md:grid-cols-2 md:items-start lg:gap-14">
      <div>
        <div className="cd-mount">
          <div className="cd-panel relative aspect-square bg-white">
            {main ? (
              <Image
                key={main.src}
                src={main.src}
                alt={product.title}
                fill
                preload
                sizes="(min-width: 1200px) 530px, (min-width: 768px) 46vw, 92vw"
                quality={90}
                className="object-contain p-4"
              />
            ) : (
              <div className="absolute inset-0 bg-crimson" />
            )}
          </div>
        </div>
        {gallery.length > 1 ? (
          <ul className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
            {gallery.slice(0, 10).map((img, i) => (
              <li key={img.src}>
                <button
                  type="button"
                  onClick={() => setPhoto(i)}
                  aria-label={`${product.title} (${i + 1})`}
                  aria-pressed={img === main}
                  className={clsx(
                    "relative block aspect-square w-full overflow-hidden bg-white transition",
                    img === main ? "border-2 border-ink" : "border border-ink/30 hover:border-ink",
                  )}
                >
                  <Image src={img.src} alt="" fill sizes="110px" className="object-contain p-1.5" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div>
        <h1 className="font-wordmark text-[clamp(1.5rem,2.6vw,2rem)] leading-[1.1] text-balance uppercase">{product.title}</h1>
        <p aria-live="polite" className="mt-3 font-display text-4xl leading-none tabular-nums">
          {formatPrice(variant.price)}
        </p>

        {options.map((option) => {
          const current = option.values.find((v) => selected.includes(v.id));
          return (
            <fieldset key={option.name} className="mt-6 min-w-0">
              <legend className="text-base font-bold">
                <OptionLabel option={option} />: <span className="font-semibold">{current?.title}</span>
              </legend>
              {option.values.length > 1 ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  {option.values.map((v) => {
                    const on = v.id === current?.id;
                    const soldOut = !variantFor(option, v.id)?.available;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        aria-pressed={on}
                        onClick={() => choose(option, v.id)}
                        className={clsx(
                          "min-h-11 px-4 py-2 text-base ring-inset transition",
                          on ? "font-semibold ring-2 ring-ink" : "ring-1 ring-ink/30 hover:ring-ink",
                          soldOut && "text-ink/70 line-through",
                        )}
                      >
                        {v.title}
                        {soldOut ? (
                          <span className="sr-only">
                            {" "}
                            (<Tx es="agotado" en="sold out" />)
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </fieldset>
          );
        })}

        <a
          href={checkoutHref}
          className="mt-7 flex min-h-14 w-full items-center justify-center gap-2 bg-ink px-6 font-bold tracking-[0.12em] text-white uppercase shadow-[5px_5px_0_var(--color-crimson)] transition hover:-translate-y-0.5"
        >
          <BagIcon className="size-5" />
          <Tx es="Comprar en Printify" en="Buy on Printify" />
        </a>
        <p className="mt-4 text-sm text-ink/80">
          {variant.available ? null : (
            <strong className="text-crimson">
              <Tx es="Esta opción está agotada. " en="This option is sold out. " />
            </strong>
          )}
          <Tx
            es="Te llevamos a este producto en Printify: allí confirmas tu opción y la cantidad, y pagas."
            en="We take you to this product on Printify, where you confirm your option and quantity, and pay."
          />
        </p>
        <p className="mt-3 flex items-center gap-2 text-base">
          <RotateCcw aria-hidden className="size-4 shrink-0" />
          <Tx es="Política de devolución de 30 días (defectos)" en="30-day return policy (defects)" />
        </p>
        <ul aria-label="Visa, Mastercard, Amex, Diners, Apple Pay, Google Pay" className="mt-3 flex flex-wrap gap-2">
          {PAYMENTS.map((p) => (
            <li key={p} className="border border-ink/25 bg-white px-2 py-1 text-xs font-bold">
              {p}
            </li>
          ))}
        </ul>

        {description.about ? (
          <section className="mt-9">
            <h2 className="text-xl font-semibold">
              <Tx es="Sobre el producto" en="About the product" />
            </h2>
            <div className={clsx(PROSE, "mt-2")} dangerouslySetInnerHTML={{ __html: description.about }} />
          </section>
        ) : null}

        <div className="mt-6 border-t border-ink/25">
          {description.features ? (
            <Accordion title={<Tx es="Detalles del producto" en="Product details" />}>
              <div className={PROSE} dangerouslySetInnerHTML={{ __html: description.features }} />
            </Accordion>
          ) : null}
          {description.care ? (
            <Accordion title={<Tx es="Cuidado" en="Care instructions" />}>
              <div className={PROSE} dangerouslySetInnerHTML={{ __html: description.care }} />
            </Accordion>
          ) : null}
          <Accordion title={<Tx es="Envío y entrega" en="Shipping & delivery" />}>
            <p>
              <Tx
                es="Las opciones de envío exactas aparecen al pagar, después de escribir tu dirección completa."
                en="Accurate shipping options are available at checkout after entering your full address."
              />
            </p>
          </Accordion>
          <Accordion title={<Tx es="Política de devolución de 30 días" en="30-day return policy" />}>
            <p>
              <Tx
                es="Si tu pedido llega con algún defecto, te ofrecemos una solución si escribes dentro de los 30 días de recibirlo. Las devoluciones siguen los términos y condiciones de la tienda."
                en="If your order has a defect, we will provide a solution if you get in touch within 30 days of receiving it. Returns follow the store's terms and conditions."
              />{" "}
              <a href={termsHref} className="font-semibold text-crimson underline underline-offset-4">
                <Tx es="Ver términos y condiciones" en="See terms and conditions" />
              </a>
            </p>
          </Accordion>
        </div>
      </div>
    </div>
  );
}
