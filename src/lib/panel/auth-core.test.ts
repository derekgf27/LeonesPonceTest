import { describe, expect, it } from "vitest";
import { hashPassword, normalizeEmail, passwordProblem, signSession, verifyPassword, verifySession } from "./auth-core";

describe("password hashing", () => {
  it("verifies the right password and rejects others", () => {
    const stored = hashPassword("melena-ruge-1946");
    expect(stored.startsWith("scrypt$")).toBe(true);
    expect(verifyPassword("melena-ruge-1946", stored)).toBe(true);
    expect(verifyPassword("melena-ruge-1947", stored)).toBe(false);
    expect(verifyPassword("anything", "not-a-hash")).toBe(false);
  });

  it("salts every hash", () => {
    expect(hashPassword("same-password!")).not.toBe(hashPassword("same-password!"));
  });

  it("enforces minimum password rules", () => {
    expect(passwordProblem("corta")).not.toBeNull();
    expect(passwordProblem("aaaaaaaaaaaa")).not.toBeNull();
    expect(passwordProblem("leones-de-ponce-14")).toBeNull();
  });
});

describe("sessions", () => {
  const key = "panel-secret";
  it("round-trips valid claims", () => {
    const token = signSession({ uid: "panel.user.abc", exp: 2_000 }, key);
    expect(verifySession(token, key, 1_000)).toEqual({ uid: "panel.user.abc", exp: 2_000 });
  });

  it("rejects expired, tampered or foreign-key tokens", () => {
    const token = signSession({ uid: "panel.user.abc", exp: 2_000 }, key);
    expect(verifySession(token, key, 2_000)).toBeNull();
    const [payload, mac] = token.split(".");
    const forged = Buffer.from(JSON.stringify({ uid: "master", exp: 9e15 })).toString("base64url");
    expect(verifySession(`${forged}.${mac}`, key, 1_000)).toBeNull();
    expect(verifySession(`${payload}.${mac}x`, key, 1_000)).toBeNull();
    expect(verifySession(token, "other-key", 1_000)).toBeNull();
    expect(verifySession(undefined, key, 1_000)).toBeNull();
  });
});

describe("normalizeEmail", () => {
  it("trims and lowercases", () => {
    expect(normalizeEmail("  Staff@LeonesPonce.com ")).toBe("staff@leonesponce.com");
  });
});
