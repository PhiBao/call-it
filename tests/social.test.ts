import { describe, expect, it } from "vitest";
import { normalizeAggregate, normalizeStats } from "../src/lib/social/store";

describe("normalizeAggregate", () => {
  it("sums both sides", () => {
    expect(
      normalizeAggregate([
        { choice: "follow", n: 3 },
        { choice: "fade", n: 5 },
      ]),
    ).toEqual({ follow: 3, fade: 5, total: 8 });
  });

  it("returns zeros for missing data", () => {
    expect(normalizeAggregate(null)).toEqual({ follow: 0, fade: 0, total: 0 });
    expect(normalizeAggregate([])).toEqual({ follow: 0, fade: 0, total: 0 });
  });
});

describe("normalizeStats", () => {
  it("coerces Postgres numerics to numbers", () => {
    expect(normalizeStats([{ players: "12", median: "260.5", better_pct: "70" }])).toEqual({
      players: 12,
      median: 260.5,
      betterPct: 70,
    });
  });

  it("handles an empty table", () => {
    expect(normalizeStats([{ players: "0", median: null, better_pct: null }])).toEqual({
      players: 0,
      median: 0,
      betterPct: 0,
    });
    expect(normalizeStats(null)).toBeNull();
    expect(normalizeStats([])).toBeNull();
  });
});
