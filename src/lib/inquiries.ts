/**
 * Requests from the site's forms: "¿Quieres ser auspiciador?" (/auspiciadores) and
 * "¿Te interesa ser abonado?" (/boletos). Saved privately in Sanity (panel.inquiry.*), listed in the
 * Panel under Solicitudes, and emailed to staff when an email service is set up.
 * This file has no server-only code, so the form can share the interest list and limits.
 */

export type InquiryKind = "sponsor" | "season";
export type InquiryStatus = "nuevo" | "contactado" | "cerrado";

/** What a company can sponsor, from the 2027 sponsorship deck (no prices on the site). */
export const SPONSOR_INTERESTS = [
  { key: "uniformes", es: "Uniformes", en: "Uniforms" },
  { key: "tv", es: "Leones TV y transmisiones", en: "Leones TV and broadcasts" },
  { key: "cancha", es: "Rótulos en cancha (LED y fascia)", en: "Court signage (LED and fascia)" },
  { key: "asientos", es: "Asientos y sillas del banco", en: "Seat covers and bench chairs" },
  { key: "ropa", es: "Ropa de entrenadores y calentamiento", en: "Coaches' gear and shooting shirts" },
  { key: "noches", es: "Noches temáticas y música", en: "Theme nights and music" },
  { key: "digital", es: "Redes y anuncios digitales", en: "Social media and digital ads" },
  { key: "comunidad", es: "Iniciativas comunitarias", en: "Community initiatives" },
  { key: "otro", es: "Otro / a la medida", en: "Other / custom" },
] as const;

export type SponsorInterest = (typeof SPONSOR_INTERESTS)[number]["key"];

export const LIMITS = { name: 120, company: 120, email: 160, phone: 40, message: 2000, seatsMax: 40 } as const;

export type Inquiry = {
  kind: InquiryKind;
  name: string;
  email: string;
  phone: string | null;
  message: string | null;
  locale: "es" | "en";
  /** Sponsors only. */
  company?: string;
  interests?: SponsorInterest[];
  wantsDeck?: boolean;
  /** Season tickets only. */
  seats?: number;
};

export type InquiryError = "name" | "email" | "company" | "seats" | "kind";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Trimmed, single-spaced (except the message, which keeps line breaks), cut to a maximum length. */
const clean = (v: FormDataEntryValue | null, max: number, multiline = false) => {
  const s = String(v ?? "").replace(/\r\n?/g, "\n");
  return (multiline ? s.replace(/[^\S\n]+/g, " ").replace(/\n{3,}/g, "\n\n") : s.replace(/\s+/g, " ")).trim().slice(0, max);
};

/** Reads and checks a submitted form. Returns the first problem, field by field, in the order the form shows them. */
export function parseInquiry(form: FormData): { ok: true; inquiry: Inquiry } | { ok: false; error: InquiryError } {
  const kind = form.get("kind");
  if (kind !== "sponsor" && kind !== "season") return { ok: false, error: "kind" };
  const name = clean(form.get("name"), LIMITS.name);
  if (!name) return { ok: false, error: "name" };
  const company = clean(form.get("company"), LIMITS.company);
  if (kind === "sponsor" && !company) return { ok: false, error: "company" };
  const email = clean(form.get("email"), LIMITS.email).toLowerCase();
  if (!EMAIL.test(email)) return { ok: false, error: "email" };
  const phone = clean(form.get("phone"), LIMITS.phone) || null;
  const message = clean(form.get("message"), LIMITS.message, true) || null;
  const locale = form.get("locale") === "en" ? "en" : "es";
  const base = { kind, name, email, phone, message, locale } as const;

  if (kind === "season") {
    const seats = Number(form.get("seats"));
    if (!Number.isInteger(seats) || seats < 1 || seats > LIMITS.seatsMax) return { ok: false, error: "seats" };
    return { ok: true, inquiry: { ...base, seats } };
  }
  const allowed = new Set<string>(SPONSOR_INTERESTS.map((i) => i.key));
  const interests = [...new Set(form.getAll("interests").map(String))].filter((k): k is SponsorInterest => allowed.has(k));
  return { ok: true, inquiry: { ...base, company, interests, wantsDeck: form.get("wantsDeck") === "on" } };
}

/** Bots fill the hidden "website" field or submit within a couple of seconds of loading the form. */
export function looksAutomated(form: FormData, now: number) {
  if (String(form.get("website") ?? "").trim()) return true;
  const started = Number(form.get("started") || NaN);
  return !Number.isFinite(started) || started <= 0 || now - started < 2500;
}

/** Plain-text email for staff, in Spanish. */
export function inquiryEmail(i: Inquiry): { subject: string; text: string } {
  const interestLabels = (i.interests ?? []).map((k) => SPONSOR_INTERESTS.find((x) => x.key === k)?.es ?? k);
  const lines =
    i.kind === "sponsor"
      ? [
          `Nombre: ${i.name}`,
          `Empresa: ${i.company}`,
          `Email: ${i.email}`,
          `Teléfono: ${i.phone ?? "—"}`,
          `Le interesa: ${interestLabels.length ? interestLabels.join(", ") : "—"}`,
          `Pide la presentación 2027: ${i.wantsDeck ? "Sí" : "No"}`,
        ]
      : [`Nombre: ${i.name}`, `Email: ${i.email}`, `Teléfono: ${i.phone ?? "—"}`, `Asientos: ${i.seats}`];
  if (i.message) lines.push("", "Mensaje:", i.message);
  lines.push("", `Idioma del sitio: ${i.locale === "en" ? "inglés" : "español"}`, "Responde a este correo para escribirle directamente. También está en el Panel, en Solicitudes.");
  return {
    subject: i.kind === "sponsor" ? `Auspicio: ${i.company} (${i.name})` : `Abonado: ${i.name} (${i.seats} asiento${i.seats === 1 ? "" : "s"})`,
    text: lines.join("\n"),
  };
}
