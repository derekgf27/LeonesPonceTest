import { defineArrayMember, defineField, defineType } from "sanity";

export const standingsTable = defineType({
  name: "standingsTable",
  title: "Tabla de posiciones",
  type: "document",
  fields: [
    defineField({ name: "name", title: "Nombre", type: "string", description: "Ej. Sección A" }),
    defineField({ name: "order", title: "Orden", type: "number", initialValue: 1 }),
    defineField({
      name: "rows",
      title: "Equipos",
      description: "En orden de posición.",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "standingsRow",
          fields: [
            defineField({ name: "team", title: "Equipo", type: "reference", to: [{ type: "team" }] }),
            defineField({ name: "w", title: "G", type: "number" }),
            defineField({ name: "l", title: "P", type: "number" }),
            defineField({ name: "diff", title: "Dif.", type: "number" }),
          ],
          preview: {
            select: { title: "team.name", w: "w", l: "l" },
            prepare: ({ title, w, l }) => ({ title, subtitle: `${w ?? 0}-${l ?? 0}` }),
          },
        }),
      ],
    }),
  ],
});
