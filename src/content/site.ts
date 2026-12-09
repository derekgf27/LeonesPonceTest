import type { SiteSettings, Sponsor, Staff } from "@/lib/types";

const WP = "https://leonesponcebsn.com/wp-content/uploads";

export const defaultSettings: SiteSettings = {
  announcement: {
    text: "Jerseys 2026 hasta 50% de descuento en la tienda oficial",
    href: "/tienda?utm_content=announcement",
  },
  heroKicker: "Baloncesto Superior Nacional · Desde 1946",
  heroHeadline: "La Melena Ruge",
  heroSubheadline: "Subcampeones del BSN 2025. Catorce campeonatos. Una sola ciudad.",
  heroImages: [
    `${WP}/2025/07/DSC04701.jpg`,
    `${WP}/2026/02/DSC08546.jpeg`,
    `${WP}/2025/08/DSC07127.jpg`,
    "/media/hero-crowd.jpg",
  ],
  heroVideoUrl: null,
  nextGameId: null,
  ticketsUrl: "https://ticketpluspr.com/#/Category",
  seasonTicketsUrl: null,
  storeUrl: "https://acsports.shop/leones-basketball/",
  printifyStoreUrl: "https://the-ponce-leones-store.printify.me/",
  storeOpen: false,
  contactEmail: null,
  phone: "787-692-2023",
  address: "Auditorio Juan Pachín Vicéns\nCalle Eduardo Ruberte, Ponce, PR 00716",
  social: {
    facebook: "https://www.facebook.com/LeonesPonceBSN/",
    instagram: "https://www.instagram.com/leonesponcebsn/",
    x: "https://x.com/leonesponcebsn",
    youtube: "https://www.youtube.com/user/bsnponceleones",
  },
  videos: [
    { youtubeId: "JIt9f2q1_vM", title: "Leones Post Game Show" },
    { youtubeId: "Uy-1U3E244A", title: "Cuartos de Final, Juego 4: Atléticos vs Leones" },
    { youtubeId: "TRY1YWIdDqE", title: "Leones Post Game Show" },
    { youtubeId: "CvzrIUBXLiE", title: "Leones Post Game Show" },
  ],
};

export const defaultStaff: Staff[] = [{ name: "Carlos Rivera", role: "Dirigente", photo: null }];

export const defaultSponsors: Sponsor[] = [
  { name: "Don Q", logo: `${WP}/2024/04/New-Project-14-1.png`, url: null, tier: "principal" },
  { name: "ATH y Banco Popular", logo: `${WP}/2024/04/New-Project-12.png`, url: null, tier: "principal" },
  { name: "Brava Lubricants", logo: `${WP}/2024/04/Brava-lubricants.jpg`, url: null, tier: "oficial" },
  { name: "Centropiezas Plus Auto Parts", logo: `${WP}/2024/04/centropiezas.png`, url: null, tier: "oficial" },
  { name: "Comercio Cash & Carry", logo: `${WP}/2024/04/New-Project-13.png`, url: null, tier: "oficial" },
  { name: "Café Rico", logo: `${WP}/2024/04/New-Project-9.png`, url: null, tier: "oficial" },
  { name: "Campioni Pizza Birra & Tapas", logo: `${WP}/2024/04/campioni.png`, url: null, tier: "aliado" },
  { name: "Ad-Vance Medical Research", logo: `${WP}/2024/04/New-Project-10.png`, url: null, tier: "aliado" },
  { name: "La Nueva Pastelería", logo: `${WP}/2024/04/New-Project-11.png`, url: null, tier: "aliado" },
  { name: "Órale Taquería", logo: `${WP}/2024/04/New-Project-16.png`, url: null, tier: "aliado" },
];

export const championships = [1952, 1954, 1960, 1961, 1964, 1965, 1966, 1990, 1992, 1993, 2002, 2004, 2014, 2015];

export const legacyStats = [
  { value: 14, label: "Campeonatos BSN", labelEn: "BSN championships" },
  // 14 titles + 12 runner-up finishes (BSN archive, see franchise-records.ts). /historia computes it from the data.
  { value: 26, label: "Finales disputadas", labelEn: "Finals played" },
  { value: 1946, label: "Año de fundación", labelEn: "Year founded", plain: true },
  { value: 1000, label: "Victorias en la historia", labelEn: "All-time wins", suffix: "+" },
];

export interface HistoryEra {
  years: string;
  title: string;
  text: string;
  titles?: number[];
}

export const historyEras: HistoryEra[] = [
  {
    years: "1946–1949",
    title: "El nacimiento de la franquicia",
    text: "Los Leones se fundaron en 1946 gracias a Emilio Huyke, Willie Vicéns y el Club de Leones, que donó el primer uniforme. En su primera temporada jugaron para 8-5 y en 1949 llegaron a su primera serie final.",
  },
  {
    years: "1950–1966",
    title: "La era de Pachín Vicéns",
    text: "Con 15 años, Juan \"Pachín\" Vicéns, \"El Jeep\", se convirtió en estrella inmediata. Con Tex Winter, creador de la ofensiva de triángulo, y luego Red Holzman en el banco, Ponce ganó siete campeonatos, incluido el three-peat de 1964 a 1966. Pachín se retiró con 5,102 puntos y cuatro MVP.",
    titles: [1952, 1954, 1960, 1961, 1964, 1965, 1966],
  },
  {
    years: "1985–1998",
    title: "El Escuadrón del Pánico",
    text: "Bajo el Lcdo. Agustín Díaz, los jóvenes ponceños Toñito Colón y Charlie Lanauze se unieron a Papote Agosto, Bobby Ríos y Papiro León. Los Leones llegaron a seis finales en la década y la prensa los nombró el equipo de los noventa.",
    titles: [1990, 1992, 1993],
  },
  {
    years: "2001–2010",
    title: "Hatton, Casiano y las mil victorias",
    text: "La llegada de Bobby Joe Hatton y Eddie Casiano llevó a Ponce a tres finales seguidas. En 2005 los Leones se convirtieron en el primer equipo del BSN en superar las 1,000 victorias.",
    titles: [2002, 2004],
  },
  {
    years: "2013–2015",
    title: "El regreso del rey",
    text: "Tras recesar en 2011 y 2012, la franquicia volvió con Nelson Colón en el banco y récords de asistencia de más de 250,000 fanáticos. Con Ángel Daniel Vassallo, los Leones ganaron campeonatos consecutivos en 2014 y 2015 ante Arecibo.",
    titles: [2014, 2015],
  },
  {
    years: "2025–hoy",
    title: "Una nueva generación",
    text: "Bajo el dirigente Carlos Rivera, los Leones fueron campeones de la Conferencia B y subcampeones del BSN 2025. La melena sigue rugiendo.",
  },
];
