import { defineField, defineType } from "sanity";

export const staff = defineType({
  name: "staff",
  title: "Cuerpo técnico",
  type: "document",
  fields: [
    defineField({ name: "name", title: "Nombre", type: "string", validation: (r) => r.required() }),
    defineField({ name: "role", title: "Cargo", type: "string", validation: (r) => r.required() }),
    defineField({ name: "photo", title: "Foto", type: "image", options: { hotspot: true } }),
    defineField({ name: "order", title: "Orden", type: "number", initialValue: 10 }),
  ],
  orderings: [{ title: "Orden", name: "orderAsc", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "name", subtitle: "role", media: "photo" } },
});
