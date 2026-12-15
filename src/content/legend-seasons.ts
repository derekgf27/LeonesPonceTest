/**
 * Season-by-season regular-season stats of retired-number legends, from the club's workbook
 * "Leyendas Leones de Ponce.xls" (one sheet per player; HISTORIA archive, read December 2026).
 * Every season with any BSN team, newest first; the Leones seasons are highlighted on the page.
 * Matched to a retired number by name (playerKey), like the championship rosters.
 *
 * Checked: points = 2×2P + 3×3P + TL for every row except Bobby Joe Hatton 2002 (see note there).
 * Joe Hatton played before the 3-point line, so his 3P is empty.
 */

export type LegendSeason = {
  year: number;
  team: string;
  g: number;
  pts: number;
  reb: number;
  ast: number;
  fg2m: number;
  fg2a: number;
  fg3m: number | null;
  fg3a: number | null;
  ftm: number | null;
  fta: number | null;
};

export const LEGEND_SEASONS_SOURCE = { es: "Serie regular. Fuente: archivo del club", en: "Regular season. Source: club archive" };

export const legendSeasons: { name: string; seasons: LegendSeason[] }[] = [
  {
    name: "Joe Hatton",
    seasons: [
      { year: 1976, team: "Leones de Ponce", g: 23, pts: 299, reb: 46, ast: 57, fg2m: 116, fg2a: 218, fg3m: null, fg3a: null, ftm: 67, fta: 93 },
      { year: 1975, team: "Leones de Ponce", g: 22, pts: 467, reb: 63, ast: 64, fg2m: 179, fg2a: 315, fg3m: null, fg3a: null, ftm: 109, fta: 163 },
      { year: 1974, team: "Leones de Ponce", g: 12, pts: 152, reb: 18, ast: 29, fg2m: 55, fg2a: 112, fg3m: null, fg3a: null, ftm: 42, fta: 59 },
      { year: 1973, team: "Leones de Ponce", g: 21, pts: 394, reb: 74, ast: 74, fg2m: 142, fg2a: 311, fg3m: null, fg3a: null, ftm: 110, fta: 146 },
      { year: 1972, team: "Leones de Ponce", g: 27, pts: 531, reb: 132, ast: 77, fg2m: 219, fg2a: 460, fg3m: null, fg3a: null, ftm: 93, fta: 150 },
      { year: 1971, team: "Leones de Ponce", g: 19, pts: 456, reb: 58, ast: 53, fg2m: 183, fg2a: 384, fg3m: null, fg3a: null, ftm: 90, fta: 136 },
      { year: 1970, team: "Leones de Ponce", g: 26, pts: 521, reb: 226, ast: 64, fg2m: 203, fg2a: 477, fg3m: null, fg3a: null, ftm: 115, fta: 186 },
      { year: 1969, team: "Leones de Ponce", g: 18, pts: 323, reb: 173, ast: 46, fg2m: 132, fg2a: 321, fg3m: null, fg3a: null, ftm: 59, fta: 120 },
      { year: 1968, team: "Leones de Ponce", g: 21, pts: 339, reb: 197, ast: 39, fg2m: 131, fg2a: 307, fg3m: null, fg3a: null, ftm: 77, fta: 117 },
      { year: 1967, team: "Leones de Ponce", g: 26, pts: 219, reb: 119, ast: 32, fg2m: 96, fg2a: 199, fg3m: null, fg3a: null, ftm: 27, fta: 50 },
      { year: 1966, team: "Leones de Ponce", g: 19, pts: 95, reb: 54, ast: 8, fg2m: 39, fg2a: 86, fg3m: null, fg3a: null, ftm: 17, fta: 30 },
    ],
  },
  {
    name: "Bobby Joe Hatton",
    seasons: [
      { year: 2012, team: "Mets de Guaynabo", g: 21, pts: 163, reb: 33, ast: 62, fg2m: 44, fg2a: 88, fg3m: 16, fg3a: 41, ftm: 27, fta: 33 },
      { year: 2011, team: "Vaqueros de Bayamón", g: 27, pts: 242, reb: 62, ast: 73, fg2m: 64, fg2a: 141, fg3m: 21, fg3a: 63, ftm: 51, fta: 64 },
      { year: 2010, team: "Leones de Ponce", g: 29, pts: 255, reb: 90, ast: 133, fg2m: 69, fg2a: 147, fg3m: 30, fg3a: 93, ftm: 27, fta: 51 },
      { year: 2009, team: "Leones de Ponce", g: 16, pts: 236, reb: 48, ast: 99, fg2m: 58, fg2a: 134, fg3m: 19, fg3a: 51, ftm: 63, fta: 85 },
      { year: 2008, team: "Capitanes de Arecibo", g: 31, pts: 410, reb: 86, ast: 153, fg2m: 123, fg2a: 229, fg3m: 26, fg3a: 86, ftm: 86, fta: 112 },
      { year: 2007, team: "Leones de Ponce", g: 24, pts: 421, reb: 95, ast: 220, fg2m: 120, fg2a: 221, fg3m: 29, fg3a: 100, ftm: 94, fta: 112 },
      { year: 2006, team: "Leones de Ponce", g: 14, pts: 229, reb: 45, ast: 102, fg2m: 66, fg2a: 124, fg3m: 16, fg3a: 51, ftm: 49, fta: 68 },
      { year: 2005, team: "Leones de Ponce", g: 32, pts: 635, reb: 116, ast: 201, fg2m: 181, fg2a: 341, fg3m: 51, fg3a: 128, ftm: 120, fta: 153 },
      { year: 2004, team: "Leones de Ponce", g: 29, pts: 531, reb: 109, ast: 174, fg2m: 167, fg2a: 274, fg3m: 37, fg3a: 97, ftm: 86, fta: 117 },
      { year: 2003, team: "Leones de Ponce", g: 23, pts: 325, reb: 104, ast: 92, fg2m: 95, fg2a: 175, fg3m: 14, fg3a: 56, ftm: 93, fta: 115 },
      { year: 2002, team: "Leones de Ponce", g: 21, pts: 281, reb: 45, ast: 76, fg2m: 80, fg2a: 146, fg3m: 26, fg3a: 65, ftm: null, fta: null }, // the sheet repeats the 3-point numbers here (65/26); points say 43 FT made
      { year: 2001, team: "Leones de Ponce", g: 25, pts: 267, reb: 69, ast: 104, fg2m: 103, fg2a: 181, fg3m: 17, fg3a: 66, ftm: 10, fta: 22 },
      { year: 2000, team: "Atléticos de San Germán", g: 28, pts: 336, reb: 88, ast: 157, fg2m: 114, fg2a: 218, fg3m: 27, fg3a: 92, ftm: 27, fta: 51 },
      { year: 1999, team: "Atléticos de San Germán", g: 29, pts: 448, reb: 89, ast: 167, fg2m: 139, fg2a: 235, fg3m: 34, fg3a: 77, ftm: 68, fta: 95 },
      { year: 1998, team: "Atléticos de San Germán", g: 25, pts: 301, reb: 80, ast: 126, fg2m: 115, fg2a: 189, fg3m: 4, fg3a: 16, ftm: 59, fta: 89 },
      { year: 1997, team: "Atléticos de San Germán", g: 30, pts: 318, reb: 93, ast: 137, fg2m: 111, fg2a: 211, fg3m: 4, fg3a: 22, ftm: 84, fta: 122 },
      { year: 1996, team: "Atléticos de San Germán", g: 34, pts: 300, reb: 76, ast: 99, fg2m: 106, fg2a: 192, fg3m: 6, fg3a: 26, ftm: 70, fta: 99 },
      { year: 1995, team: "Atléticos de San Germán", g: 30, pts: 150, reb: 36, ast: 47, fg2m: 55, fg2a: 92, fg3m: 4, fg3a: 20, ftm: 28, fta: 43 },
      { year: 1994, team: "Atléticos de San Germán", g: 21, pts: 31, reb: 4, ast: 13, fg2m: 15, fg2a: 26, fg3m: 0, fg3a: 5, ftm: 1, fta: 1 },
    ],
  },
  {
    // Javier Antonio "Toñito" Colón: every season with Ponce (none in 1999). Totals match the BSN archive.
    name: "Javier Antonio Colón",
    seasons: [
      { year: 2008, team: "Leones de Ponce", g: 20, pts: 51, reb: 10, ast: 16, fg2m: 6, fg2a: 24, fg3m: 11, fg3a: 33, ftm: 6, fta: 8 },
      { year: 2007, team: "Leones de Ponce", g: 28, pts: 145, reb: 34, ast: 40, fg2m: 25, fg2a: 52, fg3m: 22, fg3a: 67, ftm: 29, fta: 39 },
      { year: 2006, team: "Leones de Ponce", g: 25, pts: 225, reb: 62, ast: 73, fg2m: 40, fg2a: 114, fg3m: 38, fg3a: 105, ftm: 31, fta: 43 },
      { year: 2005, team: "Leones de Ponce", g: 32, pts: 325, reb: 115, ast: 109, fg2m: 49, fg2a: 129, fg3m: 65, fg3a: 157, ftm: 32, fta: 44 },
      { year: 2004, team: "Leones de Ponce", g: 29, pts: 324, reb: 103, ast: 140, fg2m: 57, fg2a: 129, fg3m: 57, fg3a: 118, ftm: 39, fta: 53 },
      { year: 2003, team: "Leones de Ponce", g: 29, pts: 415, reb: 131, ast: 128, fg2m: 98, fg2a: 204, fg3m: 42, fg3a: 114, ftm: 93, fta: 111 },
      { year: 2002, team: "Leones de Ponce", g: 28, pts: 427, reb: 115, ast: 144, fg2m: 88, fg2a: 178, fg3m: 57, fg3a: 133, ftm: 80, fta: 101 },
      { year: 2001, team: "Leones de Ponce", g: 25, pts: 341, reb: 101, ast: 138, fg2m: 71, fg2a: 165, fg3m: 43, fg3a: 106, ftm: 70, fta: 81 },
      { year: 2000, team: "Leones de Ponce", g: 18, pts: 195, reb: 54, ast: 75, fg2m: 48, fg2a: 94, fg3m: 12, fg3a: 33, ftm: 63, fta: 76 },
      { year: 1998, team: "Leones de Ponce", g: 30, pts: 475, reb: 151, ast: 213, fg2m: 147, fg2a: 255, fg3m: 23, fg3a: 53, ftm: 112, fta: 134 },
      { year: 1997, team: "Leones de Ponce", g: 28, pts: 472, reb: 146, ast: 191, fg2m: 113, fg2a: 219, fg3m: 32, fg3a: 78, ftm: 150, fta: 166 },
      { year: 1996, team: "Leones de Ponce", g: 33, pts: 504, reb: 158, ast: 224, fg2m: 157, fg2a: 301, fg3m: 24, fg3a: 70, ftm: 118, fta: 146 },
      { year: 1995, team: "Leones de Ponce", g: 16, pts: 268, reb: 59, ast: 115, fg2m: 81, fg2a: 163, fg3m: 15, fg3a: 45, ftm: 61, fta: 79 },
      { year: 1994, team: "Leones de Ponce", g: 26, pts: 384, reb: 104, ast: 161, fg2m: 100, fg2a: 186, fg3m: 36, fg3a: 97, ftm: 76, fta: 94 },
      { year: 1993, team: "Leones de Ponce", g: 34, pts: 617, reb: 154, ast: 179, fg2m: 158, fg2a: 295, fg3m: 43, fg3a: 88, ftm: 172, fta: 192 },
      { year: 1992, team: "Leones de Ponce", g: 21, pts: 329, reb: 92, ast: 149, fg2m: 88, fg2a: 186, fg3m: 22, fg3a: 54, ftm: 87, fta: 96 },
      { year: 1991, team: "Leones de Ponce", g: 30, pts: 419, reb: 129, ast: 190, fg2m: 125, fg2a: 243, fg3m: 38, fg3a: 72, ftm: 55, fta: 74 },
      { year: 1990, team: "Leones de Ponce", g: 24, pts: 286, reb: 79, ast: 216, fg2m: 100, fg2a: 194, fg3m: 11, fg3a: 35, ftm: 53, fta: 77 },
      { year: 1989, team: "Leones de Ponce", g: 30, pts: 377, reb: 83, ast: 176, fg2m: 133, fg2a: 215, fg3m: 20, fg3a: 47, ftm: 51, fta: 66 },
      { year: 1988, team: "Leones de Ponce", g: 30, pts: 183, reb: 31, ast: 52, fg2m: 63, fg2a: 111, fg3m: 8, fg3a: 25, ftm: 33, fta: 43 },
      { year: 1987, team: "Leones de Ponce", g: 19, pts: 87, reb: 15, ast: 19, fg2m: 27, fg2a: 52, fg3m: 4, fg3a: 8, ftm: 21, fta: 26 },
    ],
  },
];
