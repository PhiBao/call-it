import { parseArgs } from "node:util";
import { fetchCandidatePool } from "../src/lib/centaur/candidates";
import { getRequestCount } from "../src/lib/centaur/client";

const DAY_MS = 86_400_000;

function defaultDate(): string {
  return new Date(Date.now() - 8 * DAY_MS).toISOString().slice(0, 10);
}

/** Throwaway mask for the spike; the real redaction lands in T04. */
function crudeMask(text: string, handle: string | null, name: string): string {
  let out = text;
  for (const token of [handle ? `@${handle}` : null, handle, name]) {
    if (token && token.length > 2) {
      out = out.replaceAll(new RegExp(token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), "██████");
    }
  }
  return out.replace(/\s+/g, " ").trim();
}

async function main() {
  const { values } = parseArgs({ options: { date: { type: "string" } } });
  const date = values.date ?? defaultDate();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`))) {
    console.error(`invalid --date: ${date}`);
    process.exit(1);
  }

  const started = Date.now();
  const pool = await fetchCandidatePool(date);
  const ms = Date.now() - started;

  console.log(`CALL IT deck · ${date}`);
  console.log(`pool: ${pool.length} candidates · ${getRequestCount()} Centaur requests · ${ms}ms`);

  const seen = new Set<number>();
  const seenAsset = new Set<number>();
  const picks = [];
  for (const c of pool) {
    if (seen.has(c.traderId) || seenAsset.has(c.assetId)) continue;
    seen.add(c.traderId);
    seenAsset.add(c.assetId);
    picks.push(c);
    if (picks.length === 5) break;
  }

  picks.forEach((c, i) => {
    const masked = crudeMask(c.postText, c.trader.handle, c.trader.name);
    console.log(
      `${i + 1}. ${c.asset.symbol} (${c.asset.className}) · 7D ${c.perf.d7 >= 0 ? "+" : ""}${c.perf.d7.toFixed(2)}% · ` +
        `trader 7D ${c.trader.w7?.toFixed(1)}% (n=${c.trader.n7}) · masked text ${masked.length} chars · ${c.platform}`,
    );
  });

  if (picks.length < 5) {
    console.error(`SPIKE FAIL: only ${picks.length} cards`);
    process.exit(2);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
