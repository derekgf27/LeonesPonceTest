import { defineField, defineType } from "sanity";

export const featuredProduct = defineType({
  name: "featuredProduct",
  title: "Producto destacado",
  type: "document",
  description: "Productos de acsports.shop que se muestran en el sitio. La compra se completa en la tienda.",
  fields: [
    defineField({ name: "name", title: "Nombre", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "url",
      title: "Enlace en acsports.shop",
      type: "url",
      validation: (r) => r.required().uri({ scheme: ["https"] }),
    }),
    defineField({ name: "image", title: "Imagen", type: "image" }),
    defineField({ name: "legacyImageUrl", title: "Imagen importada", type: "url", readOnly: true, hidden: ({ value }) => !value }),
    defineField({ name: "price", title: "Precio", type: "number" }),
    defineField({ name: "compareAt", title: "Precio antes (si está en oferta)", type: "number" }),
    defineField({ name: "badge", title: "Etiqueta", type: "string", description: "Ej. Nuevo, Edición limitada" }),
    defineField({
      name: "spotlight",
      title: "Producto estrella",
      description: "Se muestra en grande en la portada (solo uno).",
      type: "boolean",
      initialValue: false,
    }),
    defineField({ name: "order", title: "Orden", type: "number", initialValue: 10 }),
  ],
  preview: {
    select: { title: "name", price: "price", media: "image", spotlight: "spotlight" },
    prepare: ({ title, price, media, spotlight }) => ({
      title: `${spotlight ? "★ " : ""}${title}`,
      subtitle: price != null ? `$${price}` : undefined,
      media,
    }),
  },
});
