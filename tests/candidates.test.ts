import { describe, expect, it } from "vitest";
import { hasSignal, mentionsAsset } from "../src/lib/centaur/candidates";

describe("mentionsAsset", () => {
  it("matches the ticker as a word and the asset name", () => {
    expect(mentionsAsset("long $BTC here", "BTC", "Bitcoin")).toBe(true);
    expect(mentionsAsset("bitcoin looks heavy", "BTC", "Bitcoin")).toBe(true);
    expect(mentionsAsset("crypto bros are wild", "BTC", "Bitcoin")).toBe(false);
  });

  it("does not match a ticker inside another word", () => {
    expect(mentionsAsset("the solution is consolidation", "SOL", "Solana")).toBe(false);
  });
});

describe("hasSignal", () => {
  it("accepts trade language and price-like numbers", () => {
    expect(hasSignal("adding here with a stop under the low")).toBe(true);
    expect(hasSignal("target 48-49, tp1 hit")).toBe(true);
    expect(hasSignal("I bought more at $47,700")).toBe(true);
    expect(hasSignal("looking for 2x from here")).toBe(true);
  });

  it("rejects pure musings", () => {
    expect(hasSignal("crypto bros like asking teenagers what they want to eat")).toBe(false);
    expect(hasSignal("I love the weekend")).toBe(false);
  });
});
