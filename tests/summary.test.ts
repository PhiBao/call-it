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
    // 3 profitable: follow 3x68 + 2x28 = 260; fade 3x28 + 2x68 = 220
    expect(follow).toBe(260);
    expect(fade).toBe(220);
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
