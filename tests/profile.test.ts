import { describe, expect, it } from "vitest";
import { lifetimePoints, profileStats, rankFor } from "../src/lib/game/profile";
import { emptyPlayer, type DayPlay } from "../src/lib/game/state";

function day(date: string, entries: { id: string; choice: "follow" | "fade"; conf: 1 | 2 | 3; profitable: boolean; cls?: string }[], done = true): DayPlay {
  const d: DayPlay = { date, choices: {}, outcomes: {}, total: 0, done };
  for (const e of entries) {
    d.choices[e.id] = { choice: e.choice, conf: e.conf, assetClass: e.cls };
    d.outcomes[e.id] = { profitable: e.profitable, points: 0 };
    d.total += e.profitable ? 90 : -40;
  }
  return d;
}

describe("profileStats", () => {
  it("computes accuracy, calibration and history", () => {
    const player = {
      ...emptyPlayer(),
      streak: 2,
      best: 500,
      days: {
        "2026-12-14": day("2026-12-14", [
          { id: "a", choice: "follow", conf: 3, profitable: true, cls: "crypto" },
          { id: "b", choice: "fade", conf: 2, profitable: true, cls: "crypto" },
        ]),
        "2026-12-15": day("2026-12-15", [
          { id: "c", choice: "follow", conf: 3, profitable: true, cls: "stocks" },
          { id: "d", choice: "fade", conf: 1, profitable: false, cls: "stocks" },
        ]),
      },
    };
    const stats = profileStats(player);

    expect(stats.daysPlayed).toBe(2);
    expect(stats.streak).toBe(2);
    expect(stats.follow).toEqual({ correct: 2, total: 2 });
    expect(stats.fade).toEqual({ correct: 1, total: 2 });
    expect(stats.byClass.crypto).toEqual({ correct: 1, total: 2 });
    expect(stats.byClass.stocks).toEqual({ correct: 2, total: 2 });

    const high = stats.calibration.find((b) => b.conf === 3)!;
    expect(high.n).toBe(2);
    expect(high.predicted).toBeCloseTo(0.9);
    expect(high.actual).toBe(1);

    const med = stats.calibration.find((b) => b.conf === 2)!;
    expect(med.n).toBe(1);
    expect(med.predicted).toBeCloseTo(0.25);
    // the faded call was profitable: you claimed 25% and it happened (under-confident)
    expect(med.actual).toBe(1);

    expect(stats.history.map((h) => h.date)).toEqual(["2026-12-15", "2026-12-14"]);
  });

  it("ignores unfinished days for totals but keeps history for done days only", () => {
    const player = {
      ...emptyPlayer(),
      days: { "2026-12-15": day("2026-12-15", [{ id: "a", choice: "follow", conf: 1, profitable: true }], false) },
    };
    const stats = profileStats(player);
    expect(stats.daysPlayed).toBe(0);
    expect(stats.history).toEqual([]);
    expect(stats.follow).toEqual({ correct: 1, total: 1 });
  });

  it("returns empty calibration for a fresh player", () => {
    const stats = profileStats(emptyPlayer());
    expect(stats.calibration.every((b) => b.n === 0)).toBe(true);
    expect(stats.average).toBe(0);
  });
});

describe("ranks", () => {
  it("maps lifetime points to a tier with progress", () => {
    expect(rankFor(0).current).toBe("New on the Desk");
    expect(rankFor(599).current).toBe("New on the Desk");
    expect(rankFor(600).current).toBe("Tape Reader");
    expect(rankFor(1000)).toMatchObject({ current: "Tape Reader", next: "Desk Analyst", toNext: 500 });
    expect(rankFor(1000).progress).toBeCloseTo(400 / 900);
    expect(rankFor(12000)).toMatchObject({ current: "The House", next: null });
    expect(rankFor(-50).current).toBe("New on the Desk");
  });

  it("counts only completed days", () => {
    const player = {
      ...emptyPlayer(),
      days: {
        "2026-12-14": day("2026-12-14", [{ id: "a", choice: "follow" as const, conf: 1 as const, profitable: true }]),
        "2026-12-15": day("2026-12-15", [{ id: "b", choice: "follow" as const, conf: 1 as const, profitable: true }], false),
      },
    };
    const done = Object.values(player.days).filter((d) => d.done);
    expect(lifetimePoints(player)).toBe(done.reduce((s, d) => s + d.total, 0));
    expect(lifetimePoints(player)).toBe(player.days["2026-12-14"].total);
  });
});
