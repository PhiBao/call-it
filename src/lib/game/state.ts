import { z } from "zod";
import type { Choice, Confidence } from "@/lib/game/contracts";

const choiceSchema = z.object({
  choice: z.enum(["follow", "fade"]),
  conf: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  assetClass: z.string().optional(),
});

const outcomeSchema = z.object({ profitable: z.boolean(), points: z.number() });

const daySchema = z.object({
  date: z.string(),
  choices: z.record(z.string(), choiceSchema),
  outcomes: z.record(z.string(), outcomeSchema),
  total: z.number(),
  done: z.boolean(),
});

const playerSchema = z.object({
  v: z.literal(1),
  days: z.record(z.string(), daySchema),
  streak: z.number(),
  best: z.number(),
});

export type DayPlay = z.infer<typeof daySchema>;
export type PlayerState = z.infer<typeof playerSchema>;
export type StoredChoice = z.infer<typeof choiceSchema>;
export type StoredOutcome = z.infer<typeof outcomeSchema>;

const KEY = "callit:v1";

export function emptyPlayer(): PlayerState {
  return { v: 1, days: {}, streak: 0, best: 0 };
}

export function emptyDay(date: string): DayPlay {
  return { date, choices: {}, outcomes: {}, total: 0, done: false };
}

export function loadPlayer(storage?: Storage): PlayerState {
  const store = storage ?? (typeof window === "undefined" ? null : window.localStorage);
  if (!store) return emptyPlayer();
  try {
    const raw = store.getItem(KEY);
    if (!raw) return emptyPlayer();
    const parsed = playerSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : emptyPlayer();
  } catch {
    return emptyPlayer();
  }
}

export function savePlayer(state: PlayerState, storage?: Storage): void {
  const store = storage ?? (typeof window === "undefined" ? null : window.localStorage);
  if (!store) return;
  try {
    store.setItem(KEY, JSON.stringify(state));
  } catch {
    // storage full or blocked: the game still works in memory
  }
}

/** Consecutive completed days ending today (or yesterday if today is not done yet). */
export function computeStreak(days: Record<string, DayPlay>, today: string): number {
  const done = new Set(Object.values(days).filter((d) => d.done).map((d) => d.date));
  const cursor = new Date(`${today}T00:00:00.000Z`);
  if (!done.has(today)) cursor.setUTCDate(cursor.getUTCDate() - 1);
  let streak = 0;
  while (done.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

export function bestDay(days: Record<string, DayPlay>): number {
  return Object.values(days).reduce((best, day) => (day.done ? Math.max(best, day.total) : best), 0);
}

export function upsertDay(state: PlayerState, day: DayPlay, today: string): PlayerState {
  const days = { ...state.days, [day.date]: day };
  return { ...state, days, streak: computeStreak(days, today), best: bestDay(days) };
}

export function recordCard(
  day: DayPlay,
  card: { id: string },
  entry: {
    choice: Choice;
    confidence: Confidence;
    profitable: boolean;
    points: number;
    assetClass?: string;
  },
): DayPlay {
  return {
    ...day,
    choices: {
      ...day.choices,
      [card.id]: { choice: entry.choice, conf: entry.confidence, assetClass: entry.assetClass },
    },
    outcomes: { ...day.outcomes, [card.id]: { profitable: entry.profitable, points: entry.points } },
    total: day.total + entry.points,
  };
}
