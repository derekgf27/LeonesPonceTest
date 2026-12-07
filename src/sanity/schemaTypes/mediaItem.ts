import { defineField, defineType } from "sanity";

export const mediaItem = defineType({
  name: "mediaItem",
  title: "Media",
  type: "document",
  fields: [
    defineField({
      name: "caption",
      title: "Título / pie",
      type: "string",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "publishedAt",
      title: "Fecha",
      type: "datetime",
      initialValue: () => new Date().toISOString(),
      validation: (r) => r.required(),
    }),
    defineField({
      name: "image",
      title: "Imagen",
      description: "Foto o thumbnail. Opcional si solo publicas un video de YouTube.",
      type: "image",
      options: { hotspot: true },
      fields: [defineField({ name: "alt", title: "Texto alternativo", type: "string" })],
    }),
    defineField({
      name: "youtubeUrl",
      title: "Enlace de YouTube",
      description: "Pega el enlace completo (youtube.com/watch?v=… o youtu.be/…). Se usa en la sección Media de la portada.",
      type: "url",
    }),
    defineField({
      name: "showOnHome",
      title: "Mostrar en portada",
      type: "boolean",
      initialValue: true,
    }),
  ],
  orderings: [{ title: "Más recientes", name: "publishedAtDesc", by: [{ field: "publishedAt", direction: "desc" }] }],
  preview: {
    select: { title: "caption", date: "publishedAt", media: "image", youtubeUrl: "youtubeUrl" },
    prepare: ({ title, date, media, youtubeUrl }) => ({
      title,
      subtitle: [
        youtubeUrl ? "Video" : media ? "Foto" : null,
        date ? new Date(date).toLocaleDateString("es-PR") : null,
      ]
        .filter(Boolean)
        .join(" · "),
      media,
    }),
  },
});
