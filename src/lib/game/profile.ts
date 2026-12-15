import type { PlayerState } from "@/lib/game/state";
import { probabilityFor } from "@/lib/game/scoring";

export type Bucket = { conf: 1 | 2 | 3; predicted: number; actual: number | null; n: number };
export type Accuracy = { correct: number; total: number };

export type ProfileStats = {
  daysPlayed: number;
  streak: number;
  best: number;
  average: number;
  follow: Accuracy;
  fade: Accuracy;
  byClass: Record<string, Accuracy>;
  calibration: Bucket[];
  history: { date: string; total: number }[];
};

function add(into: Accuracy, correct: boolean): void {
  into.total += 1;
  if (correct) into.correct += 1;
}

export function profileStats(player: PlayerState): ProfileStats {
  const stats: ProfileStats = {
    daysPlayed: 0,
    streak: player.streak,
    best: player.best,
    average: 0,
    follow: { correct: 0, total: 0 },
    fade: { correct: 0, total: 0 },
    byClass: {},
    calibration: [1, 2, 3].map((conf) => ({ conf: conf as 1 | 2 | 3, predicted: 0, actual: null, n: 0 })),
    history: [],
  };

  const buckets = new Map<number, { p: number; hit: number; n: number }>();
  let done = 0;
  let total = 0;

  for (const day of Object.values(player.days)) {
    if (day.done) {
      done += 1;
      total += day.total;
      stats.history.push({ date: day.date, total: day.total });
    }
    for (const [cardId, outcome] of Object.entries(day.outcomes)) {
      const choice = day.choices[cardId];
      if (!choice) continue;
      const correct = (choice.choice === "follow" && outcome.profitable) || (choice.choice === "fade" && !outcome.profitable);
      add(choice.choice === "follow" ? stats.follow : stats.fade, correct);
      if (choice.assetClass) {
        stats.byClass[choice.assetClass] ??= { correct: 0, total: 0 };
        add(stats.byClass[choice.assetClass], correct);
      }
      const bucket = buckets.get(choice.conf) ?? { p: 0, hit: 0, n: 0 };
      bucket.p += probabilityFor(choice.choice, choice.conf);
      bucket.hit += outcome.profitable ? 1 : 0;
      bucket.n += 1;
      buckets.set(choice.conf, bucket);
    }
  }

  stats.daysPlayed = done;
  stats.average = done > 0 ? Math.round(total / done) : 0;
  stats.calibration = stats.calibration.map((bucket) => {
    const found = buckets.get(bucket.conf);
    if (!found || found.n === 0) return bucket;
    return { conf: bucket.conf, predicted: found.p / found.n, actual: found.hit / found.n, n: found.n };
  });
  stats.history.sort((a, b) => (a.date < b.date ? 1 : -1));
  stats.history = stats.history.slice(0, 10);
  return stats;
}


export const RANKS = [
  { name: "New on the Desk", min: 0 },
  { name: "Tape Reader", min: 600 },
  { name: "Desk Analyst", min: 1500 },
  { name: "Market Reader", min: 3000 },
  { name: "Sharp Eye", min: 6000 },
  { name: "The House", min: 10000 },
] as const;

export function lifetimePoints(player: PlayerState): number {
  return Object.values(player.days).reduce((sum, day) => (day.done ? sum + day.total : sum), 0);
}

export function rankFor(rawPoints: number): {
  current: string;
  next: string | null;
  toNext: number;
  progress: number;
} {
  const points = Math.max(0, rawPoints);
  let index = 0;
  for (let i = 0; i < RANKS.length; i++) if (points >= RANKS[i].min) index = i;
  const current = RANKS[index];
  const next = RANKS[index + 1];
  if (!next) return { current: current.name, next: null, toNext: 0, progress: 1 };
  const span = next.min - current.min;
  return {
    current: current.name,
    next: next.name,
    toNext: next.min - points,
    progress: Math.min(1, Math.max(0, (points - current.min) / span)),
  };
}
