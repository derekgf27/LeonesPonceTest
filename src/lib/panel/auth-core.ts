/**
 * Pure crypto for Panel accounts: salted scrypt password hashes and HMAC-signed
 * session tokens. No I/O, so it is unit-tested directly.
 */
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

export const PUBLICAR_COOKIE = "leones_publicar";

const SCRYPT = { N: 16384, r: 8, p: 1, keylen: 32 } as const;

/** "scrypt$N$r$p$salt$hash" (base64url parts). */
export function hashPassword(password: string, salt: Buffer = randomBytes(16)): string {
  const hash = scryptSync(password.normalize("NFKC"), salt, SCRYPT.keylen, { N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p });
  return ["scrypt", SCRYPT.N, SCRYPT.r, SCRYPT.p, salt.toString("base64url"), hash.toString("base64url")].join("$");
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split("$");
  if (parts.length !== 6 || parts[0] !== "scrypt") return false;
  const [, n, r, p, saltB64, hashB64] = parts as [string, string, string, string, string, string];
  const expected = Buffer.from(hashB64, "base64url");
  const actual = scryptSync(password.normalize("NFKC"), Buffer.from(saltB64, "base64url"), expected.length, {
    N: Number(n),
    r: Number(r),
    p: Number(p),
  });
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

/** Minimum password rules for staff accounts. Returns an error message or null. */
export function passwordProblem(password: string): string | null {
  if (password.length < 10) return "La contraseña debe tener al menos 10 caracteres.";
  // Hashing cost grows with length; 200 is far beyond any real password (sign-in uses the same cap).
  if (password.length > 200) return "La contraseña no puede tener más de 200 caracteres.";
  if (/^(.)\1+$/.test(password)) return "Escoge una contraseña menos predecible.";
  return null;
}

/** v: the account's session version when signed in; bumping it on the account ends every older session. */
export type SessionClaims = { uid: string; exp: number; v?: number };

const sign = (payload: string, key: string) => createHmac("sha256", key).update(payload).digest("base64url");

export function signSession(claims: SessionClaims, key: string): string {
  const payload = Buffer.from(JSON.stringify(claims)).toString("base64url");
  return `${payload}.${sign(payload, key)}`;
}

export function verifySession(token: string | undefined, key: string, now: number): SessionClaims | null {
  if (!token || !key) return null;
  const [payload, mac] = token.split(".");
  if (!payload || !mac) return null;
  const expected = Buffer.from(sign(payload, key));
  const given = Buffer.from(mac);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const claims = JSON.parse(Buffer.from(payload, "base64url").toString()) as SessionClaims;
    if (typeof claims.uid !== "string" || typeof claims.exp !== "number" || claims.exp <= now) return null;
    if (claims.v !== undefined && typeof claims.v !== "number") return null;
    return claims;
  } catch {
    return null;
  }
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}
