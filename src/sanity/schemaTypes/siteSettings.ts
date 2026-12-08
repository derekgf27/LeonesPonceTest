import { defineArrayMember, defineField, defineType } from "sanity";

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Ajustes del sitio",
  type: "document",
  groups: [
    { name: "hero", title: "Portada", default: true },
    { name: "commerce", title: "Boletos y tienda" },
    { name: "contact", title: "Contacto" },
    { name: "media", title: "Media" },
  ],
  fields: [
    defineField({
      name: "announcement",
      title: "Barra de anuncio",
      description: "Mensaje corto arriba de todo el sitio. Déjalo vacío para ocultarlo.",
      type: "object",
      group: "hero",
      fields: [
        defineField({ name: "text", title: "Texto", type: "string" }),
        defineField({ name: "href", title: "Enlace", type: "url", validation: (r) => r.uri({ allowRelative: true }) }),
      ],
    }),
    defineField({ name: "heroKicker", title: "Texto pequeño del hero", type: "string", group: "hero" }),
    defineField({ name: "heroHeadline", title: "Titular del hero", type: "string", group: "hero" }),
    defineField({ name: "heroSubheadline", title: "Subtítulo del hero", type: "text", rows: 2, group: "hero" }),
    defineField({
      name: "heroImages",
      title: "Fotos del hero",
      description: "Se alternan en el fondo. Usa fotos horizontales de alta resolución.",
      type: "array",
      group: "hero",
      of: [defineArrayMember({ type: "image", options: { hotspot: true } })],
    }),
    defineField({
      name: "heroVideoUrl",
      title: "Video del hero (MP4)",
      description: "Opcional. Si existe, reemplaza las fotos.",
      type: "url",
      group: "hero",
    }),
    defineField({
      name: "nextGame",
      title: "Próximo juego (forzar)",
      description: "Por defecto se usa el próximo juego del calendario.",
      type: "reference",
      to: [{ type: "game" }],
      group: "hero",
    }),
    defineField({ name: "ticketsUrl", title: "Enlace de boletos (TicketPlusPR)", type: "url", group: "commerce" }),
    defineField({ name: "seasonTicketsUrl", title: "Enlace de abonos", type: "url", group: "commerce" }),
    defineField({
      name: "storeUrl",
      title: "Tienda AC Sports (jerseys)",
      description: "Catálogo embebido en /tienda.",
      type: "url",
      group: "commerce",
    }),
    defineField({
      name: "storeOpen",
      title: "Tienda abierta",
      description:
        "Apagado: /tienda muestra \"Muy pronto\" y se esconden los productos, jerseys y enlaces a la tienda en todo el sitio.",
      type: "boolean",
      initialValue: false,
      group: "commerce",
    }),
    defineField({
      name: "printifyStoreUrl",
      title: "Tienda Printify (merch)",
      description: "Printify no permite iframe; /tienda muestra un acceso en la misma pestaña.",
      type: "url",
      group: "commerce",
    }),
    defineField({ name: "contactEmail", title: "Email", type: "string", group: "contact" }),
    defineField({ name: "phone", title: "Teléfono", type: "string", group: "contact" }),
    defineField({ name: "address", title: "Dirección", type: "text", rows: 2, group: "contact" }),
    defineField({ name: "facebook", title: "Facebook", type: "url", group: "contact" }),
    defineField({ name: "instagram", title: "Instagram", type: "url", group: "contact" }),
    defineField({ name: "x", title: "X (Twitter)", type: "url", group: "contact" }),
    defineField({ name: "youtube", title: "YouTube", type: "url", group: "contact" }),
    defineField({
      name: "videos",
      title: "Videos destacados (legado)",
      description:
        "Preferible: crea documentos en Publicar → Media. Estos IDs se usan solo si no hay media publicada.",
      type: "array",
      group: "media",
      of: [
        defineArrayMember({
          type: "object",
          name: "video",
          fields: [
            defineField({ name: "youtubeId", title: "ID de YouTube", type: "string" }),
            defineField({ name: "title", title: "Título", type: "string" }),
          ],
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Ajustes del sitio" }) },
});
