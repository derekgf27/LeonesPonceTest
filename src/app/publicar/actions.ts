"use server";

import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { youtubeIdFromUrl } from "@/lib/data";
import { hashPassword, normalizeEmail, passwordProblem, verifyPassword } from "@/lib/panel/auth-core";
import { parseScore, plainTextToBlocks, prLocalToIso } from "@/lib/panel/format";
import { getPanelPost } from "@/lib/panel/queries";
import { readSettingsForm } from "@/lib/panel/settings";
import { isPosition } from "@/lib/positions";
import { clientIp, createLimiter } from "@/lib/rate-limit";
import { isSitePath } from "@/lib/store";
import {
  bumpSessions,
  endSession,
  findUserByEmail,
  getPanelUser,
  getPublicarSecret,
  getWriteClient,
  logActivity,
  MASTER_ID,
  masterKeyUsable,
  newPrivateId,
  slugify,
  startSession,
  type PanelUser,
} from "@/lib/publicar";
import type { PostCategory } from "@/lib/types";

export type FormState = { error: string | null };

const CATEGORIES: PostCategory[] = ["fichajes", "juegos", "comunicados", "comunidad"];
const TIERS = ["principal", "oficial", "aliado"] as const;
type Client = NonNullable<ReturnType<typeof getWriteClient>>;

/** An error whose message is meant for staff; anything else is logged and shown as a generic message. */
class PanelError extends Error {}

const NOT_FOUND = "Ese elemento no existe o no se puede cambiar desde aquí.";

/**
 * Ids come from the form, so they are user input: every write first checks the document
 * is the kind this action is for (a player action can't touch settings, accounts, etc.).
 */
async function isType(client: Client, id: string, type: string): Promise<boolean> {
  if (!id) return false;
  return client.fetch<boolean>(`count(*[_id == $id && _type == $type]) > 0`, { id, type });
}

async function expectType(client: Client, id: string, type: string) {
  if (!(await isType(client, id, type))) throw new PanelError(NOT_FOUND);
}

const done = (section: string, message: string): never =>
  redirect(`/publicar?s=${section}&ok=${encodeURIComponent(message)}`);
const failed = (section: string, message: string): never =>
  redirect(`/publicar?s=${section}&err=${encodeURIComponent(message)}`);

function fail(e: unknown): FormState {
  if (e instanceof PanelError) return { error: e.message };
  // Sanity/network details stay in the server log, not on staff screens.
  console.error("[panel]", e);
  return { error: "Algo salió mal. Intenta de nuevo; si sigue pasando, avisa a un administrador." };
}

/** Every write goes through this: a signed-in, active account (admin when required) and a writable Sanity. */
async function writer({ admin = false, temporaryOk = false } = {}): Promise<{ client: Client; user: PanelUser }> {
  const user = await getPanelUser();
  if (!user) throw new PanelError("Tu sesión terminó. Vuelve a entrar.");
  // A temporary password (set by an admin) only lets the person choose their own.
  if (user.mustChangePassword && !temporaryOk) throw new PanelError("Primero crea tu propia contraseña.");
  if (admin && user.role !== "admin") throw new PanelError("Solo un administrador puede hacer esto.");
  const client = getWriteClient();
  if (!client) throw new PanelError("Falta SANITY_WRITE_TOKEN o el project ID de Sanity.");
  return { client, user };
}

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

/** The real file type from its first bytes (the browser's label can be anything). No SVG: it can carry scripts. */
function imageKind(bytes: Buffer): "image/jpeg" | "image/png" | "image/webp" | "image/gif" | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (bytes.length >= 12 && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  if (bytes.length >= 6 && /^GIF8[79]a$/.test(bytes.toString("ascii", 0, 6))) return "image/gif";
  return null;
}

async function uploadImage(client: Client, file: FormDataEntryValue | null) {
  if (!(file instanceof File) || file.size === 0) return null;
  if (file.size > MAX_IMAGE_BYTES) throw new PanelError("La foto pesa demasiado (máximo 8 MB).");
  const bytes = Buffer.from(await file.arrayBuffer());
  const kind = imageKind(bytes);
  if (!kind) throw new PanelError("La foto debe ser JPG, PNG, WebP o GIF.");
  const asset = await client.assets.upload("image", bytes, {
    filename: file.name || "foto.jpg",
    contentType: kind,
  });
  return { _type: "reference" as const, _ref: asset._id };
}

/** Copy of a fetched document without system fields, ready to write under another _id. */
function cleanDoc(doc: Record<string, unknown>) {
  const rest = { ...doc };
  for (const k of ["_id", "_rev", "_createdAt", "_updatedAt"]) delete rest[k];
  return rest;
}

const str = (form: FormData, key: string) => String(form.get(key) ?? "").trim();

/* ---------- session ---------- */

const sameSecret = (a: string, b: string) =>
  timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

/** Dummy hash so a login attempt for an unknown email costs the same time as a real one. */
const DUMMY_HASH = "scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";

/**
 * Failed sign-ins: 5 per IP and 5 per account (or the master key) every 15 minutes.
 * Checked before the slow password hash, so a flood of attempts can't tie up the server.
 */
const failedByIp = createLimiter({ max: 5, windowMs: 15 * 60_000 });
const failedByAccount = createLimiter({ max: 5, windowMs: 15 * 60_000 });
const TOO_MANY = { error: "Demasiados intentos fallidos. Espera 15 minutos e intenta de nuevo." };

export async function login(_prev: FormState, form: FormData): Promise<FormState> {
  const secret = getPublicarSecret();
  if (!secret) return { error: "Falta configurar PUBLICAR_SECRET en el servidor." };
  const email = normalizeEmail(str(form, "email"));
  const password = String(form.get("password") ?? "");
  const wrong = { error: email ? "Correo o contraseña incorrectos." : "Clave incorrecta." };

  const ipKey = `ip:${clientIp(await headers())}`;
  const accountKey = `account:${email || MASTER_ID}`;
  if (failedByIp.blocked(ipKey) || failedByAccount.blocked(accountKey)) return TOO_MANY;
  const failedAttempt = (result: FormState = wrong) => {
    failedByIp.hit(ipKey);
    failedByAccount.hit(accountKey);
    return result;
  };

  let user: PanelUser;
  let version = 0;
  if (!email) {
    // Master key: only for first setup (no admin account yet) or with PUBLICAR_MASTER_RECOVERY=1.
    if (!sameSecret(password, secret)) return failedAttempt();
    if (!(await masterKeyUsable())) {
      return { error: "La clave maestra está desactivada porque ya hay cuentas de administrador. Entra con tu correo." };
    }
    user = { id: MASTER_ID, name: "Administrador (clave maestra)", email: null, role: "admin" };
  } else {
    if (password.length > 200) return failedAttempt();
    const doc = await findUserByEmail(email);
    const ok = verifyPassword(password, doc?.passwordHash ?? DUMMY_HASH);
    if (!doc || !ok) return failedAttempt();
    if (!doc.active) return { error: "Esta cuenta está desactivada. Habla con un administrador." };
    user = { id: doc._id, name: doc.name, email: doc.email, role: doc.role === "admin" ? "admin" : "editor" };
    version = doc.sessionVersion ?? 0;
  }
  failedByAccount.reset(accountKey);
  await startSession(user.id, version);
  await logActivity(user, "Entró al panel");
  redirect("/publicar");
}

/** Signing out ends this account's sessions on every device. */
export async function logout() {
  const user = await getPanelUser();
  if (user) await bumpSessions(user.id).catch(() => {});
  await endSession();
  redirect("/publicar");
}

/* ---------- news (publish / draft) ---------- */

export async function savePost(_prev: FormState, form: FormData): Promise<FormState> {
  const id = str(form, "id");
  const intent = form.get("intent") === "draft" ? "draft" : "publish";
  const title = str(form, "title");
  const excerpt = str(form, "excerpt");
  const text = String(form.get("text") ?? "");
  const originalText = String(form.get("originalText") ?? "");
  const category = str(form, "category") as PostCategory;
  const publishedAt = prLocalToIso(str(form, "publishedAt"));
  const featured = form.get("featured") === "on";
  const alt = str(form, "alt");

  if (!title) return { error: "El título es obligatorio." };
  if (!CATEGORIES.includes(category)) return { error: "Escoge una categoría." };
  if (!publishedAt) return { error: "La fecha no es válida." };

  let slug = "";
  let base = id;
  try {
    const { client, user } = await writer();
    const image = await uploadImage(client, form.get("image"));
    const existing = id ? await getPanelPost(id) : null;
    if (id && !existing) return { error: "Esa noticia ya no existe." };
    const hasPhoto = Boolean(image || existing?.imageUrl);
    if (intent === "publish" && !hasPhoto) return { error: "La foto principal es obligatoria para publicar." };

    const set: Record<string, unknown> = { title, category, publishedAt, featured };
    const unset: string[] = [];
    if (excerpt) set.excerpt = excerpt;
    else unset.push("excerpt");
    if (image) {
      set.mainImage = { _type: "image", asset: image, alt: alt || title };
      unset.push("legacyImageUrl");
    } else if (existing?.hasMainImage) {
      // Imported posts keep their photo as a WordPress URL: only touch alt on real Sanity images.
      set["mainImage.alt"] = alt || title;
    }
    const textChanged = text.trim() !== originalText.trim();
    if (!existing || textChanged) {
      const blocks = plainTextToBlocks(text.trim() || excerpt);
      if (blocks.length) set.body = blocks;
      else unset.push("body");
      if (existing) unset.push("legacyHtml");
    }

    if (!existing) {
      base = randomUUID();
      slug = slugify(title) || `noticia-${Date.now()}`;
      const taken = await client.fetch<string | null>(`*[_type == "post" && slug.current == $slug][0]._id`, { slug });
      if (taken) slug = `${slug}-${Date.now().toString(36)}`;
      await client.create({ _type: "post", slug: { _type: "slug", current: slug }, ...set, _id: intent === "draft" ? `drafts.${base}` : base });
    } else {
      slug = existing.slug;
      base = existing.id;
      const draftId = `drafts.${base}`;
      const [pub, draft] = await Promise.all([client.getDocument(base), client.getDocument(draftId)]);
      if (intent === "draft") {
        if (!draft) await client.createIfNotExists({ ...cleanDoc((pub ?? {}) as Record<string, unknown>), _id: draftId, _type: "post" });
        await client.patch(draftId).set(set).unset(unset).commit();
      } else {
        const tx = client.transaction();
        if (draft) tx.createOrReplace({ ...cleanDoc(draft as Record<string, unknown>), _id: base, _type: "post" });
        tx.patch(base, (p) => p.set(set).unset(unset));
        if (draft) tx.delete(draftId);
        await tx.commit();
      }
    }
    await logActivity(
      user,
      intent === "draft" ? "Guardó borrador de noticia" : existing?.status === "draft" || !existing ? "Publicó noticia" : "Publicó cambios en noticia",
      title,
    );
  } catch (e) {
    return fail(e);
  }
  if (intent === "publish") {
    updateTag("post");
    updateTag(`post:${slug}`);
    return done("noticias", id ? "Noticia publicada con los cambios." : "Noticia publicada.");
  }
  redirect(
    `/publicar?s=noticias&edit=${encodeURIComponent(base)}&ok=${encodeURIComponent("Borrador guardado. No se ve en el sitio hasta que lo publiques.")}`,
  );
}

export async function discardDraft(form: FormData) {
  const id = str(form, "id");
  const { client, user } = await writer();
  if (!(await isType(client, `drafts.${id}`, "post"))) failed("noticias", NOT_FOUND);
  const title = await client.fetch<string | null>(`*[_id == $id][0].title`, { id: `drafts.${id}` });
  await client.delete(`drafts.${id}`);
  await logActivity(user, "Descartó borrador de noticia", title ?? undefined);
  return done("noticias", "Borrador descartado.");
}

export async function deletePost(form: FormData) {
  const id = str(form, "id");
  const { client, user } = await writer();
  const post = await client.fetch<{ title: string; slug: string } | null>(
    `*[_type == "post" && _id in [$id, $draft]][0]{ title, "slug": slug.current }`,
    { id, draft: `drafts.${id}` },
  );
  if (!post || id.startsWith("drafts.")) failed("noticias", NOT_FOUND);
  await client.transaction().delete(id).delete(`drafts.${id}`).commit();
  await logActivity(user, "Borró noticia", post?.title);
  updateTag("post");
  if (post?.slug) updateTag(`post:${post.slug}`);
  return done("noticias", "Noticia borrada.");
}

/* ---------- games ---------- */

export async function saveGame(_prev: FormState, form: FormData): Promise<FormState> {
  const id = str(form, "id");
  const opponentId = str(form, "opponentId");
  const date = prLocalToIso(str(form, "date"));
  const home = form.get("home") === "home";
  const leonesScore = parseScore(form.get("leonesScore"));
  const opponentScore = parseScore(form.get("opponentScore"));

  if (!opponentId) return { error: "Escoge el equipo rival." };
  if (!date) return { error: "La fecha y hora no son válidas." };
  if (Number.isNaN(leonesScore) || Number.isNaN(opponentScore)) return { error: "Los puntos deben ser números enteros." };
  if ((leonesScore == null) !== (opponentScore == null)) return { error: "Escribe ambos marcadores, o deja los dos vacíos." };

  try {
    const { client, user } = await writer({ admin: true });
    if (id) await expectType(client, id, "game");
    await expectType(client, opponentId, "team");
    const set: Record<string, unknown> = { opponent: { _type: "reference", _ref: opponentId }, date, home };
    const unset: string[] = [];
    const optional = { venue: str(form, "venue"), phase: str(form, "phase"), broadcast: str(form, "broadcast"), leonesScore, opponentScore };
    for (const [k, v] of Object.entries(optional)) {
      if (v === "" || v == null) unset.push(k);
      else set[k] = v;
    }
    if (id) await client.patch(id).set(set).unset(unset).commit();
    else await client.create({ _type: "game", ...set });
    const opp = await client.fetch<string | null>(`*[_id == $id][0].name`, { id: opponentId });
    const label = `${home ? "vs" : "@"} ${opp ?? "?"}${leonesScore != null ? ` ${leonesScore}–${opponentScore}` : ""}`;
    await logActivity(user, leonesScore != null ? "Puso marcador" : id ? "Editó juego" : "Añadió juego", label);
  } catch (e) {
    return fail(e);
  }
  updateTag("game");
  updateTag("siteSettings");
  return done("juegos", id ? "Juego actualizado." : "Juego añadido.");
}

export async function deleteGame(form: FormData) {
  const id = str(form, "id");
  const { client, user } = await writer({ admin: true });
  if (!(await isType(client, id, "game"))) failed("juegos", NOT_FOUND);
  const label = await client.fetch<string | null>(`*[_id == $id][0].opponent->name`, { id });
  const pinned = await client.fetch<string | null>(`*[_id == "siteSettings"][0].nextGame._ref`);
  if (pinned === id) await client.patch("siteSettings").unset(["nextGame"]).commit();
  await client.delete(id);
  await logActivity(user, "Borró juego", label ?? undefined);
  updateTag("game");
  updateTag("siteSettings");
  return done("juegos", "Juego borrado.");
}

export async function setNextGame(_prev: FormState, form: FormData): Promise<FormState> {
  const gameId = str(form, "nextGameId");
  try {
    const { client, user } = await writer({ admin: true });
    if (gameId) await expectType(client, gameId, "game");
    await client.createIfNotExists({ _id: "siteSettings", _type: "siteSettings" });
    const patch = client.patch("siteSettings");
    await (gameId ? patch.set({ nextGame: { _type: "reference", _ref: gameId } }) : patch.unset(["nextGame"])).commit();
    const label = gameId ? await client.fetch<string | null>(`*[_id == $id][0].opponent->name`, { id: gameId }) : "Automático";
    await logActivity(user, "Cambió el próximo juego", label ?? undefined);
  } catch (e) {
    return fail(e);
  }
  updateTag("siteSettings");
  return done("juegos", "Próximo juego actualizado.");
}

/* ---------- standings ---------- */

export async function saveStandings(_prev: FormState, form: FormData): Promise<FormState> {
  const tableId = str(form, "tableId");
  let rows: { teamId: string; w: string; l: string; diff: string }[];
  try {
    rows = JSON.parse(String(form.get("rows") ?? "[]"));
  } catch {
    return { error: "No se pudo leer la tabla." };
  }
  const clean: { _key: string; _type: "standingsRow"; team: { _type: "reference"; _ref: string }; w: number; l: number; diff: number }[] = [];
  const seen = new Set<string>();
  for (const [i, r] of rows.entries()) {
    if (!r.teamId) return { error: `Escoge el equipo de la fila ${i + 1}.` };
    if (seen.has(r.teamId)) return { error: "Hay un equipo repetido en la tabla." };
    seen.add(r.teamId);
    const w = Number(r.w);
    const l = Number(r.l);
    const diff = Number(r.diff || 0);
    if (![w, l].every((n) => Number.isInteger(n) && n >= 0) || !Number.isInteger(diff)) {
      return { error: `Revisa los números de la fila ${i + 1}: G y P enteros desde 0, Dif entero.` };
    }
    clean.push({ _key: `r${i}${randomUUID().slice(0, 6)}`, _type: "standingsRow", team: { _type: "reference", _ref: r.teamId }, w, l, diff });
  }
  try {
    const { client, user } = await writer({ admin: true });
    await expectType(client, tableId, "standingsTable");
    for (const row of clean) await expectType(client, row.team._ref, "team");
    const name = await client.fetch<string | null>(`*[_id == $id][0].name`, { id: tableId });
    if (!name) return { error: "Esa tabla ya no existe." };
    await client.patch(tableId).set({ rows: clean }).commit();
    await logActivity(user, "Actualizó posiciones", name);
  } catch (e) {
    return fail(e);
  }
  updateTag("standingsTable");
  return done("posiciones", "Posiciones actualizadas.");
}

/* ---------- roster ---------- */

export async function savePlayer(_prev: FormState, form: FormData): Promise<FormState> {
  const id = str(form, "id");
  const name = str(form, "name");
  const numberRaw = str(form, "number");
  const number = numberRaw === "" ? null : Number(numberRaw);
  // "00" is its own jersey number: saved as 0 with the doubleZero flag.
  const doubleZero = numberRaw === "00";
  const birthDate = str(form, "birthDate");
  const position = str(form, "position");
  if (!name) return { error: "El nombre es obligatorio." };
  if (number != null && (!Number.isInteger(number) || number < 0 || number > 99)) return { error: "El número debe ser un entero del 0 al 99." };
  if (position && !isPosition(position)) return { error: "Escoge una posición de la lista." };
  if (birthDate && !/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) return { error: "La fecha de nacimiento no es válida." };

  try {
    const { client, user } = await writer();
    if (id) await expectType(client, id, "player");
    const photo = await uploadImage(client, form.get("photo"));
    const set: Record<string, unknown> = {
      name,
      isImport: form.get("isImport") === "on",
      active: form.get("active") === "on",
      doubleZero,
    };
    const unset: string[] = [];
    const optional: Record<string, unknown> = {
      number,
      position,
      height: str(form, "height"),
      weight: str(form, "weight"),
      birthDate,
      hometown: str(form, "hometown"),
      nationality: str(form, "nationality"),
    };
    for (const [k, v] of Object.entries(optional)) {
      if (v === "" || v == null) unset.push(k);
      else set[k] = v;
    }
    if (photo) set.photo = { _type: "image", asset: photo, alt: name };
    if (id) {
      await client.patch(id).set(set).unset(unset).commit();
    } else {
      let slug = slugify(name) || `jugador-${Date.now()}`;
      const taken = await client.fetch<string | null>(`*[_type == "player" && slug.current == $slug][0]._id`, { slug });
      if (taken) slug = `${slug}-${Date.now().toString(36)}`;
      await client.create({ _type: "player", slug: { _type: "slug", current: slug }, ...set });
    }
    await logActivity(user, id ? "Editó jugador" : "Añadió jugador", name);
  } catch (e) {
    return fail(e);
  }
  updateTag("player");
  return done("plantel", id ? "Jugador actualizado." : "Jugador añadido.");
}

export async function deletePlayer(form: FormData) {
  const id = str(form, "id");
  const { client, user } = await writer();
  if (!(await isType(client, id, "player"))) failed("plantel", NOT_FOUND);
  const name = await client.fetch<string | null>(`*[_id == $id][0].name`, { id });
  const refs = await client.fetch<number>(`count(*[references($id)])`, { id });
  if (refs > 0) {
    failed("plantel", `${name ?? "Este jugador"} aparece en ${refs} noticia(s), así que no se puede borrar. Desmárcalo de "En el roster" para retirarlo.`);
  }
  await client.delete(id);
  await logActivity(user, "Borró jugador", name ?? undefined);
  updateTag("player");
  return done("plantel", "Jugador borrado.");
}

/* ---------- sponsors ---------- */

export async function saveSponsor(_prev: FormState, form: FormData): Promise<FormState> {
  const id = str(form, "id");
  const name = str(form, "name");
  const tier = str(form, "tier");
  const url = str(form, "url");
  const orderRaw = str(form, "order");
  const order = orderRaw === "" ? null : Number(orderRaw);
  if (!name) return { error: "El nombre es obligatorio." };
  if (!(TIERS as readonly string[]).includes(tier)) return { error: "Escoge el nivel del auspiciador." };
  if (url && !/^https:\/\/[^\s]+$/.test(url)) return { error: "El enlace debe empezar con https://" };
  if (order != null && !Number.isInteger(order)) return { error: "El orden debe ser un número entero." };

  try {
    const { client, user } = await writer({ admin: true });
    if (id) await expectType(client, id, "sponsor");
    const logo = await uploadImage(client, form.get("logo"));
    if (!id && !logo) return { error: "El logo es obligatorio para un auspiciador nuevo." };
    const set: Record<string, unknown> = { name, tier, active: form.get("active") === "on" };
    const unset: string[] = [];
    for (const [k, v] of Object.entries({ url, order })) {
      if (v === "" || v == null) unset.push(k);
      else set[k] = v;
    }
    if (logo) {
      set.logo = { _type: "image", asset: logo };
      unset.push("legacyLogoUrl");
    }
    if (id) await client.patch(id).set(set).unset(unset).commit();
    else await client.create({ _type: "sponsor", ...set });
    await logActivity(user, id ? "Editó auspiciador" : "Añadió auspiciador", name);
  } catch (e) {
    return fail(e);
  }
  updateTag("sponsor");
  return done("auspiciadores", id ? "Auspiciador actualizado." : "Auspiciador añadido.");
}

export async function deleteSponsor(form: FormData) {
  const id = str(form, "id");
  const { client, user } = await writer({ admin: true });
  if (!(await isType(client, id, "sponsor"))) failed("auspiciadores", NOT_FOUND);
  const name = await client.fetch<string | null>(`*[_id == $id][0].name`, { id });
  await client.delete(id);
  await logActivity(user, "Borró auspiciador", name ?? undefined);
  updateTag("sponsor");
  return done("auspiciadores", "Auspiciador borrado.");
}

/* ---------- historia (admins): banners photo ---------- */

export async function saveBannersPhoto(_prev: FormState, form: FormData): Promise<FormState> {
  const remove = form.get("remove") === "on";
  try {
    const { client, user } = await writer({ admin: true });
    const photo = remove ? null : await uploadImage(client, form.get("photo"));
    if (!remove && !photo) return { error: "Escoge una foto, o marca “Quitar la foto”." };
    await client.createIfNotExists({ _id: "history", _type: "history" });
    const patch = client.patch("history");
    await (photo ? patch.set({ bannersPhoto: { _type: "image", asset: photo } }) : patch.unset(["bannersPhoto"])).commit();
    await logActivity(user, photo ? "Cambió la foto de las banderas" : "Quitó la foto de las banderas");
  } catch (e) {
    return fail(e);
  }
  updateTag("history");
  return done("historia", remove ? "Foto de las banderas quitada." : "Foto de las banderas actualizada.");
}

/* ---------- announcement ---------- */

export async function saveAnnouncement(_prev: FormState, form: FormData): Promise<FormState> {
  const enabled = form.get("enabled") === "on";
  const text = str(form, "text");
  const href = str(form, "href");
  if (enabled && !text) return { error: "Escribe el texto del anuncio, o desactívalo." };
  if (href && !isSitePath(href)) return { error: "El enlace debe ser una página del sitio, por ejemplo /tienda o /boletos." };
  try {
    const { client, user } = await writer();
    await client.createIfNotExists({ _id: "siteSettings", _type: "siteSettings" });
    const patch = client.patch("siteSettings");
    await (enabled ? patch.set({ announcement: { text, ...(href ? { href } : {}) } }) : patch.unset(["announcement"])).commit();
    await logActivity(user, enabled ? "Cambió el anuncio" : "Desactivó el anuncio", enabled ? text : undefined);
  } catch (e) {
    return fail(e);
  }
  updateTag("siteSettings");
  return done("anuncio", enabled ? "Anuncio actualizado." : "Anuncio desactivado.");
}

/* ---------- site settings (admins) ---------- */

export async function saveSiteSettings(_prev: FormState, form: FormData): Promise<FormState> {
  const parsed = readSettingsForm((name) => {
    const v = form.get(name);
    return typeof v === "string" ? v : null;
  }, form.get("storeOpen") === "on");
  if ("error" in parsed) return parsed;
  try {
    const { client, user } = await writer({ admin: true });
    await client.createIfNotExists({ _id: "siteSettings", _type: "siteSettings" });
    const before = await client.fetch<boolean | null>(`*[_id == "siteSettings"][0].storeOpen`);
    await client.patch("siteSettings").set({ ...parsed.set, storeOpen: parsed.storeOpen }).unset(parsed.unset).commit();
    if ((before === true) !== parsed.storeOpen) await logActivity(user, parsed.storeOpen ? "Abrió la tienda" : "Cerró la tienda");
    await logActivity(user, "Cambió la configuración");
  } catch (e) {
    return fail(e);
  }
  updateTag("siteSettings");
  return done("configuracion", "Configuración guardada.");
}

/* ---------- media ---------- */

export async function addMedia(_prev: FormState, form: FormData): Promise<FormState> {
  const caption = str(form, "caption");
  const youtubeUrl = str(form, "youtubeUrl");
  if (!caption) return { error: "Escribe un título o pie de foto." };
  if (youtubeUrl && !youtubeIdFromUrl(youtubeUrl)) return { error: "Ese enlace no parece un video de YouTube." };
  try {
    const { client, user } = await writer();
    const image = await uploadImage(client, form.get("image"));
    if (!image && !youtubeUrl) return { error: "Añade una foto o un enlace de YouTube." };
    await client.create({
      _type: "mediaItem",
      caption,
      publishedAt: new Date().toISOString(),
      showOnHome: true,
      ...(image ? { image: { _type: "image", asset: image } } : {}),
      ...(youtubeUrl ? { youtubeUrl } : {}),
    });
    await logActivity(user, "Añadió a Media", caption);
  } catch (e) {
    return fail(e);
  }
  updateTag("mediaItem");
  return done("media", "Añadido a Media.");
}

export async function deleteMedia(form: FormData) {
  const id = str(form, "id");
  const { client, user } = await writer();
  if (!(await isType(client, id, "mediaItem"))) failed("media", NOT_FOUND);
  const caption = await client.fetch<string | null>(`*[_id == $id][0].caption`, { id });
  await client.delete(id);
  await logActivity(user, "Borró de Media", caption ?? undefined);
  updateTag("mediaItem");
  return done("media", "Borrado de Media.");
}

/* ---------- accounts (admins) ---------- */

export async function createAccount(_prev: FormState, form: FormData): Promise<FormState> {
  const name = str(form, "name");
  const email = normalizeEmail(str(form, "email"));
  const role = form.get("role") === "admin" ? "admin" : "editor";
  const password = String(form.get("password") ?? "");
  if (!name) return { error: "El nombre es obligatorio." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Escribe un correo válido." };
  const problem = passwordProblem(password);
  if (problem) return { error: problem };
  try {
    const { client, user } = await writer({ admin: true });
    if (await findUserByEmail(email)) return { error: "Ya existe una cuenta con ese correo." };
    await client.create({
      _id: newPrivateId("user"),
      _type: "panelUser",
      name,
      email,
      role,
      active: true,
      passwordHash: hashPassword(password),
      mustChangePassword: true,
      createdAt: new Date().toISOString(),
    });
    await logActivity(user, "Creó cuenta", `${name} (${role === "admin" ? "administrador" : "editor"})`);
  } catch (e) {
    return fail(e);
  }
  return done(
    "usuarios",
    `Cuenta creada para ${name}. Su contraseña es temporal: al entrar por primera vez tendrá que crear la suya.`,
  );
}

export async function updateAccount(form: FormData) {
  const id = str(form, "id");
  const op = str(form, "op");
  const { client, user } = await writer({ admin: true });
  if (id === user.id && (op === "deactivate" || op === "editor")) failed("usuarios", "No puedes quitarte tu propio acceso de administrador.");
  if (!(await isType(client, id, "panelUser"))) failed("usuarios", NOT_FOUND);
  const name = await client.fetch<string | null>(`*[_id == $id][0].name`, { id });
  const patch: Record<string, unknown> =
    op === "activate" ? { active: true } : op === "deactivate" ? { active: false } : op === "admin" ? { role: "admin" } : { role: "editor" };
  await client.patch(id).set(patch).commit();
  // A changed role or a deactivation applies to sessions already open.
  if (op !== "activate") await bumpSessions(id);
  const label =
    ({ activate: "Activó cuenta", deactivate: "Desactivó cuenta", admin: "Hizo administrador a", editor: "Hizo editor a" } as Record<string, string>)[op] ??
    "Editó cuenta";
  await logActivity(user, label, name ?? undefined);
  return done("usuarios", "Cuenta actualizada.");
}

export async function resetAccountPassword(_prev: FormState, form: FormData): Promise<FormState> {
  const id = str(form, "id");
  const password = String(form.get("password") ?? "");
  const problem = passwordProblem(password);
  if (problem) return { error: problem };
  let name: string | null = null;
  try {
    const { client, user } = await writer({ admin: true });
    name = await client.fetch<string | null>(`*[_id == $id && _type == "panelUser"][0].name`, { id });
    if (!name) return { error: "Esa cuenta ya no existe." };
    await client.patch(id).set({ passwordHash: hashPassword(password), mustChangePassword: true }).commit();
    // Whoever had the old password is signed out everywhere.
    await bumpSessions(id);
    await logActivity(user, "Le dio contraseña temporal a", name);
  } catch (e) {
    return fail(e);
  }
  return done("usuarios", `Contraseña temporal asignada a ${name}. Al entrar tendrá que crear la suya.`);
}

export async function deleteAccount(form: FormData) {
  const id = str(form, "id");
  const { client, user } = await writer({ admin: true });
  if (id === user.id) failed("usuarios", "No puedes borrar tu propia cuenta.");
  if (!(await isType(client, id, "panelUser"))) failed("usuarios", NOT_FOUND);
  const name = await client.fetch<string | null>(`*[_id == $id][0].name`, { id });
  await client.delete(id);
  await logActivity(user, "Borró cuenta", name ?? undefined);
  return done("usuarios", "Cuenta borrada.");
}

export async function changeOwnPassword(_prev: FormState, form: FormData): Promise<FormState> {
  const current = String(form.get("current") ?? "");
  const next = String(form.get("next") ?? "");
  const problem = passwordProblem(next);
  if (problem) return { error: problem };
  let wasTemporary = false;
  try {
    const { client, user } = await writer({ temporaryOk: true });
    if (user.id === MASTER_ID) return { error: "La clave maestra se cambia en la configuración del servidor (PUBLICAR_SECRET)." };
    const doc = await client.fetch<{ passwordHash: string } | null>(`*[_id == $id && _type == "panelUser"][0]{ passwordHash }`, { id: user.id });
    if (!doc || !verifyPassword(current, doc.passwordHash)) return { error: "Tu contraseña actual no es correcta." };
    if (next === current) return { error: "La nueva contraseña tiene que ser distinta a la actual." };
    await client.patch(user.id).set({ passwordHash: hashPassword(next), mustChangePassword: false }).commit();
    // Other devices are signed out; this one gets a fresh session.
    await startSession(user.id, await bumpSessions(user.id));
    await logActivity(user, user.mustChangePassword ? "Creó su contraseña" : "Cambió su contraseña");
    wasTemporary = user.mustChangePassword === true;
  } catch (e) {
    return fail(e);
  }
  // Redirects stay outside try/catch: Next.js signals them by throwing.
  if (wasTemporary) return done("noticias", "Listo, ya tienes tu propia contraseña. Bienvenido al Panel.");
  return done("cuenta", "Tu contraseña fue cambiada.");
}

/* ---------- requests (Solicitudes) ---------- */

const INQUIRY_STATUSES = ["nuevo", "contactado", "cerrado"] as const;

export async function setInquiryStatus(form: FormData) {
  const id = str(form, "id");
  const status = INQUIRY_STATUSES.find((s) => s === str(form, "status"));
  // Back to the same filter (Auspicios / Abonados) the list was showing.
  const k = str(form, "k");
  const back = k === "sponsor" || k === "season" ? `solicitudes&k=${k}` : "solicitudes";
  if (!id.startsWith("panel.inquiry.") || !status) failed(back, "Solicitud no válida.");
  const { client, user } = await writer({ admin: true });
  const name = await client.fetch<string | null>(`*[_id == $id][0].name`, { id });
  await client.patch(id).set({ status }).commit();
  await logActivity(user, `Marcó como ${status} la solicitud de`, name ?? undefined);
  return done(back, "Solicitud actualizada.");
}

export async function deleteInquiry(form: FormData) {
  const id = str(form, "id");
  if (!id.startsWith("panel.inquiry.")) failed("solicitudes", "Solicitud no válida.");
  const { client, user } = await writer({ admin: true });
  const name = await client.fetch<string | null>(`*[_id == $id][0].name`, { id });
  await client.delete(id);
  await logActivity(user, "Borró la solicitud de", name ?? undefined);
  return done("solicitudes", "Solicitud borrada.");
}
