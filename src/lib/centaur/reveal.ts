import { centaur, CentaurApiError } from "@/lib/centaur/client";
import { fetchCandidatePool, type Candidate } from "@/lib/centaur/candidates";
import { cardIdFor, selectCandidates } from "@/lib/centaur/deck";
import type { Paginated, ThesisRow, TradeEvent, TraderStats } from "@/lib/centaur/types";
import type { Reveal } from "@/lib/game/contracts";

export function toArgument(thesis: ThesisRow): Reveal["arguments"][number] {
  return {
    id: thesis.id,
    side: thesis.side,
    title: thesis.title,
    backers: thesis.backerCount,
    status: thesis.status,
  };
}

async function safely<T>(job: Promise<T>, fallback: T): Promise<T> {
  try {
    return await job;
  } catch (err) {
    console.error("reveal auxiliary read failed", err instanceof CentaurApiError ? { status: err.status, code: err.code } : err);
    return fallback;
  }
}

/**
 * Rebuilds the deterministic deck for the date, finds the card, and returns the
 * declassified data. Identity never leaves this function before the player commits.
 */
export async function buildReveal(date: string, cardId: string, pool?: Candidate[]): Promise<Reveal | null> {
  const candidates = pool ?? (await fetchCandidatePool(date));
  const selected = selectCandidates(date, candidates);
  const index = selected.findIndex((candidate, i) => cardIdFor(date, i, candidate.eventId) === cardId);
  if (index < 0) return null;
  const card = selected[index];

  const [overall, onAsset, events, argumentsRead] = await Promise.all([
    safely(
      centaur.get<Paginated<TraderStats>>("/v2/traders/stats", { traderIds: String(card.traderId) }),
      { results: [], meta: { hasMore: false, nextCursor: null } },
    ),
    safely(
      centaur.get<Paginated<TraderStats>>("/v2/traders/stats", {
        traderIds: String(card.traderId),
        assetIds: String(card.assetId),
      }),
      { results: [], meta: { hasMore: false, nextCursor: null } },
    ),
    safely(
      centaur.get<Paginated<TradeEvent>>("/v2/events", {
        positionIds: String(card.positionId),
        limit: 100,
      }),
      { results: [], meta: { hasMore: false, nextCursor: null } },
    ),
    safely(centaur.get<{ theses: ThesisRow[] }>(`/v2/assets/${card.assetId}/theses`, { limit: 3 }), { theses: [] }),
  ]);

  const stats7 = overall.results[0]?.summary.timeBasedPerformances["7D"] ?? null;
  const stats30 = overall.results[0]?.summary.timeBasedPerformances["30D"] ?? null;
  const asset7 = onAsset.results[0]?.summary.timeBasedPerformances["7D"] ?? null;

  const lifecycle = [...events.results]
    .sort((a, b) => Date.parse(a.timeOfEvent) - Date.parse(b.timeOfEvent))
    .map((event) => ({ type: event.type, at: event.timeOfEvent, price: event.price }));

  return {
    cardId,
    trader: {
      name: card.trader.name,
      handle: card.trader.handle,
      platform: card.platform,
      followers: card.trader.followers,
      avatarUrl: card.trader.avatarUrl,
      profileUrl: card.trader.profileUrl,
    },
    record: {
      w7: stats7?.winRatePercentage ?? card.trader.w7,
      n7: stats7?.positionsCount ?? card.trader.n7,
      w30: stats30?.winRatePercentage ?? null,
      n30: stats30?.positionsCount ?? 0,
      assetW7: asset7?.winRatePercentage ?? null,
      assetN7: asset7?.positionsCount ?? 0,
    },
    position: {
      direction: card.direction,
      openAt: card.openAt,
      openPrice: card.openPrice,
      quoteSymbol: card.quoteSymbol,
      perf: card.perf,
      lifecycle,
    },
    source: { url: card.sourceUrl, platform: card.platform },
    arguments: argumentsRead.theses.slice(0, 3).map(toArgument),
  };
}
