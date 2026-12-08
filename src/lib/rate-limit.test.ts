import { describe, expect, it } from "vitest";
import { clientIp, createLimiter } from "./rate-limit";

describe("createLimiter", () => {
  it("blocks after max hits inside the window", () => {
    const l = createLimiter({ max: 3, windowMs: 1000 });
    for (let i = 0; i < 3; i++) {
      expect(l.blocked("a", 100)).toBe(false);
      l.hit("a", 100);
    }
    expect(l.blocked("a", 100)).toBe(true);
    expect(l.blocked("b", 100)).toBe(false);
  });

  it("lets attempts through again once the window passes", () => {
    const l = createLimiter({ max: 1, windowMs: 1000 });
    l.hit("a", 0);
    expect(l.blocked("a", 999)).toBe(true);
    expect(l.blocked("a", 1000)).toBe(false);
  });

  it("reset clears a key", () => {
    const l = createLimiter({ max: 1, windowMs: 1000 });
    l.hit("a", 0);
    l.reset("a");
    expect(l.blocked("a", 1)).toBe(false);
  });
});

describe("clientIp", () => {
  it("takes the first X-Forwarded-For address, then X-Real-IP", () => {
    expect(clientIp(new Headers({ "x-forwarded-for": "1.2.3.4, 10.0.0.1" }))).toBe("1.2.3.4");
    expect(clientIp(new Headers({ "x-real-ip": "5.6.7.8" }))).toBe("5.6.7.8");
    expect(clientIp(new Headers())).toBe("local");
  });
});
