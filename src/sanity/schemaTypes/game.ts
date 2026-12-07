import { defineField, defineType } from "sanity";

export const game = defineType({
  name: "game",
  title: "Juego",
  type: "document",
  fields: [
    defineField({
      name: "opponent",
      title: "Rival",
      type: "reference",
      to: [{ type: "team" }],
      validation: (r) => r.required(),
    }),
    defineField({ name: "date", title: "Fecha y hora", type: "datetime", validation: (r) => r.required() }),
    defineField({ name: "home", title: "Juego en casa", type: "boolean", initialValue: true }),
    defineField({ name: "venue", title: "Cancha", type: "string", initialValue: "Auditorio Juan Pachín Vicéns" }),
    defineField({
      name: "phase",
      title: "Fase",
      type: "string",
      options: { list: ["Serie regular", "Cuartos de final", "Semifinal", "Final de conferencia", "Final"] },
      initialValue: "Serie regular",
    }),
    defineField({ name: "season", title: "Temporada", type: "string", initialValue: "2026" }),
    defineField({ name: "leonesScore", title: "Puntos Leones", type: "number" }),
    defineField({ name: "opponentScore", title: "Puntos rival", type: "number" }),
    defineField({
      name: "ticketUrl",
      title: "Enlace de boletos",
      description: "Si se deja vacío se usa el enlace general de TicketPlusPR.",
      type: "url",
    }),
    defineField({ name: "broadcast", title: "Transmisión", type: "string", description: "Ej. WAPA Deportes, YouTube" }),
    defineField({ name: "recap", title: "Crónica", type: "reference", to: [{ type: "post" }] }),
  ],
  orderings: [{ title: "Fecha", name: "dateAsc", by: [{ field: "date", direction: "asc" }] }],
  preview: {
    select: { opponent: "opponent.name", date: "date", home: "home", ls: "leonesScore", os: "opponentScore", media: "opponent.logo" },
    prepare: ({ opponent, date, home, ls, os, media }) => ({
      title: `${home ? "vs" : "@"} ${opponent ?? "?"}`,
      subtitle: [date ? new Date(date).toLocaleString("es-PR") : null, ls != null ? `${ls}-${os}` : null]
        .filter(Boolean)
        .join(" · "),
      media,
    }),
  },
});
