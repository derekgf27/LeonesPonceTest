/**
 * BSN writes arena names without accents ("Auditorio Juan Pachin Vicens"). This puts them back for the
 * names we know, word by word, so a name BSN changes slightly still gets fixed. Only for places:
 * players' names stay as BSN or the Panel wrote them.
 */
const ACCENTS: Record<string, string> = {
  Pachin: "Pachín",
  Vicens: "Vicéns",
  Ramirez: "Ramírez",
  Recreacion: "Recreación",
  Hernandez: "Hernández",
  Rodriguez: "Rodríguez",
  Ruben: "Rubén",
  Aubin: "Aubín",
};

const WORD = new RegExp(`\\b(${Object.keys(ACCENTS).join("|")})\\b`, "g");

export function fixPlaceName(name: string): string;
export function fixPlaceName(name: string | null): string | null;
export function fixPlaceName(name: string | null): string | null {
  return name == null ? null : name.replace(WORD, (w) => ACCENTS[w]);
}
