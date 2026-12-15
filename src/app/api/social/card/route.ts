import { NextResponse } from "next/server";
import { z } from "zod";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { cardAggregate, tallyCard } from "@/lib/social/store";
import { cardIdSchema, dateSchema, isPlayableDate } from "@/lib/validation";

const bodySchema = z.object({
  date: dateSchema,
  cardId: cardIdSchema,
  choice: z.enum(["follow", "fade"]),
});

function limited(request: Request) {
  const limit = rateLimit(clientKey(request));
  if (limit.ok) return null;
  return NextResponse.json(
    { error: { code: "RATE_LIMITED", message: "Slow down a moment." } },
    { status: 429, headers: { "Retry-After": String(Math.ceil(limit.retryAfterMs / 1000)) } },
  );
}

export async function GET(request: Request) {
  const blocked = limited(request);
  if (blocked) return blocked;
  const url = new URL(request.url);
  const date = url.searchParams.get("date") ?? "";
  const cardId = url.searchParams.get("cardId") ?? "";
  if (!dateSchema.safeParse(date).success || !cardIdSchema.safeParse(cardId).success) {
    return NextResponse.json({ error: { code: "INVALID_INPUT", message: "date and cardId required" } }, { status: 400 });
  }
  const aggregate = await cardAggregate(date, cardId);
  if (!aggregate) return NextResponse.json({ follow: 0, fade: 0, total: 0 });
  return NextResponse.json(aggregate, { headers: { "Cache-Control": "public, s-maxage=60" } });
}

export async function POST(request: Request) {
  const blocked = limited(request);
  if (blocked) return blocked;
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success || !isPlayableDate(parsed.data.date)) {
    return NextResponse.json({ error: { code: "INVALID_INPUT", message: "bad card record" } }, { status: 400 });
  }
  const ok = await tallyCard(parsed.data.date, parsed.data.cardId, parsed.data.choice);
  return NextResponse.json({ ok });
}
