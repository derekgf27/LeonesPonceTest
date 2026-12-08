/**
 * Panel (/publicar) sessions, staff accounts and activity log.
 *
 * Accounts and log entries are Sanity documents whose _id contains a dot
 * ("panel.user.*", "panel.log.*"): Sanity never serves those on the public API,
 * only with the server's token. Passwords are stored as salted scrypt hashes.
 * PUBLICAR_SECRET is the master key: it signs sessions and, with an empty email,
 * logs in as the built-in administrator. That login only works for first setup
 * (no active admin account yet) or when PUBLICAR_MASTER_RECOVERY=1 is set on the server,
 * and only with a long key (32+ characters).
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

/** No fallback: without PUBLICAR_SECRET nobody can sign in (it used to borrow the webhook secret). */
export function getPublicarSecret() {
  return process.env.PUBLICAR_SECRET ?? "";
}

const MASTER_KEY_MIN_LENGTH = 32;

/** Whether the master-key login is allowed right now: long key, and first setup or explicit recovery. */
export async function masterKeyUsable(): Promise<boolean> {
  if (getPublicarSecret().length < MASTER_KEY_MIN_LENGTH) return false;
  if (process.env.PUBLICAR_MASTER_RECOVERY === "1") return true;
  const client = getWriteClient();
  if (!client) return false;
  const admins = await client.fetch<number>(`count(*[_type == "panelUser" && role == "admin" && active != false])`);
  return admins === 0;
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
  sessionVersion?: number;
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
  // Master sessions end as soon as an admin account exists (unless recovery is switched on).
  if (claims.uid === MASTER_ID) return (await masterKeyUsable()) ? MASTER_USER : null;
  const client = getWriteClient();
  if (!client) return null;
  const doc = await client.fetch<UserDoc | null>(`*[_id == $id && _type == "panelUser"][0]`, { id: claims.uid });
  if (!doc || !doc.active) return null;
  // Signing out, a password change or an admin's change ends older sessions on every device.
  if ((claims.v ?? 0) !== (doc.sessionVersion ?? 0)) return null;
  return {
    id: doc._id,
    name: doc.name,
    email: doc.email,
    role: doc.role === "admin" ? "admin" : "editor",
    mustChangePassword: doc.mustChangePassword === true,
  };
}

export async function startSession(uid: string, v = 0) {
  const exp = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  (await cookies()).set(PUBLICAR_COOKIE, signSession({ uid, exp, v }, getPublicarSecret()), {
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

/** Ends every existing session of an account; returns the new version (to keep the current person signed in). */
export async function bumpSessions(id: string): Promise<number> {
  const client = getWriteClient();
  if (!client || id === MASTER_ID) return 0;
  const doc = await client.patch(id).setIfMissing({ sessionVersion: 0 }).inc({ sessionVersion: 1 }).commit<{ sessionVersion?: number }>();
  return doc.sessionVersion ?? 0;
}

export function newPrivateId(kind: "user" | "log" | "inquiry") {
  return `panel.${kind}.${Date.now().toString(36)}${randomBytes(4).toString("hex")}`;
}

/**
 * Entries kept in the activity log. Older ones are deleted so the log can't grow toward Sanity's document
 * limit (10k on the Free plan). The Actividad section shows the latest 100.
 */
export const ACTIVITY_LOG_KEEP = 500;

/** Activity log ("who changed what"), trimmed to the newest ACTIVITY_LOG_KEEP. Never blocks the action it records. */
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
  await trimActivityLog().catch(() => {});
}

/** Deletes log entries beyond the newest ACTIVITY_LOG_KEEP (at most 200 per call, so one call stays small). */
export async function trimActivityLog(keep = ACTIVITY_LOG_KEEP) {
  const client = getWriteClient();
  if (!client) return 0;
  const old = await client.fetch<string[]>(
    `*[_type == "panelLog"] | order(at desc)[$keep...$end]._id`,
    { keep, end: keep + 200 },
  );
  if (old.length === 0) return 0;
  const tx = client.transaction();
  for (const id of old) tx.delete(id);
  await tx.commit({ visibility: "async" });
  return old.length;
}
