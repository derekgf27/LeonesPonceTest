const TZ = "America/Puerto_Rico";

/** Collapse Intl NBSP / narrow spaces so SSR and client markup match. */
function normalizeIntl(value: string) {
  return value.replace(/[\u00a0\u202f\u2009\u2007]/g, " ");
}

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }) {
  return normalizeIntl(new Intl.DateTimeFormat("es-PR", { timeZone: TZ, ...opts }).format(new Date(iso)));
}



export const CATEGORY_LABEL: Record<string, string> = {
  fichajes: "Fichajes",
  juegos: "Juegos",
  comunicados: "Comunicados",
  comunidad: "Comunidad",
};
