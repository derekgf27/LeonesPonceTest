import { defineField, defineType } from "sanity";

export const team = defineType({
  name: "team",
  title: "Equipo BSN",
  type: "document",
  fields: [
    defineField({ name: "name", title: "Nombre", type: "string", validation: (r) => r.required() }),
    defineField({ name: "slug", title: "Identificador", type: "slug", options: { source: "name" } }),
    defineField({ name: "city", title: "Ciudad", type: "string" }),
    defineField({ name: "logo", title: "Logo", type: "image" }),
    defineField({ name: "legacyLogoUrl", title: "Logo importado", type: "url", readOnly: true, hidden: ({ value }) => !value }),
  ],
  preview: { select: { title: "name", subtitle: "city", media: "logo" } },
});
