// Creates a Panel (/publicar) administrator account, for first setup before any staff accounts exist.
// After that, admins create accounts in the Panel itself (Usuarios), which is the normal way.
//
// The account gets a random temporary password, written ONLY to the file given with --out (never printed).
// Sign in with it, then change it right away in the Panel (Mi cuenta), and delete the file.
//
// Usage:
//   npm run panel:admin -- --name "Nombre" --email persona@ejemplo.com --out ruta/al/archivo.txt
//
// Requires NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET and SANITY_WRITE_TOKEN in .env.local.

import { createClient } from "@sanity/client";
import { randomBytes } from "node:crypto";
import { existsSync, writeFileSync } from "node:fs";
import { hashPassword, normalizeEmail, passwordProblem } from "../src/lib/panel/auth-core.ts";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

const arg = (name: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1]?.trim() : undefined;
};
const name = arg("name");
const email = normalizeEmail(arg("email") ?? "");
const out = arg("out");
if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !out) {
  console.error('Usage: npm run panel:admin -- --name "Nombre" --email persona@ejemplo.com --out archivo.txt');
  process.exit(1);
}
if (existsSync(out)) {
  console.error(`${out} already exists; choose another file so nothing is overwritten.`);
  process.exit(1);
}

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";
const token = process.env.SANITY_WRITE_TOKEN;
if (!projectId || !token) {
  console.error("Missing NEXT_PUBLIC_SANITY_PROJECT_ID or SANITY_WRITE_TOKEN in .env.local.");
  process.exit(1);
}
const client = createClient({ projectId, dataset, token, apiVersion: "2026-11-01", useCdn: false, perspective: "raw" });

const existing = await client.fetch<string | null>(`*[_type == "panelUser" && email == $email][0]._id`, { email });
if (existing) {
  console.error(`An account with ${email} already exists. Reset its password in the Panel (Usuarios) instead.`);
  process.exit(1);
}

// 18 random characters, easy to type (no look-alikes such as 0/O or 1/l).
const ALPHABET = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const password = [...randomBytes(18)].map((b) => ALPHABET[b % ALPHABET.length]).join("");
const problem = passwordProblem(password);
if (problem) throw new Error(problem);

const id = `panel.user.${Date.now().toString(36)}${randomBytes(4).toString("hex")}`;
await client.create({
  _id: id,
  _type: "panelUser",
  name,
  email,
  role: "admin",
  active: true,
  passwordHash: hashPassword(password),
  createdAt: new Date().toISOString(),
});
await client.create({
  _id: `panel.log.${Date.now().toString(36)}${randomBytes(4).toString("hex")}`,
  _type: "panelLog",
  at: new Date().toISOString(),
  userId: "script",
  userName: "Configuración inicial",
  action: "Creó cuenta",
  target: `${name} (administrador)`,
});

writeFileSync(
  out,
  [
    "Panel de los Leones: cuenta de administrador",
    `Dirección: /publicar`,
    `Email: ${email}`,
    `Contraseña temporal: ${password}`,
    "",
    "Entra, cambia la contraseña en el Panel (Mi cuenta) y borra este archivo.",
    "",
  ].join("\n"),
  { flag: "wx" },
);
console.log(`Admin account created for ${name} <${email}>. Temporary password saved to ${out} (not shown here).`);
