import { defineArrayMember, defineField, defineType } from "sanity";

export const history = defineType({
  name: "history",
  title: "Historia",
  type: "document",
  fields: [
    defineField({ name: "intro", title: "Introducción", type: "text", rows: 3 }),
    defineField({
      name: "bannersPhoto",
      title: "Foto de las banderas",
      description: "Una foto ancha de las banderas de campeonato en el Pachín. Sale arriba de las banderas en /historia.",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "championships",
      title: "Años de campeonato",
      type: "array",
      of: [defineArrayMember({ type: "number" })],
      options: { layout: "tags" },
    }),
    defineField({
      name: "eras",
      title: "Épocas",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "era",
          fields: [
            defineField({ name: "years", title: "Años", type: "string" }),
            defineField({ name: "title", title: "Título", type: "string" }),
            defineField({ name: "text", title: "Texto", type: "text", rows: 5 }),
            defineField({ name: "image", title: "Foto", type: "image", options: { hotspot: true } }),
          ],
          preview: { select: { title: "title", subtitle: "years", media: "image" } },
        }),
      ],
    }),
    defineField({
      name: "legacyHtml",
      title: "Texto completo importado (WordPress)",
      description: "Historia completa del sitio anterior. Se muestra como \"Lee la historia completa\".",
      type: "text",
      readOnly: true,
      hidden: ({ value }) => !value,
    }),
  ],
  preview: { prepare: () => ({ title: "Historia" }) },
});
