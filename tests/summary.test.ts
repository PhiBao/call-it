import { describe, expect, it } from "vitest";
import { blindScores, comparisonLine } from "../src/lib/game/summary";

const outcomes = [
  { profitable: true },
  { profitable: false },
  { profitable: true },
  { profitable: true },
  { profitable: false },
];

describe("blindScores", () => {
  it("scores an all-follow and an all-fade strategy on the same cards", () => {
    const { follow, fade } = blindScores(outcomes);
    // p=0.75: profitable 88, loss -12. 3 profitable, 2 not.
    expect(follow).toBe(3 * 88 + 2 * -12); // 240
    // p=0.25 mirrors it.
    expect(fade).toBe(3 * -12 + 2 * 88); // 140
  });

  it("is zero for no cards", () => {
    expect(blindScores([])).toEqual({ follow: 0, fade: 0 });
  });
});

describe("comparisonLine", () => {
  it("compares honestly", () => {
    expect(comparisonLine(300, 260, 220)).toMatch(/beat both/);
    expect(comparisonLine(240, 260, 220)).toMatch(/beat one/);
    expect(comparisonLine(200, 260, 220)).toMatch(/beat you/);
  });
});
