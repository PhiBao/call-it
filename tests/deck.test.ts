import { describe, expect, it } from "vitest";
import type { Candidate } from "../src/lib/centaur/candidates";
import { buildDeckFromPool, normalizeAssetClass } from "../src/lib/centaur/deck";
import { isPlayableDate } from "../src/lib/validation";

function candidate(over: Partial<Candidate> & { eventId: number }): Candidate {
  return {
    positionId: over.eventId * 10,
    traderId: 100 + over.eventId,
    assetId: 1000 + over.eventId,
    messageId: `msg-${over.eventId}`,
    postedAt: "2026-12-01T12:00:00.000Z",
    openAt: "2026-12-01T12:00:00.000Z",
    openPrice: 100,
    quoteSymbol: "USD",
    platform: "X",
    postText:
      "This is a long enough market call to survive masking: adding here with a stop under the weekly range low and a target at the prior high.",
    sourceUrl: null,
    direction: "long",
    perf: { d1: 0.5, d7: 1.2, d30: -2 },
    trader: { name: "Trader Number", handle: "tradernum", profileUrl: null, avatarUrl: null, followers: 1000, w7: 55, n7: 100 },
    asset: { symbol: "AAA", name: "Asset A", className: "crypto", logoUrl: null },
    ...over,
  };
}

describe("buildDeckFromPool", () => {
  const pool: Candidate[] = [
    candidate({ eventId: 1, asset: { symbol: "BTC", name: "Bitcoin", className: "crypto", logoUrl: null } }),
    candidate({ eventId: 2, asset: { symbol: "NVDA", name: "NVIDIA", className: "stocks", logoUrl: null } }),
    candidate({ eventId: 3, asset: { symbol: "GOLD", name: "Gold", className: "commodities", logoUrl: null } }),
    candidate({ eventId: 4, asset: { symbol: "EURUSD", name: "Euro", className: "fx", logoUrl: null } }),
    candidate({ eventId: 5, asset: { symbol: "SPX", name: "S&P 500", className: "indices", logoUrl: null } }),
    candidate({ eventId: 6, asset: { symbol: "ETH", name: "Ether", className: "crypto", logoUrl: null } }),
    candidate({ eventId: 7, asset: { symbol: "MSFT", name: "Microsoft", className: "stocks", logoUrl: null } }),
  ];

  it("is deterministic for the same date and pool", () => {
    const a = buildDeckFromPool("2026-12-15", pool);
    const b = buildDeckFromPool("2026-12-15", pool);
    expect(a).toEqual(b);
  });

  it("produces five cards with one card per trader and asset", () => {
    const deck = buildDeckFromPool("2026-12-15", pool);
    expect(deck.cards).toHaveLength(5);
    expect(new Set(deck.cards.map((c) => c.asset.symbol)).size).toBe(5);
  });

  it("prefers crypto, stocks and the rotating class", () => {
    // 2026-12-15 -> day 15 -> rotation index 0 -> commodities
    const deck = buildDeckFromPool("2026-12-15", pool);
    const classes = deck.cards.map((c) => c.asset.className);
    expect(classes).toContain("crypto");
    expect(classes).toContain("stocks");
    expect(classes).toContain("commodities");
  });

  it("never includes identity fields in the serialized deck", () => {
    const deck = buildDeckFromPool("2026-12-15", pool);
    const json = JSON.stringify(deck).toLowerCase();
    for (const forbidden of ["trader", "handle", "avatar", "sourceurl", "direction", "tradernum"]) {
      expect(json).not.toContain(forbidden);
    }
  });

  it("drops candidates that fail the masking rules", () => {
    const leaky = candidate({ eventId: 99, postText: "Buying BTC here. @tradernum" });
    const deck = buildDeckFromPool("2026-12-15", [leaky]);
    expect(deck.cards).toHaveLength(0);
  });

  it("prefers recognizable assets when they exist", () => {
    const pool = [
      candidate({ eventId: 31, asset: { symbol: "ZZZ", name: "Zeta Coin", className: "crypto", logoUrl: null } }),
      candidate({ eventId: 32, asset: { symbol: "BTC", name: "Bitcoin", className: "crypto", logoUrl: null } }),
    ];
    const deck = buildDeckFromPool("2026-12-15", pool);
    expect(deck.cards[0].asset.symbol).toBe("BTC");
  });

  it("returns a short deck instead of throwing when the pool is small", () => {
    const deck = buildDeckFromPool("2026-12-15", [pool[0]]);
    expect(deck.cards).toHaveLength(1);
  });
});

describe("normalizeAssetClass", () => {
  it("maps centaur classes to the contract", () => {
    expect(normalizeAssetClass("equities")).toBe("stocks");
    expect(normalizeAssetClass("crypto")).toBe("crypto");
    expect(normalizeAssetClass("weird")).toBe("other");
  });
});

describe("isPlayableDate", () => {
  const now = new Date("2026-12-15T12:00:00Z");
  it("accepts past dates and rejects the future, invalid and too-old ones", () => {
    expect(isPlayableDate("2026-12-08", now)).toBe(true);
    expect(isPlayableDate("2026-12-16", now)).toBe(false);
    expect(isPlayableDate("2026-02-30", now)).toBe(false);
    expect(isPlayableDate("2025-01-01", now)).toBe(false);
    expect(isPlayableDate("08-12-2026", now)).toBe(false);
  });
});
