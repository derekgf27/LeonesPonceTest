"use client";

import { visionTool } from "@sanity/vision";
import { defineConfig } from "sanity";
import { structureTool, type StructureResolver } from "sanity/structure";
import { apiVersion, dataset, projectId } from "./src/sanity/env";
import { schemaTypes } from "./src/sanity/schemaTypes";

const SINGLETONS = new Set(["siteSettings", "history"]);

const structure: StructureResolver = (S) =>
  S.list()
    .title("Leones de Ponce")
    .items([
      S.listItem()
        .title("Publicar")
        .child(
          S.list()
            .title("Publicar")
            .items([
              S.documentTypeListItem("post").title("Noticias"),
              S.documentTypeListItem("mediaItem").title("Media"),
            ]),
        ),
      S.listItem()
        .title("Equipo")
        .child(
          S.list()
            .title("Equipo")
            .items([
              S.documentTypeListItem("player").title("Jugadores"),
              S.documentTypeListItem("staff").title("Cuerpo técnico"),
            ]),
        ),
      S.listItem()
        .title("Calendario")
        .child(
          S.list()
            .title("Calendario")
            .items([
              S.documentTypeListItem("game").title("Juegos"),
              S.documentTypeListItem("standingsTable").title("Posiciones"),
              S.documentTypeListItem("team").title("Equipos BSN"),
            ]),
        ),
      S.listItem()
        .title("Comercio")
        .child(
          S.list()
            .title("Comercio")
            .items([
              S.documentTypeListItem("featuredProduct").title("Productos de la tienda"),
              S.documentTypeListItem("sponsor").title("Auspiciadores"),
            ]),
        ),
      S.listItem()
        .title("Sitio")
        .child(
          S.list()
            .title("Sitio")
            .items([
              S.listItem()
                .title("Ajustes del sitio")
                .id("siteSettings")
                .child(S.document().schemaType("siteSettings").documentId("siteSettings")),
              S.listItem()
                .title("Historia")
                .id("history")
                .child(S.document().schemaType("history").documentId("history")),
            ]),
        ),
    ]);

export default defineConfig({
  name: "leones",
  title: "Leones de Ponce",
  basePath: "/studio",
  projectId: projectId || "unset",
  dataset,
  schema: {
    types: schemaTypes,
    templates: (prev) => [
      ...prev.filter(({ schemaType }) => !SINGLETONS.has(schemaType)),
      {
        id: "post-fichaje",
        title: "Fichaje",
        schemaType: "post",
        value: {
          category: "fichajes",
          featured: true,
          title: "Fichaje: ",
        },
      },
      {
        id: "post-postjuego",
        title: "Post-juego",
        schemaType: "post",
        value: {
          category: "juegos",
          title: "Crónica: ",
        },
      },
      {
        id: "post-comunicado",
        title: "Comunicado",
        schemaType: "post",
        value: {
          category: "comunicados",
          title: "",
        },
      },
    ],
  },
  document: {
    actions: (actions, { schemaType }) =>
      SINGLETONS.has(schemaType)
        ? actions.filter(({ action }) => action && ["publish", "discardChanges", "restore"].includes(action))
        : actions,
  },
  plugins: [structureTool({ structure }), visionTool({ defaultApiVersion: apiVersion })],
});
