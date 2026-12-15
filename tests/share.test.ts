import { describe, expect, it } from "vitest";
import { shareText } from "../src/lib/game/share";

describe("shareText", () => {
  it("builds the wordle-style card", () => {
    const text = shareText({
      date: "2026-12-15",
      outcomes: [{ profitable: true }, { profitable: false }, { profitable: true }, { profitable: true }, { profitable: false }],
      total: 342,
      streak: 4,
      url: "https://call-it-sigma.vercel.app/play/2026-12-15?s=342",
    });
    expect(text).toBe("CALL IT · Dec 15\n🟩🟥🟩🟩🟥 · 342 pts\nStreak 4\nhttps://call-it-sigma.vercel.app/play/2026-12-15?s=342");
  });

  it("handles a single card", () => {
    const text = shareText({
      date: "2026-01-02",
      outcomes: [{ profitable: false }],
      total: -20,
      streak: 0,
      url: "https://example.com",
    });
    expect(text.split("\n")[0]).toBe("CALL IT · Jan 2");
    expect(text.split("\n")[1]).toBe("🟥 · -20 pts");
  });
});
