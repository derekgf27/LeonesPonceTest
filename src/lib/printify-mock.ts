/**
 * Sample Printify catalogue for previewing the Merch tab without API keys.
 * Enabled only with PRINTIFY_MOCK=1 (see .env.example). Real keys always win.
 * Titles, prices and variants are invented placeholders; photos reuse the seed
 * merch images so they load from an allowed image host.
 */
import seed from "@/content/seed.json";
import type { PrintifyProduct } from "@/lib/printify";

/** Development only: a production build never shows sample products. */
export function isPrintifyMockEnabled() {
  return process.env.NODE_ENV === "development" && process.env.PRINTIFY_MOCK?.trim() === "1";
}

const SAMPLES: { title: string; kind: "tee" | "hoodie" | "cap" | "tank"; price: number; tags: string[]; description: string }[] = [
  { title: "Camiseta Melena Clásica", kind: "tee", price: 25, tags: ["camisetas"], description: "Algodón suave con la melena al frente. Corte unisex." },
  { title: "Hoodie Ciudad Señorial", kind: "hoodie", price: 48, tags: ["hoodies"], description: "Hoodie pesado con el skyline de Ponce en la espalda." },
  { title: "Gorra Rugido Bordada", kind: "cap", price: 28, tags: ["gorras"], description: "Gorra ajustable con el león bordado." },
  { title: "Camiseta 14 Banderas", kind: "tee", price: 27, tags: ["camisetas"], description: "Los catorce años de campeonato en la espalda." },
  { title: "Tank Pachín Vicéns", kind: "tank", price: 24, tags: ["tanks"], description: "Tank ligero para el calor del Auditorio." },
  { title: "Camiseta Desde 1946", kind: "tee", price: 25, tags: ["camisetas"], description: "Edición heritage con tipografía de la época." },
  { title: "Hoodie La Manada", kind: "hoodie", price: 50, tags: ["hoodies"], description: "Hoodie con capucha y bolsillo canguro." },
  { title: "Camiseta Leones Script", kind: "tee", price: 26, tags: ["camisetas"], description: "La firma de Ponce en letra script." },
  { title: "Gorra Snapback Crimson", kind: "cap", price: 30, tags: ["gorras"], description: "Snapback en crimson con visera plana." },
  { title: "Camiseta Niños Melenita", kind: "tee", price: 20, tags: ["niños"], description: "Para los fanáticos más pequeños." },
  { title: "Crewneck Ponce Rojo", kind: "hoodie", price: 42, tags: ["hoodies"], description: "Crewneck clásico en rojo Ponce." },
  { title: "Tank Melena Negra", kind: "tank", price: 24, tags: ["tanks"], description: "Tank negro con la melena en crimson." },
];

const SIZES: Record<(typeof SAMPLES)[number]["kind"], string[]> = {
  tee: ["S", "M", "L", "XL", "2XL"],
  tank: ["S", "M", "L", "XL"],
  hoodie: ["S", "M", "L", "XL", "2XL"],
  cap: ["Única"],
};

const photos = (seed.products as { image: string | null }[])
  .map((p) => p.image)
  .filter((src): src is string => Boolean(src));

export const MOCK_PRINTIFY_PRODUCTS: PrintifyProduct[] = SAMPLES.map((s, i) => {
  const sizes = SIZES[s.kind];
  const variants = sizes.map((size, j) => ({
    id: (i + 1) * 100 + j,
    title: size,
    // 2XL costs a bit more; one size sold out on a few items to show that state
    price: size === "2XL" ? s.price + 3 : s.price,
    available: !(i % 4 === 1 && j === sizes.length - 1),
  }));
  const main = photos[i % photos.length] ?? null;
  const alt = photos[(i + 3) % photos.length] ?? null;
  const images = [main, alt]
    .filter((src): src is string => Boolean(src))
    .map((src, k) => ({ src, isDefault: k === 0, position: k === 0 ? "front" : "back" }));
  return {
    id: `muestra-${i + 1}`,
    title: s.title,
    description: `<p>${s.description}</p><p>Producto de muestra para la vista previa de la tienda.</p>`,
    tags: s.tags,
    image: images[0]?.src ?? null,
    images,
    variants,
    fromPrice: Math.min(...variants.map((v) => v.price)),
  };
});
