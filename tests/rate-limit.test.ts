import { describe, expect, it, beforeEach } from "vitest";
import { clientKey, rateLimit, resetRateLimits } from "../src/lib/rate-limit";

const MINUTE = 60_000;

describe("rateLimit", () => {
  beforeEach(resetRateLimits);

  it("allows a burst up to the capacity, then refuses", () => {
    const now = 1_000_000;
    for (let i = 0; i < 30; i++) expect(rateLimit("ip", now).ok).toBe(true);
    const blocked = rateLimit("ip", now);
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfterMs).toBeGreaterThan(0);
  });

  it("refills over time", () => {
    const now = 1_000_000;
    for (let i = 0; i < 30; i++) rateLimit("ip", now);
    expect(rateLimit("ip", now).ok).toBe(false);
    expect(rateLimit("ip", now + MINUTE).ok).toBe(true);
  });

  it("keeps separate buckets per key", () => {
    const now = 1_000_000;
    for (let i = 0; i < 30; i++) rateLimit("a", now);
    expect(rateLimit("a", now).ok).toBe(false);
    expect(rateLimit("b", now).ok).toBe(true);
  });
});

describe("clientKey", () => {
  it("takes the first forwarded address", () => {
    const request = new Request("http://x", { headers: { "x-forwarded-for": "1.2.3.4, 5.6.7.8" } });
    expect(clientKey(request)).toBe("1.2.3.4");
  });

  it("falls back safely", () => {
    expect(clientKey(new Request("http://x"))).toBe("local");
  });
});
