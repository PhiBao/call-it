import { createHash } from "node:crypto";
import type { Candidate } from "@/lib/centaur/candidates";
import { fetchCandidatePool } from "@/lib/centaur/candidates";
import { redactIdentity } from "@/lib/centaur/redact";
import type { AssetClass, Deck, DeckCard } from "@/lib/game/contracts";
import { hashString } from "@/lib/prng";

const CARDS_PER_DAY = 5;
const ROTATION: AssetClass[] = ["commodities", "indices", "fx"];

/** Recognizable tickers. When one is in the pool, the day should feel familiar. */
const HEADLINE_ASSETS = new Set([
  "BTC", "ETH", "SOL", "XRP", "DOGE",
  "NVDA", "TSLA", "AAPL", "MSFT", "META", "GOOGL", "AMZN",
  "GOLD", "SILVER", "WTI", "OIL",
  "SPX", "SP500", "NDX", "EURUSD", "USDJPY", "GBPUSD",
]);

function isHeadline(candidate: SelectedCandidate): boolean {
  return HEADLINE_ASSETS.has(candidate.asset.symbol.toUpperCase());
}

const CLASS_MAP: Record<string, AssetClass> = {
  crypto: "crypto",
  stocks: "stocks",
  equities: "stocks",
  indices: "indices",
  commodities: "commodities",
  fx: "fx",
};

export function normalizeAssetClass(raw: string): AssetClass {
  return CLASS_MAP[raw] ?? "other";
}

export type SelectedCandidate = Candidate & { maskedText: string; className: AssetClass };

function maskCandidates(pool: Candidate[]): SelectedCandidate[] {
  const out: SelectedCandidate[] = [];
  for (const candidate of pool) {
    const maskedText = redactIdentity(candidate.postText, {
      handle: candidate.trader.handle,
      displayName: candidate.trader.name,
      profileUrl: candidate.trader.profileUrl,
    });
    if (!maskedText) continue;
    out.push({ ...candidate, maskedText, className: normalizeAssetClass(candidate.asset.className) });
  }
  return out;
}

function seededOrder(items: SelectedCandidate[], date: string): SelectedCandidate[] {
  return [...items].sort((a, b) => {
    const ha = hashString(`${date}:${a.eventId}`);
    const hb = hashString(`${date}:${b.eventId}`);
    return ha - hb || a.eventId - b.eventId;
  });
}

export function cardIdFor(date: string, index: number, eventId: number): string {
  return createHash("sha256").update(`${date}:${index}:${eventId}`).digest("hex").slice(0, 16);
}

/** Pure selection: deterministic for a date and a candidate pool. */
export function selectCandidates(date: string, pool: Candidate[]): SelectedCandidate[] {
  const ordered = seededOrder(maskCandidates(pool), date);
  const picked: SelectedCandidate[] = [];
  const traders = new Set<number>();
  const assets = new Set<number>();

  const take = (candidate: SelectedCandidate | undefined) => {
    if (!candidate) return;
    if (traders.has(candidate.traderId) || assets.has(candidate.assetId)) return;
    traders.add(candidate.traderId);
    assets.add(candidate.assetId);
    picked.push(candidate);
  };

  const firstOfClass = (className: AssetClass) => {
    const inClass = ordered.filter(
      (c) => c.className === className && !traders.has(c.traderId) && !assets.has(c.assetId),
    );
    return inClass.find(isHeadline) ?? inClass[0];
  };

  take(firstOfClass("crypto"));
  take(firstOfClass("stocks"));
  const dayOfMonth = Number(date.slice(8, 10));
  take(firstOfClass(ROTATION[dayOfMonth % ROTATION.length]));

  for (const candidate of ordered.filter(isHeadline)) {
    if (picked.length >= CARDS_PER_DAY) break;
    take(candidate);
  }
  for (const candidate of ordered) {
    if (picked.length >= CARDS_PER_DAY) break;
    take(candidate);
  }

  return picked.slice(0, CARDS_PER_DAY);
}

function toDeckCard(date: string, index: number, candidate: SelectedCandidate): DeckCard {
  return {
    id: cardIdFor(date, index, candidate.eventId),
    index,
    asset: {
      symbol: candidate.asset.symbol,
      name: candidate.asset.name,
      className: candidate.className,
      logoUrl: candidate.asset.logoUrl,
    },
    postText: candidate.maskedText,
    postedAt: candidate.postedAt,
    platform: candidate.platform,
  };
}

export function buildDeckFromPool(date: string, pool: Candidate[]): Deck {
  const selected = selectCandidates(date, pool);
  return { date, cards: selected.map((candidate, index) => toDeckCard(date, index, candidate)) };
}

/** Server-only: build the day's deck, from a shared pool when one is given. */
export async function buildDeck(date: string, pool?: Candidate[]): Promise<Deck> {
  const candidates = pool ?? (await fetchCandidatePool(date));
  return buildDeckFromPool(date, candidates);
}
