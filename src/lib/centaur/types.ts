/** Minimal Centaur REST v2 response types used by this app. */

export type CentaurEnvelope<T> = {
  success: boolean;
  data: T;
  requestId?: string;
};

export type Paginated<T> = {
  results: T[];
  meta: {
    hasMore: boolean;
    nextCursor: string | null;
    serverTime?: string;
    appliedTimeRange?: { startTime: string; endTime: string };
  };
};

export type Platform = "X" | "TELEGRAM";

export type TradeEvent = {
  id: number;
  type: string; // open | increase | decrease | close
  direction: "long" | "short";
  price: number | null;
  quoteSymbol: string | null;
  timeOfEvent: string;
  positionId: number | null;
  traderId: number;
  assetId: number;
  messageId: string | null;
};

export type TimeBasedPerf = {
  window: "1D" | "7D" | "30D";
  status: string; // ready | ...
  returnPercentage: number | null;
} | null;

export type Position = {
  id: number;
  direction: "long" | "short";
  openAt: string;
  openPrice: number | null;
  quoteSymbol: string | null;
  closeAt?: string | null;
  timeBasedPerformances?: Record<string, TimeBasedPerf>;
  currentPrice?: number | null;
  currentReturnPercentage?: number | null;
  traderId: number;
  assetId: number;
};

export type SourceIdentity = {
  platform: Platform;
  sourceIdentityId: string;
  displayName: string | null;
  handle: string | null;
  avatarUrl: string | null;
  profileUrl: string | null;
  audienceCount: number | null;
};

export type SourceMessage = {
  id: string;
  traderId: number;
  source: {
    platform: Platform;
    identity: SourceIdentity;
    preview: {
      platform: Platform;
      writtenAt: string;
      url: string | null;
      text: string | null;
      attachments: unknown[];
    } | null;
  };
};

export type TraderStats = {
  traderId: number;
  source: SourceIdentity;
  tags?: string[];
  summary: {
    timeBasedPerformances: Record<
      "1D" | "7D" | "30D",
      {
        window: string;
        averageReturnPercentage: number | null;
        medianReturnPercentage: number | null;
        winRatePercentage: number | null;
        sharpeRatio: number | null;
        positionsCount: number;
        coverage?: { sampledPositionsCount: number; scoredPositionsCount: number; ratio: number };
      } | null
    >;
    assetFocus?: { assetId: number; positionsCount: number; sharePercentage: number }[];
  };
};

export type ThesisRow = {
  id: number;
  assetId: number;
  kind: string;
  side: "long" | "short" | "both";
  title: string;
  statement: string;
  status: string;
  importance: number;
  backerCount: number;
  horizon: string | null;
  category: string | null;
  end: { at: string; reason: string } | null;
};

export type Asset = {
  id: number;
  symbol: string | null;
  name: string;
  slug?: string;
  logoUrl?: string | null;
  assetClass?: string;
  resolvedAssetClass?: string;
  instruments?: { ticker: string; isMain: boolean }[];
};
