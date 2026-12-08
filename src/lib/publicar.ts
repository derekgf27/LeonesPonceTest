/**
 * Panel (/publicar) sessions, staff accounts and activity log.
 *
 * Accounts and log entries are Sanity documents whose _id contains a dot
 * ("panel.user.*", "panel.log.*"): Sanity never serves those on the public API,
 * only with the server's token. Passwords are stored as salted scrypt hashes.
 * PUBLICAR_SECRET is the master key: it signs sessions and, with an empty email,
 * logs in as the built-in administrator (first setup / recovery).
 */
import { randomBytes } from "node:crypto";
import { createClient, type SanityClient } from "@sanity/client";
import { cookies } from "next/headers";
import { normalizeEmail, signSession, verifySession } from "@/lib/panel/auth-core";
import { apiVersion, dataset, projectId } from "@/sanity/env";

export const PUBLICAR_COOKIE = "leones_publicar";
const SESSION_DAYS = 14;
export const MASTER_ID = "master";

export type PanelRole = "admin" | "editor";
export type PanelUser = {
  id: string;
  name: string;
  email: string | null;
  role: PanelRole;
  /** Signed in with a temporary password set by an admin: must choose their own before using the Panel. */
  mustChangePassword?: boolean;
};

export function getPublicarSecret() {
  return process.env.PUBLICAR_SECRET || process.env.SANITY_REVALIDATE_SECRET || "";
}

export function getWriteClient(): SanityClient | null {
  const token = process.env.SANITY_WRITE_TOKEN;
  if (!projectId || !token) return null;
  // "raw" perspective: staff must see drafts ("drafts.*") next to published docs.
  return createClient({ projectId, dataset, apiVersion, token, useCdn: false, perspective: "raw" });
}

export function slugify(input: string) {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);
}

const MASTER_USER: PanelUser = { id: MASTER_ID, name: "Administrador (clave maestra)", email: null, role: "admin" };

type UserDoc = {
  _id: string;
  name: string;
  email: string;
  role: PanelRole;
  active: boolean;
  passwordHash: string;
  mustChangePassword?: boolean;
};

export async function findUserByEmail(email: string): Promise<UserDoc | null> {
  const client = getWriteClient();
  if (!client) return null;
  return client.fetch<UserDoc | null>(`*[_type == "panelUser" && email == $email][0]`, { email: normalizeEmail(email) });
}

/** The signed-in staff member, or null. Accounts are re-checked on every request, so removing one takes effect at once. */
export async function getPanelUser(): Promise<PanelUser | null> {
  const key = getPublicarSecret();
  const claims = verifySession((await cookies()).get(PUBLICAR_COOKIE)?.value, key, Date.now());
  if (!claims) return null;
  if (claims.uid === MASTER_ID) return MASTER_USER;
  const client = getWriteClient();
  if (!client) return null;
  const doc = await client.fetch<UserDoc | null>(`*[_id == $id && _type == "panelUser"][0]`, { id: claims.uid });
  if (!doc || !doc.active) return null;
  return {
    id: doc._id,
    name: doc.name,
    email: doc.email,
    role: doc.role === "admin" ? "admin" : "editor",
    mustChangePassword: doc.mustChangePassword === true,
  };
}

export async function startSession(uid: string) {
  const exp = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  (await cookies()).set(PUBLICAR_COOKIE, signSession({ uid, exp }, getPublicarSecret()), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function endSession() {
  (await cookies()).set(PUBLICAR_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
}

export function newPrivateId(kind: "user" | "log" | "inquiry") {
  return `panel.${kind}.${Date.now().toString(36)}${randomBytes(4).toString("hex")}`;
}

/** Append-only activity log ("who changed what"). Never blocks the action it records. */
export async function logActivity(user: PanelUser, action: string, target?: string) {
  const client = getWriteClient();
  if (!client) return;
  await client
    .create({
      _id: newPrivateId("log"),
      _type: "panelLog",
      at: new Date().toISOString(),
      userId: user.id,
      userName: user.name,
      action,
      ...(target ? { target } : {}),
    })
    .catch(() => {});
}
