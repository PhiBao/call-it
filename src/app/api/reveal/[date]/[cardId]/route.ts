import { NextResponse } from "next/server";
import { CentaurApiError } from "@/lib/centaur/client";
import { buildReveal } from "@/lib/centaur/reveal";
import { getPool } from "@/lib/centaur/pool";
import { cardIdSchema, dateSchema, isPlayableDate } from "@/lib/validation";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ date: string; cardId: string }> },
) {
  const limit = rateLimit(clientKey(request));
  if (!limit.ok) {
    return NextResponse.json(
      { error: { code: "RATE_LIMITED", message: "Slow down a moment." } },
      { status: 429, headers: { "Retry-After": String(Math.ceil(limit.retryAfterMs / 1000)) } },
    );
  }
  const { date, cardId } = await params;
  if (!dateSchema.safeParse(date).success || !isPlayableDate(date)) {
    return NextResponse.json(
      { error: { code: "INVALID_DATE", message: "date must be a real past day (YYYY-MM-DD)" } },
      { status: 400 },
    );
  }
  if (!cardIdSchema.safeParse(cardId).success) {
    return NextResponse.json(
      { error: { code: "INVALID_CARD", message: "unknown card" } },
      { status: 400 },
    );
  }

  try {
    const pool = await getPool(date);
    const reveal = await buildReveal(date, cardId, pool);
    if (!reveal) {
      return NextResponse.json({ error: { code: "CARD_NOT_FOUND", message: "unknown card" } }, { status: 404 });
    }
    return NextResponse.json(reveal, {
      headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" },
    });
  } catch (err) {
    console.error("reveal build failed", {
      date,
      cardId,
      error: err instanceof CentaurApiError ? { status: err.status, code: err.code, requestId: err.requestId } : String(err),
    });
    return NextResponse.json(
      { error: { code: "UPSTREAM_UNAVAILABLE", message: "The tape is jammed. Try again in a moment." } },
      { status: 502 },
    );
  }
}
