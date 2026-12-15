import { centaur, chunk } from "@/lib/centaur/client";
import type {
  Asset,
  Paginated,
  Position,
  SourceMessage,
  TradeEvent,
  TraderStats,
} from "@/lib/centaur/types";

export type Candidate = {
  eventId: number;
  positionId: number;
  traderId: number;
  assetId: number;
  messageId: string;
  postedAt: string;
  openAt: string;
  openPrice: number | null;
  quoteSymbol: string;
  platform: "X" | "TELEGRAM";
  postText: string;
  sourceUrl: string | null;
  direction: "long" | "short";
  perf: { d1: number | null; d7: number; d30: number | null };
  trader: {
    name: string;
    handle: string | null;
    profileUrl: string | null;
    avatarUrl: string | null;
    followers: number | null;
    w7: number | null;
    n7: number;
  };
  asset: { symbol: string; name: string; className: string; logoUrl: string | null };
};

export type PoolOptions = {
  lookbackDays?: number; // window length before the 7D cutoff
  minTraderSample?: number;
  maxEvents?: number;
};

const DAY_MS = 86_400_000;
const ids = (n: number) => String(n);

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const SIGNAL_WORDS =
  /\b(long|short|buy|sell|bid|ask|entry|target|stop|stop-?loss|tp\d?|sl|add|adding|added|trim|trimming|closed|closing|take profit|leverage|liq|liquidation|breakout|breakdown|support|resistance|range|dip|rally|setup|position|trade)\b/i;
const PRICE_LIKE = /\$\s?\d|\d+(?:\.\d+)?\s?(?:k|m|x)\b|\d+(?:\.\d+)?%/i;

/** A card is only worth playing when the post reads like a trade, not a musing. */
export function hasSignal(text: string): boolean {
  return SIGNAL_WORDS.test(text) || PRICE_LIKE.test(text);
}

/** A call card is only useful when the post actually talks about the asset. */
export function mentionsAsset(text: string, symbol: string, name: string): boolean {
  const lower = text.toLowerCase();
  const sym = symbol.toLowerCase();
  if (sym.length >= 2 && new RegExp(`(^|[^a-z0-9])${escapeRegExp(sym)}([^a-z0-9]|$)`).test(lower)) return true;
  const firstWord = name.toLowerCase().split(/[^a-z0-9]+/)[0] ?? "";
  return firstWord.length >= 4 && lower.includes(firstWord);
}

function isoDay(date: string, offsetDays: number): string {
  const t = Date.parse(`${date}T00:00:00.000Z`);
  return new Date(t + offsetDays * DAY_MS).toISOString().replace(".000Z", "Z");
}

async function fetchOpenEvents(startTime: string, endTime: string, maxEvents: number): Promise<TradeEvent[]> {
  const out: TradeEvent[] = [];
  let cursor: string | undefined;
  while (out.length < maxEvents) {
    const page = await centaur.get<Paginated<TradeEvent>>("/v2/events", {
      startTime,
      endTime,
      limit: 100,
      cursor,
    });
    out.push(...page.results);
    if (!page.meta.nextCursor) break;
    cursor = page.meta.nextCursor;
  }
  return out
    .filter((e) => e.type === "open" && e.messageId && e.positionId)
    .sort((a, b) => a.id - b.id)
    .slice(0, maxEvents);
}

async function fetchPositions(positionIds: number[]): Promise<Map<number, Position>> {
  const map = new Map<number, Position>();
  for (const part of chunk(positionIds, 50)) {
    const page = await centaur.get<Paginated<Position>>("/v2/positions", {
      positionIds: part.join(","),
      limit: 100,
    });
    for (const p of page.results) map.set(p.id, p);
    // follow pagination if the API splits the selection
    let next = page.meta.nextCursor;
    while (next) {
      const more = await centaur.get<Paginated<Position>>("/v2/positions", {
        positionIds: part.join(","),
        limit: 100,
        cursor: next,
      });
      for (const p of more.results) map.set(p.id, p);
      next = more.meta.nextCursor;
    }
  }
  return map;
}

async function fetchMessages(messageIds: string[]): Promise<Map<string, SourceMessage>> {
  const map = new Map<string, SourceMessage>();
  for (const part of chunk(messageIds, 50)) {
    const page = await centaur.get<Paginated<SourceMessage>>("/v2/messages", { ids: part.join(",") });
    for (const m of page.results) map.set(m.id, m);
  }
  return map;
}

async function fetchTraderStats(traderIds: number[]): Promise<Map<number, TraderStats>> {
  const map = new Map<number, TraderStats>();
  for (const part of chunk(traderIds, 50)) {
    const page = await centaur.get<Paginated<TraderStats>>("/v2/traders/stats", { traderIds: part.join(",") });
    for (const t of page.results) map.set(t.traderId, t);
  }
  return map;
}

async function fetchAssets(assetIds: number[]): Promise<Map<number, Asset>> {
  const map = new Map<number, Asset>();
  for (const part of chunk(assetIds, 50)) {
    const page = await centaur.get<Paginated<Asset>>("/v2/assets", { assetIds: part.join(",") });
    for (const a of page.results) map.set(a.id, a);
  }
  return map;
}

/**
 * Builds the raw candidate pool for one game date: open calls from positions
 * old enough to have a ready 7D evaluation, joined with their message, trader
 * stats and asset. Pure reads, no selection or masking (that is deck.ts).
 */
export async function fetchCandidatePool(date: string, opts: PoolOptions = {}): Promise<Candidate[]> {
  const lookbackDays = opts.lookbackDays ?? 21;
  const minSample = opts.minTraderSample ?? 20;
  const maxEvents = opts.maxEvents ?? 200;

  const start = isoDay(date, -lookbackDays);
  const end = isoDay(date, -7);
  const events = await fetchOpenEvents(start, end, maxEvents);
  if (events.length === 0) return [];

  const positionIds = [...new Set(events.map((e) => e.positionId as number))];
  const messageIds = [...new Set(events.map((e) => e.messageId as string))];
  const traderIds = [...new Set(events.map((e) => e.traderId))];
  const assetIds = [...new Set(events.map((e) => e.assetId))];

  const [positions, messages, stats, assets] = await Promise.all([
    fetchPositions(positionIds),
    fetchMessages(messageIds),
    fetchTraderStats(traderIds),
    fetchAssets(assetIds),
  ]);

  const out: Candidate[] = [];
  for (const event of events) {
    const position = positions.get(event.positionId as number);
    const message = messages.get(event.messageId as string);
    const traderStats = stats.get(event.traderId);
    const asset = assets.get(event.assetId);

    const p7 = position?.timeBasedPerformances?.["7D"];
    if (!position || !message || !traderStats || !asset) continue;
    if (!p7 || p7.status !== "ready" || typeof p7.returnPercentage !== "number") continue;

    const preview = message.source.preview;
    const text = preview?.text?.trim();
    const identity = message.source.identity;
    if (!text || text.length < 40 || text.length > 800) continue;
    if (!mentionsAsset(text, asset.instruments?.find((i) => i.isMain)?.ticker ?? asset.symbol ?? "", asset.name)) continue;
    if (!hasSignal(text)) continue;

    const s7 = traderStats.summary.timeBasedPerformances["7D"];
    if (!s7 || s7.positionsCount < minSample || s7.winRatePercentage == null) continue;

    out.push({
      eventId: event.id,
      positionId: position.id,
      traderId: event.traderId,
      assetId: event.assetId,
      messageId: message.id,
      postedAt: preview?.writtenAt ?? position.openAt,
      openAt: position.openAt,
      openPrice: position.openPrice,
      quoteSymbol: position.quoteSymbol ?? "",
      platform: message.source.platform,
      postText: text,
      sourceUrl: preview?.url ?? null,
      direction: position.direction,
      perf: {
        d1: position.timeBasedPerformances?.["1D"]?.returnPercentage ?? null,
        d7: p7.returnPercentage,
        d30: position.timeBasedPerformances?.["30D"]?.returnPercentage ?? null,
      },
      trader: {
        name: identity.displayName ?? "Unknown",
        handle: identity.handle,
        profileUrl: identity.profileUrl,
        avatarUrl: identity.avatarUrl,
        followers: identity.audienceCount,
        w7: s7.winRatePercentage,
        n7: s7.positionsCount,
      },
      asset: {
        symbol: asset.instruments?.find((i) => i.isMain)?.ticker ?? asset.symbol ?? ids(asset.id),
        name: asset.name,
        className: asset.resolvedAssetClass ?? asset.assetClass ?? "other",
        logoUrl: asset.logoUrl ?? null,
      },
    });
  }
  return out;
}
