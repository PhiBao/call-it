import { NextResponse } from "next/server";
import { buildDeck } from "@/lib/centaur/deck";
import { CentaurApiError } from "@/lib/centaur/client";
import { dateSchema, isPlayableDate } from "@/lib/validation";

export async function GET(_request: Request, { params }: { params: Promise<{ date: string }> }) {
  const { date } = await params;
  if (!dateSchema.safeParse(date).success || !isPlayableDate(date)) {
    return NextResponse.json(
      { error: { code: "INVALID_DATE", message: "date must be a real past day (YYYY-MM-DD)" } },
      { status: 400 },
    );
  }

  try {
    const deck = await buildDeck(date);
    return NextResponse.json(deck, {
      headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" },
    });
  } catch (err) {
    console.error("deck build failed", {
      date,
      error: err instanceof CentaurApiError ? { status: err.status, code: err.code, requestId: err.requestId } : String(err),
    });
    return NextResponse.json(
      { error: { code: "UPSTREAM_UNAVAILABLE", message: "The tape is jammed. Try again in a moment." } },
      { status: 502 },
    );
  }
}
