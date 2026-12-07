import { defineArrayMember, defineField, defineType } from "sanity";

export const POSITIONS = [
  { title: "Base", value: "Base" },
  { title: "Escolta", value: "Escolta" },
  { title: "Alero", value: "Alero" },
  { title: "Ala-Pívot", value: "Ala-Pívot" },
  { title: "Pívot", value: "Pívot" },
];

export const player = defineType({
  name: "player",
  title: "Jugador",
  type: "document",
  fields: [
    defineField({ name: "name", title: "Nombre", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "slug",
      title: "URL",
      type: "slug",
      options: { source: "name", maxLength: 96 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "active",
      title: "En el roster actual",
      description: "Desmarca para sacar al jugador del roster sin borrar su perfil.",
      type: "boolean",
      initialValue: true,
    }),
    defineField({ name: "number", title: "Número", type: "number", validation: (r) => r.min(0).max(99) }),
    defineField({ name: "position", title: "Posición", type: "string", options: { list: POSITIONS } }),
    defineField({ name: "isImport", title: "Refuerzo (importado)", type: "boolean", initialValue: false }),
    defineField({ name: "height", title: "Estatura", type: "string", description: "Ej. 6'8\"" }),
    defineField({ name: "weight", title: "Peso", type: "string", description: "Ej. 220 lb" }),
    defineField({ name: "birthDate", title: "Fecha de nacimiento", type: "date" }),
    defineField({ name: "hometown", title: "Pueblo / Ciudad natal", type: "string" }),
    defineField({ name: "nationality", title: "Nacionalidad", type: "string", initialValue: "Puerto Rico" }),
    defineField({ name: "college", title: "Universidad", type: "string" }),
    defineField({
      name: "photo",
      title: "Foto (retrato)",
      description: "Idealmente PNG con fondo transparente, 1200×1500.",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "stats",
      title: "Estadísticas de la temporada",
      description: "Se llenan solas desde el BSN después de cada juego. Lo que escribas aquí solo se usa si el BSN no tiene datos del jugador.",
      type: "object",
      options: { columns: 3 },
      fields: [
        defineField({ name: "ppg", title: "Puntos por juego", type: "number" }),
        defineField({ name: "rpg", title: "Rebotes por juego", type: "number" }),
        defineField({ name: "apg", title: "Asistencias por juego", type: "number" }),
      ],
    }),
    defineField({
      name: "bsnUrl",
      title: "Perfil en el BSN",
      description:
        "Opcional. Enlace al perfil del jugador en bsnpr.com (ej. https://www.bsnpr.com/jugadores/…). Las estadísticas se toman del BSN automáticamente buscando el nombre; usa este campo solo si el nombre no coincide.",
      type: "url",
      validation: (r) => r.uri({ scheme: ["https"] }),
    }),
    defineField({
      name: "career",
      title: "Carrera en el BSN",
      description: "Se llena solo desde el BSN. Úsalo solo si el BSN no tiene los datos del jugador.",
      type: "object",
      options: { columns: 3 },
      fields: [
        defineField({ name: "firstYear", title: "Primera temporada", type: "number" }),
        defineField({ name: "lastYear", title: "Última temporada", type: "number" }),
        defineField({ name: "seasons", title: "Temporadas", type: "number" }),
        defineField({ name: "games", title: "Juegos", type: "number" }),
        defineField({ name: "ppg", title: "Puntos por juego", type: "number" }),
        defineField({ name: "rpg", title: "Rebotes por juego", type: "number" }),
        defineField({ name: "apg", title: "Asistencias por juego", type: "number" }),
        defineField({ name: "fgPct", title: "% de campo (TC%)", type: "number" }),
        defineField({ name: "threePct", title: "% de tres (3P%)", type: "number" }),
        defineField({ name: "ftPct", title: "% de tiros libres (TL%)", type: "number" }),
      ],
    }),
    defineField({
      name: "bio",
      title: "Biografía",
      type: "array",
      of: [defineArrayMember({ type: "block" })],
    }),
    defineField({
      name: "jerseyProduct",
      title: "Camiseta en la tienda",
      description: "Producto que se muestra en el perfil (\"Lleva su camiseta\").",
      type: "reference",
      to: [{ type: "featuredProduct" }],
    }),
  ],
  orderings: [{ title: "Número", name: "numberAsc", by: [{ field: "number", direction: "asc" }] }],
  preview: {
    select: { name: "name", number: "number", position: "position", media: "photo", active: "active" },
    prepare: ({ name, number, position, media, active }) => ({
      title: `${number ?? "–"} · ${name}`,
      subtitle: [position, active === false ? "Fuera del roster" : null].filter(Boolean).join(" · "),
      media,
    }),
  },
});
