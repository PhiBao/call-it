import { describe, expect, it } from "vitest";
import { DAILY_MAX, pointsFor, probabilityFor, scoreBand } from "../src/lib/game/scoring";

describe("probabilityFor", () => {
  it("maps confidence to a probability per side", () => {
    expect(probabilityFor("follow", 1)).toBe(0.6);
    expect(probabilityFor("follow", 3)).toBe(0.9);
    expect(probabilityFor("fade", 3)).toBe(0.1);
  });

  it("is symmetric between follow and fade", () => {
    for (const conf of [1, 2, 3] as const) {
      expect(probabilityFor("follow", conf) + probabilityFor("fade", conf)).toBeCloseTo(1);
    }
  });
});

describe("pointsFor", () => {
  it("matches the documented worked examples", () => {
    expect(pointsFor(0.9, 1)).toBe(98);
    expect(pointsFor(0.9, 0)).toBe(-62);
    expect(pointsFor(0.6, 1)).toBe(68);
    expect(pointsFor(0.6, 0)).toBe(28);
    expect(pointsFor(0.5, 1)).toBe(50);
    expect(pointsFor(0.5, 0)).toBe(50);
  });

  it("rewards confidence only when it is justified", () => {
    expect(pointsFor(0.9, 1)).toBeGreaterThan(pointsFor(0.6, 1));
    expect(pointsFor(0.9, 0)).toBeLessThan(pointsFor(0.6, 0));
  });

  it("stays within the documented bounds", () => {
    for (const p of [0, 0.1, 0.5, 0.9, 1]) {
      for (const o of [0, 1] as const) {
        const pts = pointsFor(p, o);
        expect(pts).toBeGreaterThanOrEqual(-62);
        expect(pts).toBeLessThanOrEqual(98);
      }
    }
  });

  it("accepts booleans", () => {
    expect(pointsFor(0.75, true)).toBe(pointsFor(0.75, 1));
    expect(pointsFor(0.75, false)).toBe(pointsFor(0.75, 0));
  });
});

describe("daily totals", () => {
  it("the maximum is five best cards", () => {
    expect(DAILY_MAX).toBe(490);
  });

  it("bands cover the range", () => {
    expect(scoreBand(490)).not.toBe(scoreBand(250));
    expect(scoreBand(-310)).toBe("The market schooled you.");
  });
});
