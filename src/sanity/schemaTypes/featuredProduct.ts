import { defineField, defineType } from "sanity";

export const featuredProduct = defineType({
  name: "featuredProduct",
  title: "Producto destacado",
  type: "document",
  description: "Productos de acsports.shop que se muestran en el sitio. El precio y las ofertas salen siempre de AC Sports.",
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
    // Not used anymore: the site reads prices from AC Sports. Kept hidden because older products still have them.
    defineField({ name: "price", title: "Precio", type: "number", readOnly: true, hidden: true }),
    defineField({ name: "compareAt", title: "Precio antes", type: "number", readOnly: true, hidden: true }),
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
    select: { title: "name", media: "image", spotlight: "spotlight" },
    prepare: ({ title, media, spotlight }) => ({
      title: `${spotlight ? "★ " : ""}${title}`,
      media,
    }),
  },
});
