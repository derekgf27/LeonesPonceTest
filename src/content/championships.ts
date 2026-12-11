/**
 * Finals record for each of the Leones de Ponce BSN championships.
 * Carried over from the previous site (src/components/championship/championshipStats.ts).
 *
 * Accuracy rules:
 * - Opponent and series result are PRELIMINARY until the club confirms them
 *   (`verified: false` = not confirmed by the club yet; kept for reference, not shown on the site).
 * - Only list a Finals MVP or coach once verified. Never invent either.
 * - Coaches for 1952 and 1954 come from the club document "Rosters Campeonatos.doc"; the rest from the
 *   club's championships list (Dec 2026). 1954 is Joe Thornton (confirmed by the club).
 */

export type ChampionshipPhoto = {
  src: string;
  width: number;
  height: number;
  alt: string;
  /** Newspaper-style caption. Wording to be confirmed by the club. */
  caption: string;
};

/** Title XII celebration, 4 July 2004 (club archive photo). */
export const CAMPEONATO_XII_PHOTO: ChampionshipPhoto = {
  src: "/media/campeonato-xii-2004.jpg",
  width: 3072,
  height: 2048,
  alt: "La fanaticada llena la cancha mientras un jugador de los Leones ondea la bandera de Ponce desde el aro tras ganar el campeonato de 2004.",
  caption: "La afición toma la cancha del Auditorio Juan Pachín Vicéns tras el Campeonato XII · 4 de julio de 2004",
};

export type ChampionshipRecord = {
  year: number;
  opponent: string | null;
  seriesResult: string | null;
  /** Opponent + series confirmed by the club. */
  verified: boolean;
  finalsMvp: string | null;
  coach: string | null;
};

export const championshipRecords: ChampionshipRecord[] = [
  { year: 1952, opponent: "Cangrejeros de Santurce", seriesResult: null, verified: false, finalsMvp: null, coach: "Tex Winter" },
  { year: 1954, opponent: "Atléticos de San Germán", seriesResult: "3–1", verified: false, finalsMvp: null, coach: "Joe Thornton" },
  { year: 1960, opponent: "Cardenales de Río Piedras", seriesResult: "4–0", verified: false, finalsMvp: null, coach: "Howard Shamon" },
  { year: 1961, opponent: "Capitanes de Arecibo", seriesResult: "4–3", verified: false, finalsMvp: null, coach: "Jack McKenney" },
  { year: 1964, opponent: "Cangrejeros de Santurce", seriesResult: "4–1", verified: false, finalsMvp: null, coach: "Red Holzman" },
  { year: 1965, opponent: "Atléticos de San Germán", seriesResult: "4–1", verified: false, finalsMvp: null, coach: "Red Holzman" },
  { year: 1966, opponent: "Capitanes de Arecibo", seriesResult: "4–3", verified: false, finalsMvp: null, coach: "Red Holzman" },
  { year: 1990, opponent: "Mets de Guaynabo", seriesResult: "4–1", verified: false, finalsMvp: null, coach: "Miguel Mercado" },
  { year: 1992, opponent: "Capitanes de Arecibo", seriesResult: "4–2", verified: false, finalsMvp: null, coach: "Julio Toro" },
  { year: 1993, opponent: "Mets de Guaynabo", seriesResult: "4–1", verified: false, finalsMvp: null, coach: "Julio Toro" },
  { year: 2002, opponent: "Vaqueros de Bayamón", seriesResult: "4–3", verified: false, finalsMvp: null, coach: "Carlos Mario Rivera" },
  { year: 2004, opponent: "Maratonistas de Coamo", seriesResult: "4–3", verified: false, finalsMvp: null, coach: "Manolo Cintrón" },
  { year: 2014, opponent: "Capitanes de Arecibo", seriesResult: "4–2", verified: false, finalsMvp: "Mike Harris", coach: "Nelson Colón" },
  { year: 2015, opponent: "Capitanes de Arecibo", seriesResult: "4–2", verified: false, finalsMvp: "Mike Harris", coach: "Nelson Colón" },
];
