import { describe, expect, it } from "vitest";
import { cardIdSchema, dateSchema, isPlayableDate } from "../src/lib/validation";

describe("dateSchema", () => {
  it("accepts real calendar days", () => {
    expect(dateSchema.safeParse("2026-12-08").success).toBe(true);
  });

  it("rejects bad shapes and impossible days", () => {
    for (const bad of ["2026-2-8", "08-12-2026", "2026-02-30", "2026-13-01", "yesterday", ""]) {
      expect(dateSchema.safeParse(bad).success).toBe(false);
    }
  });
});

describe("cardIdSchema", () => {
  it("accepts 16 hex chars only", () => {
    expect(cardIdSchema.safeParse("0123456789abcdef").success).toBe(true);
    expect(cardIdSchema.safeParse("0123456789ABCDEF").success).toBe(false);
    expect(cardIdSchema.safeParse("1234").success).toBe(false);
  });
});

describe("isPlayableDate", () => {
  const now = new Date("2026-12-15T12:00:00Z");
  it("bounds the archive between the earliest date and today", () => {
    expect(isPlayableDate("2026-12-15", now)).toBe(true);
    expect(isPlayableDate("2026-12-16", now)).toBe(false);
    expect(isPlayableDate("2026-08-31", now)).toBe(false);
  });
});
