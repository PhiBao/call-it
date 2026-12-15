import { describe, expect, it } from "vitest";
import { decodeEntities, redactIdentity, stripHtml } from "../src/lib/centaur/redact";

const LONG = "Bitcoin is holding the range low here and I am adding on this retest with a stop under the weekly open.";

describe("stripHtml and decodeEntities", () => {
  it("removes the telegram tag subset", () => {
    expect(stripHtml("<b>ETH</b> &amp; BTC <i>now</i>")).toBe(" ETH  &amp; BTC  now ");
  });

  it("decodes entities exactly once", () => {
    expect(decodeEntities("A &amp; B &lt; C &gt; D &quot;E&quot; &#39;F&#39;")).toBe(
      "A & B < C > D \"E\" 'F'",
    );
    expect(decodeEntities("&amp;lt;")).toBe("&lt;");
  });
});

describe("redactIdentity", () => {
  it("removes @handle, bare handle, name and profile URLs", () => {
    const text = `Follow @MoonshotMax and MoonshotMax on x.com/moonshotmax or https://x.com/moonshotmax - Moonshot Max says: ${LONG}`;
    const out = redactIdentity(text, {
      handle: "moonshotmax",
      displayName: "Moonshot Max",
      profileUrl: "https://x.com/moonshotmax",
    });
    expect(out).toBeTruthy();
    const lower = (out as string).toLowerCase();
    expect(lower).not.toContain("moonshotmax");
    expect(lower).not.toContain("moonshot max");
  });

  it("is case-insensitive and handles telegram links", () => {
    const out = redactIdentity(
      `Join t.me/CryptoTom now. CryptoTOM is back. ${LONG}`,
      { handle: "cryptotom", displayName: "Crypto Tom" },
    );
    expect(out).toBeTruthy();
    expect((out as string).toLowerCase()).not.toContain("cryptotom");
  });

  it("returns null when too little text remains", () => {
    expect(redactIdentity("@someone long", { handle: "someone" })).toBeNull();
  });

  it("returns null when the name survives in a form it cannot mask", () => {
    // handle shorter than 4 chars is only masked with @, so the bare handle survives -> null
    const out = redactIdentity(`Buying SOL here. sol sol sol. ${LONG}`, { handle: "sol" });
    expect(out).toBeNull();
  });

  it("keeps clean text untouched and escapes regex characters in names", () => {
    const out = redactIdentity(` $1000+ plan by A.B. Capital. ${LONG}`, { displayName: "A.B. Capital" });
    expect(out).toBeTruthy();
    expect(out as string).not.toContain("A.B. Capital");
  });
});
