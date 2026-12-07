import { defineArrayMember, defineField, defineType } from "sanity";

export const POST_CATEGORIES = [
  { title: "Fichajes", value: "fichajes" },
  { title: "Juegos", value: "juegos" },
  { title: "Comunicados", value: "comunicados" },
  { title: "Comunidad", value: "comunidad" },
];

export const post = defineType({
  name: "post",
  title: "Noticia",
  type: "document",
  fieldsets: [
    { name: "basics", title: "Lo esencial", options: { columns: 2 } },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Título",
      type: "string",
      validation: (r) => r.required(),
      fieldset: "basics",
    }),
    defineField({
      name: "slug",
      title: "URL",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      validation: (r) => r.required(),
      fieldset: "basics",
    }),
    defineField({
      name: "publishedAt",
      title: "Fecha de publicación",
      type: "datetime",
      initialValue: () => new Date().toISOString(),
      validation: (r) => r.required(),
      fieldset: "basics",
    }),
    defineField({
      name: "category",
      title: "Categoría",
      type: "string",
      options: { list: POST_CATEGORIES, layout: "radio" },
      initialValue: "comunicados",
      fieldset: "basics",
    }),
    defineField({
      name: "mainImage",
      title: "Imagen principal",
      description: "Obligatoria. Se usa en portada, listados y al compartir en redes.",
      type: "image",
      options: { hotspot: true },
      fields: [defineField({ name: "alt", title: "Texto alternativo", type: "string" })],
      validation: (r) => r.required(),
    }),
    defineField({
      name: "excerpt",
      title: "Resumen",
      description: "Una o dos oraciones. Se usa en tarjetas y al compartir en redes.",
      type: "text",
      rows: 3,
      validation: (r) => r.max(280),
    }),
    defineField({
      name: "body",
      title: "Contenido",
      type: "array",
      of: [
        defineArrayMember({ type: "block" }),
        defineArrayMember({
          type: "image",
          options: { hotspot: true },
          fields: [
            defineField({ name: "alt", title: "Texto alternativo", type: "string" }),
            defineField({ name: "caption", title: "Pie de foto", type: "string" }),
          ],
        }),
      ],
    }),
    defineField({
      name: "featured",
      title: "Destacar en portada",
      description: "La noticia destacada más reciente aparece en grande en la portada.",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "players",
      title: "Jugadores mencionados",
      description: "Conecta la noticia con perfiles de jugadores y muestra su camiseta al final.",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "player" }] })],
    }),
    defineField({
      name: "legacyHtml",
      title: "Contenido importado (WordPress)",
      description: "Contenido original del sitio anterior. Si llenas \"Contenido\", este campo se ignora.",
      type: "text",
      readOnly: true,
      hidden: ({ value }) => !value,
    }),
    defineField({
      name: "legacyImageUrl",
      title: "Imagen importada (WordPress)",
      type: "url",
      readOnly: true,
      hidden: ({ value }) => !value,
    }),
  ],
  orderings: [{ title: "Más recientes", name: "publishedAtDesc", by: [{ field: "publishedAt", direction: "desc" }] }],
  preview: {
    select: { title: "title", date: "publishedAt", media: "mainImage", category: "category" },
    prepare: ({ title, date, media, category }) => ({
      title,
      subtitle: [category, date ? new Date(date).toLocaleDateString("es-PR") : null].filter(Boolean).join(" · "),
      media,
    }),
  },
});
