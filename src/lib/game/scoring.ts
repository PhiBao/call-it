import type { Choice, Confidence } from "@/lib/game/contracts";

/**
 * Probability you assign to "this call is profitable at 7D" when you commit.
 * Follow at rising confidence, fade at falling confidence.
 */
const PROBABILITIES: Record<Choice, Record<Confidence, number>> = {
  follow: { 1: 0.6, 2: 0.75, 3: 0.9 },
  fade: { 1: 0.4, 2: 0.25, 3: 0.1 },
};

export const DAILY_MAX = 490;
export const POINTS_FLOOR = -62;
export const POINTS_CEIL = 98;

export function probabilityFor(choice: Choice, confidence: Confidence): number {
  return PROBABILITIES[choice][confidence];
}

/** Brier-based points: rewards confident correct calls, punishes confident misses. */
export function pointsFor(probability: number, outcome: boolean | 0 | 1): number {
  const o = outcome === true || outcome === 1 ? 1 : 0;
  const brier = (probability - o) ** 2;
  const raw = Math.round(100 * (1 - 2 * brier));
  return Math.min(POINTS_CEIL, Math.max(POINTS_FLOOR, raw));
}

export function scoreBand(total: number): string {
  if (total >= 400) return "Sharp eye.";
  if (total >= 300) return "Solid read.";
  if (total >= 200) return "Mixed tape.";
  if (total >= 100) return "Rough session.";
  return "The market schooled you.";
}
