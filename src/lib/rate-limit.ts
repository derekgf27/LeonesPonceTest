/**
 * In-memory attempt counter: at most `max` hits per key inside a sliding `windowMs`.
 * One server process (the VPS), so memory is enough; a restart resets it, which is fine.
 */
export function createLimiter({ max, windowMs, maxKeys = 5000 }: { max: number; windowMs: number; maxKeys?: number }) {
  const hits = new Map<string, number[]>();
  const recent = (key: string, now: number) => (hits.get(key) ?? []).filter((t) => now - t < windowMs);

  return {
    /** True when the key has already used up its attempts (does not count a new one). */
    blocked(key: string, now = Date.now()) {
      return recent(key, now).length >= max;
    },
    /** Counts one attempt for the key. */
    hit(key: string, now = Date.now()) {
      if (hits.size > maxKeys) hits.clear();
      hits.set(key, [...recent(key, now), now]);
    },
    /** Forgets the key (e.g. after a successful sign-in). */
    reset(key: string) {
      hits.delete(key);
    },
  };
}

/** The visitor's IP as nginx reports it (nginx replaces X-Forwarded-For, so it can't be spoofed). */
export function clientIp(h: Headers) {
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
}
