import { createHash } from "node:crypto";
import type { Candidate } from "@/lib/centaur/candidates";
import { fetchCandidatePool } from "@/lib/centaur/candidates";
import { redactIdentity } from "@/lib/centaur/redact";
import type { AssetClass, Deck, DeckCard } from "@/lib/game/contracts";
import { hashString } from "@/lib/prng";

const CARDS_PER_DAY = 5;
const ROTATION: AssetClass[] = ["commodities", "indices", "fx"];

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

type MaskedCandidate = Candidate & { maskedText: string; className: AssetClass };

function maskCandidates(pool: Candidate[]): MaskedCandidate[] {
  const out: MaskedCandidate[] = [];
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

function seededOrder(items: MaskedCandidate[], date: string): MaskedCandidate[] {
  return [...items].sort((a, b) => {
    const ha = hashString(`${date}:${a.eventId}`);
    const hb = hashString(`${date}:${b.eventId}`);
    return ha - hb || a.eventId - b.eventId;
  });
}

function cardId(date: string, index: number, eventId: number): string {
  return createHash("sha256").update(`${date}:${index}:${eventId}`).digest("hex").slice(0, 16);
}

/** Pure selection: deterministic for a date and a candidate pool. */
export function buildDeckFromPool(date: string, pool: Candidate[]): Deck {
  const ordered = seededOrder(maskCandidates(pool), date);
  const picked: MaskedCandidate[] = [];
  const traders = new Set<number>();
  const assets = new Set<number>();

  const take = (candidate: MaskedCandidate | undefined) => {
    if (!candidate) return;
    if (traders.has(candidate.traderId) || assets.has(candidate.assetId)) return;
    traders.add(candidate.traderId);
    assets.add(candidate.assetId);
    picked.push(candidate);
  };

  const firstOfClass = (className: AssetClass) =>
    ordered.find(
      (c) => c.className === className && !traders.has(c.traderId) && !assets.has(c.assetId),
    );

  take(firstOfClass("crypto"));
  take(firstOfClass("stocks"));
  const dayOfMonth = Number(date.slice(8, 10));
  take(firstOfClass(ROTATION[dayOfMonth % ROTATION.length]));

  for (const candidate of ordered) {
    if (picked.length >= CARDS_PER_DAY) break;
    take(candidate);
  }

  const cards: DeckCard[] = picked.slice(0, CARDS_PER_DAY).map((candidate, index) => ({
    id: cardId(date, index, candidate.eventId),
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
  }));

  return { date, cards };
}

/** Server-only: fetch live candidates and build the day's deck. */
export async function buildDeck(date: string): Promise<Deck> {
  const pool = await fetchCandidatePool(date);
  return buildDeckFromPool(date, pool);
}
