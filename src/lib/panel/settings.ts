/**
 * The Panel's "Configuración" form: store switch, tickets link, contact details and social links.
 * Pure checks, so they can be tested; the action in app/publicar/actions.ts saves the result.
 */

export const SETTINGS_FIELDS = ["ticketsUrl", "contactEmail", "phone", "address", "facebook", "instagram", "x", "youtube"] as const;
export type SettingsField = (typeof SETTINGS_FIELDS)[number];

/** Links must be https and on the expected site: the tickets one is shown inside /boletos. */
const HOSTS: Partial<Record<SettingsField, { hosts: string[]; label: string }>> = {
  ticketsUrl: { hosts: ["ticketpluspr.com"], label: "El enlace de boletos debe ser de ticketpluspr.com." },
  facebook: { hosts: ["facebook.com"], label: "El enlace de Facebook debe ser de facebook.com." },
  instagram: { hosts: ["instagram.com"], label: "El enlace de Instagram debe ser de instagram.com." },
  x: { hosts: ["x.com", "twitter.com"], label: "El enlace de X debe ser de x.com." },
  youtube: { hosts: ["youtube.com"], label: "El enlace de YouTube debe ser de youtube.com." },
};

const LIMITS: Record<SettingsField, number> = {
  ticketsUrl: 500,
  contactEmail: 120,
  phone: 30,
  address: 200,
  facebook: 300,
  instagram: 300,
  x: 300,
  youtube: 300,
};

function onHost(raw: string, hosts: string[]): boolean {
  try {
    const u = new URL(raw);
    const host = u.hostname.toLowerCase();
    return u.protocol === "https:" && !u.username && !u.password && hosts.some((h) => host === h || host.endsWith(`.${h}`));
  } catch {
    return false;
  }
}

export type SettingsResult =
  | { error: string }
  | { storeOpen: boolean; set: Partial<Record<SettingsField, string>>; unset: SettingsField[] };

/** Reads and checks the form. An empty field is removed, and the site then uses its built-in value (none for the email). */
export function readSettingsForm(get: (name: string) => string | null, storeOpen: boolean): SettingsResult {
  const set: Partial<Record<SettingsField, string>> = {};
  const unset: SettingsField[] = [];
  for (const field of SETTINGS_FIELDS) {
    const value = (get(field) ?? "").replace(/\r\n/g, "\n").trim();
    if (!value) {
      unset.push(field);
      continue;
    }
    if (value.length > LIMITS[field]) return { error: "Uno de los campos es demasiado largo." };
    const rule = HOSTS[field];
    if (rule && !onHost(value, rule.hosts)) return { error: rule.label };
    if (field === "contactEmail" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return { error: "El email no es válido." };
    if (field === "phone" && !/^[\d\s()+.-]{7,}$/.test(value)) return { error: "El teléfono solo puede tener números, espacios y guiones." };
    set[field] = value;
  }
  return { storeOpen, set, unset };
}
