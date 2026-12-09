/**
 * Franchise records from the BSN's historical archive (bsn franchise page for Ponce, read December 2026).
 * Player totals are regular season only; per-player stats in the archive start in 1956.
 * Update after each season. Shown on /historia with "Fuente: Archivo histórico del BSN".
 *
 * Open questions for the club (see docs or chat, Dec 2026):
 * - A club news story lists a 1968 Finals loss to Santurce that the BSN archive doesn't have
 *   (the archive has 1963 vs Cardenales and 1958 vs Santos instead). We follow the archive.
 */

export const FRANCHISE_SOURCE = { es: "Fuente: Archivo histórico del BSN", en: "Source: BSN historical archive" };

/** Finals the Leones reached and lost, newest first. */
export const runnerUpFinals: { year: number; opponent: string }[] = [
  { year: 2025, opponent: "Vaqueros de Bayamón" },
  { year: 2019, opponent: "Santeros de Aguada" },
  { year: 2013, opponent: "Piratas de Quebradillas" },
  { year: 2003, opponent: "Cangrejeros de Santurce" },
  { year: 1998, opponent: "Cangrejeros de Santurce" },
  { year: 1996, opponent: "Vaqueros de Bayamón" },
  { year: 1995, opponent: "Vaqueros de Bayamón" },
  { year: 1989, opponent: "Mets de Guaynabo" },
  { year: 1967, opponent: "Vaqueros de Bayamón" },
  { year: 1963, opponent: "Cardenales de Río Piedras" },
  { year: 1958, opponent: "Santos de San Juan" },
  { year: 1949, opponent: "Atléticos de San Germán" },
];

export type FranchiseLeader = { name: string; years: string; seasons: number; value: number };

/** Career regular-season leaders with the Leones (top 5). */
export const franchiseLeaders: { key: "pts" | "reb" | "ast"; es: string; en: string; unit: string; rows: FranchiseLeader[] }[] = [
  {
    key: "pts",
    es: "Puntos",
    en: "Points",
    unit: "PTS",
    rows: [
      { name: "Javier Antonio Colón", years: "1987–2008", seasons: 21, value: 6849 },
      { name: "Roberto Ríos", years: "1981–1998", seasons: 13, value: 6508 },
      { name: "José Agosto", years: "1985–2001", seasons: 17, value: 6408 },
      { name: "José Andrés Báez", years: "1969–1984", seasons: 15, value: 5912 },
      { name: "Michael Vicens", years: "1971–1984", seasons: 14, value: 5258 },
    ],
  },
  {
    key: "reb",
    es: "Rebotes",
    en: "Rebounds",
    unit: "REB",
    rows: [
      { name: "José Andrés Báez", years: "1969–1984", seasons: 15, value: 3139 },
      { name: "Francisco León", years: "1985–1997", seasons: 12, value: 2820 },
      { name: "Michael Vicens", years: "1971–1984", seasons: 14, value: 2540 },
      { name: "Juan José Lanauze", years: "1978–1991", seasons: 12, value: 1934 },
      { name: "Javier Antonio Colón", years: "1987–2008", seasons: 21, value: 1926 },
    ],
  },
  {
    key: "ast",
    es: "Asistencias",
    en: "Assists",
    unit: "AST",
    rows: [
      { name: "Javier Antonio Colón", years: "1987–2008", seasons: 21, value: 2748 },
      { name: "Roberto José Hatton", years: "2001–2010", seasons: 9, value: 1201 },
      { name: "Roberto Ríos", years: "1981–1998", seasons: 13, value: 1197 },
      { name: "Carlos Rubén Rivera", years: "2010–2022", seasons: 11, value: 1146 },
      { name: "José Agosto", years: "1985–2001", seasons: 17, value: 927 },
    ],
  },
];

/** The franchise in numbers (BSN archive). */
export const franchiseNumbers: { value: number; label: string; labelEn: string }[] = [
  { value: 72, label: "Temporadas en el BSN", labelEn: "BSN seasons" },
  { value: 471, label: "Jugadores en la historia", labelEn: "Players all-time" },
  { value: 11, label: "MVP de la liga", labelEn: "League MVPs" },
  { value: 21, label: "Temporadas de J. A. Colón, récord", labelEn: "Seasons by J. A. Colón, a record" },
];
