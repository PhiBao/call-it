import { describe, expect, it } from "vitest";
import {
  computeStreak,
  emptyDay,
  emptyPlayer,
  loadPlayer,
  recordCard,
  savePlayer,
  upsertDay,
  type DayPlay,
} from "../src/lib/game/state";

function memoryStorage(initial: Record<string, string> = {}): Storage {
  const map = new Map(Object.entries(initial));
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (k: string) => map.get(k) ?? null,
    key: (i: number) => [...map.keys()][i] ?? null,
    removeItem: (k: string) => void map.delete(k),
    setItem: (k: string, v: string) => void map.set(k, v),
  };
}

function day(date: string, done = true, total = 100): DayPlay {
  return { date, choices: {}, outcomes: {}, total, done };
}

describe("loadPlayer / savePlayer", () => {
  it("round-trips a valid state", () => {
    const storage = memoryStorage();
    const state = upsertDay(emptyPlayer(), day("2026-12-15"), "2026-12-15");
    savePlayer(state, storage);
    expect(loadPlayer(storage)).toEqual(state);
  });

  it("resets corrupt or unknown data", () => {
    expect(loadPlayer(memoryStorage({ "callit:v1": "{not json" }))).toEqual(emptyPlayer());
    expect(loadPlayer(memoryStorage({ "callit:v1": JSON.stringify({ v: 2 }) }))).toEqual(emptyPlayer());
    expect(loadPlayer(memoryStorage())).toEqual(emptyPlayer());
  });
});

describe("computeStreak", () => {
  const days = {
    "2026-12-13": day("2026-12-13"),
    "2026-12-14": day("2026-12-14"),
    "2026-12-15": day("2026-12-15"),
  };
  it("counts consecutive done days ending today", () => {
    expect(computeStreak(days, "2026-12-15")).toBe(3);
  });
  it("allows today to be unfinished", () => {
    expect(computeStreak(days, "2026-12-16")).toBe(3);
  });
  it("breaks on a gap", () => {
    const gapped = { ...days, "2026-12-11": day("2026-12-11") };
    expect(computeStreak(gapped, "2026-12-15")).toBe(3);
    expect(computeStreak({ ...gapped, "2026-12-12": day("2026-12-12", false) }, "2026-12-15")).toBe(3);
  });
});

describe("upsertDay and recordCard", () => {
  it("replaces the same date and updates best", () => {
    let state = upsertDay(emptyPlayer(), day("2026-12-15", true, 120), "2026-12-15");
    state = upsertDay(state, day("2026-12-15", true, 300), "2026-12-15");
    expect(Object.keys(state.days)).toHaveLength(1);
    expect(state.best).toBe(300);
    expect(state.streak).toBe(1);
  });

  it("records a card and accumulates points", () => {
    const d = recordCard(emptyDay("2026-12-15"), { id: "abc" }, {
      choice: "fade",
      confidence: 3,
      profitable: false,
      points: 98,
    });
    expect(d.total).toBe(98);
    expect(d.choices.abc).toEqual({ choice: "fade", conf: 3 });
    expect(d.outcomes.abc).toEqual({ profitable: false, points: 98 });
  });
});
