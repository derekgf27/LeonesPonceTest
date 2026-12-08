import { defineField, defineType } from "sanity";

export const sponsor = defineType({
  name: "sponsor",
  title: "Auspiciador",
  type: "document",
  fields: [
    defineField({ name: "name", title: "Nombre", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "active",
      title: "Auspiciador actual",
      description: "Desmarca para sacarlo del sitio sin borrarlo (por ejemplo, si no renovó).",
      type: "boolean",
      initialValue: true,
    }),
    defineField({ name: "logo", title: "Logo", type: "image" }),
    defineField({ name: "legacyLogoUrl", title: "Logo importado", type: "url", readOnly: true, hidden: ({ value }) => !value }),
    defineField({ name: "url", title: "Sitio web", type: "url" }),
    defineField({
      name: "tier",
      title: "Nivel",
      type: "string",
      options: {
        list: [
          { title: "Principal", value: "principal" },
          { title: "Oficial", value: "oficial" },
          { title: "Aliado", value: "aliado" },
        ],
        layout: "radio",
      },
      initialValue: "oficial",
    }),
    defineField({ name: "order", title: "Orden", type: "number", initialValue: 10 }),
  ],
  preview: {
    select: { title: "name", tier: "tier", active: "active", media: "logo" },
    prepare: ({ title, tier, active, media }) => ({ title, subtitle: active === false ? "Fuera del sitio" : tier, media }),
  },
});
