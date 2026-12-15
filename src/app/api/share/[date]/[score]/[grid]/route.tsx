import { ImageResponse } from "next/og";
import { NextResponse } from "next/server";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { dateSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

const PAPER = "#F2EDDF";
const INK = "#191712";
const INK_3 = "#6E6757";
const RULE = "#D9D1BC";
const PROFIT = "#1F6B45";
const LOSS = "#A02C1C";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ date: string; score: string; grid: string }> },
) {
  const limit = rateLimit(clientKey(request));
  if (!limit.ok) {
    return NextResponse.json(
      { error: { code: "RATE_LIMITED", message: "Slow down a moment." } },
      { status: 429, headers: { "Retry-After": String(Math.ceil(limit.retryAfterMs / 1000)) } },
    );
  }

  const { date, score, grid } = await params;
  if (
    !dateSchema.safeParse(date).success ||
    !/^-?\d{1,4}$/.test(score) ||
    !/^[01]{1,5}$/.test(grid)
  ) {
    return NextResponse.json({ error: { code: "INVALID_CARD", message: "bad share card" } }, { status: 400 });
  }

  const label = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" })
    .format(new Date(`${date}T00:00:00.000Z`))
    .toUpperCase();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: PAPER,
          color: INK,
          padding: 56,
          borderWidth: 1,
          borderStyle: "solid",
          borderColor: RULE,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20, letterSpacing: 3, color: INK_3 }}>
          <span>CENTAUR BUILDER CHALLENGE</span>
          <span>{label} · 2026</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
            <span style={{ fontSize: 84, fontWeight: 700, letterSpacing: -3 }}>CALL IT.</span>
            <span style={{ fontSize: 24, color: INK_3 }}>read the call. make yours.</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
            <span style={{ fontSize: 150, fontWeight: 700, letterSpacing: -6 }}>{score}</span>
            <span style={{ fontSize: 30, color: INK_3 }}>pts</span>
            <div style={{ display: "flex", gap: 10 }}>
              {grid.split("").map((bit, i) => (
                <div
                  key={i}
                  style={{ width: 46, height: 46, backgroundColor: bit === "1" ? PROFIT : LOSS }}
                />
              ))}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20, color: INK_3 }}>
          <span>Real trader calls. Name hidden until after your call.</span>
          <span>call-it-sigma.vercel.app</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
