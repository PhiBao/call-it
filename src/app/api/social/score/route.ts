import { NextResponse } from "next/server";
import { z } from "zod";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { recordScore } from "@/lib/social/store";
import { dateSchema, isPlayableDate } from "@/lib/validation";

const bodySchema = z.object({ date: dateSchema, score: z.number().int().min(-999).max(999) });

export async function POST(request: Request) {
  const limit = rateLimit(clientKey(request));
  if (!limit.ok) {
    return NextResponse.json(
      { error: { code: "RATE_LIMITED", message: "Slow down a moment." } },
      { status: 429, headers: { "Retry-After": String(Math.ceil(limit.retryAfterMs / 1000)) } },
    );
  }
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success || !isPlayableDate(parsed.data.date)) {
    return NextResponse.json({ error: { code: "INVALID_INPUT", message: "bad score record" } }, { status: 400 });
  }
  const stats = await recordScore(parsed.data.date, parsed.data.score);
  return NextResponse.json(stats ?? { players: 0, median: 0, betterPct: 0 });
}
