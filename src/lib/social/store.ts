/**
 * Social aggregates for the game. Server-only: the service role key never
 * reaches the browser. Every call degrades to null so the game keeps working
 * when Supabase is missing or down.
 */
import type { CardAggregate, DayStats } from "@/lib/game/contracts";

const BASE = process.env.SUPABASE_URL;
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

export function socialEnabled(): boolean {
  return Boolean(BASE && KEY);
}

async function rest<T>(path: string, init?: RequestInit): Promise<T | null> {
  if (!BASE || !KEY) return null;
  try {
    const res = await fetch(`${BASE}/rest/v1/${path}`, {
      ...init,
      headers: {
        apikey: KEY,
        Authorization: `Bearer ${KEY}`,
        "content-type": "application/json",
        ...(init?.headers ?? {}),
      },
      signal: AbortSignal.timeout(5000),
      cache: "no-store",
    });
    if (!res.ok) return null;
    // writes answer 201/204 with an empty body; reads answer JSON
    const text = await res.text();
    return (text ? JSON.parse(text) : true) as T;
  } catch {
    return null;
  }
}

export async function tallyCard(date: string, cardId: string, choice: "follow" | "fade"): Promise<boolean> {
  const out = await rest<boolean>("rpc/tally_card", {
    method: "POST",
    body: JSON.stringify({ p_date: date, p_card_id: cardId, p_choice: choice }),
  });
  return out !== null;
}

type TallyRow = { choice: "follow" | "fade"; n: number };

export function normalizeAggregate(rows: TallyRow[] | null): CardAggregate {
  const out: CardAggregate = { follow: 0, fade: 0, total: 0 };
  for (const row of rows ?? []) {
    if (row.choice === "follow") out.follow = row.n;
    if (row.choice === "fade") out.fade = row.n;
  }
  out.total = out.follow + out.fade;
  return out;
}

export async function cardAggregate(date: string, cardId: string): Promise<CardAggregate | null> {
  const rows = await rest<TallyRow[]>(
    `card_tallies?date=eq.${encodeURIComponent(date)}&card_id=eq.${encodeURIComponent(cardId)}&select=choice,n`,
  );
  return rows === null ? null : normalizeAggregate(rows);
}

type StatsRow = { players: number | string; median: number | string | null; better_pct: number | string | null };

export function normalizeStats(rows: StatsRow[] | null): DayStats | null {
  const row = rows?.[0];
  if (!row) return null;
  return {
    players: Number(row.players) || 0,
    median: Number(row.median) || 0,
    betterPct: Number(row.better_pct) || 0,
  };
}

export async function recordScore(date: string, score: number): Promise<DayStats | null> {
  const written = await rest<boolean>("day_scores", {
    method: "POST",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify([{ date, score }]),
  });
  if (written === null) return null;
  const rows = await rest<StatsRow[]>(
    `rpc/day_stats?p_date=${encodeURIComponent(date)}&p_score=${score}`,
  );
  return normalizeStats(rows);
}
