import { writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { buildDeck } from "../src/lib/centaur/deck";
import { getRequestCount } from "../src/lib/centaur/client";
import { buildReveal } from "../src/lib/centaur/reveal";

const DAY_MS = 86_400_000;

function defaultDate(): string {
  return new Date(Date.now() - 8 * DAY_MS).toISOString().slice(0, 10);
}

async function main() {
  const { values } = parseArgs({
    options: {
      date: { type: "string" },
      out: { type: "string" },
      "reveal-out": { type: "string" },
    },
  });
  const date = values.date ?? defaultDate();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`))) {
    console.error(`invalid --date: ${date}`);
    process.exit(1);
  }

  const started = Date.now();
  const deck = await buildDeck(date);

  let revealLine = "";
  if (values["reveal-out"] && deck.cards[0]) {
    const reveal = await buildReveal(date, deck.cards[0].id);
    if (!reveal) throw new Error("reveal missing for the first card");
    writeFileSync(values["reveal-out"], `${JSON.stringify(reveal, null, 2)}\n`);
    revealLine = `\nreveal: ${values["reveal-out"]} · ${reveal.trader.name} · 7D ${reveal.position.perf.d7.toFixed(2)}%`;
  }

  if (values.out) writeFileSync(values.out, `${JSON.stringify(deck, null, 2)}\n`);

  console.log(`CALL IT deck · ${date}`);
  console.log(
    `cards: ${deck.cards.length} · Centaur requests: ${getRequestCount()} · ${Date.now() - started}ms · written: ${values.out ?? "(stdout only)"}`,
  );
  deck.cards.forEach((card, i) =>
    console.log(`${i + 1}. ${card.asset.symbol} (${card.asset.className}) · ${card.platform} · masked text ${card.postText.length} chars`),
  );
  if (revealLine) console.log(revealLine.replace(/^\n/, ""));

  if (deck.cards.length < 5) {
    console.error(`SPIKE FAIL: only ${deck.cards.length} cards`);
    process.exit(2);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
