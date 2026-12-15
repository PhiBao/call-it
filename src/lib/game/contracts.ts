export type AssetClass = "crypto" | "stocks" | "indices" | "commodities" | "fx" | "other";

export type DeckCard = {
  id: string;
  index: number;
  asset: { symbol: string; name: string; className: AssetClass; logoUrl: string | null };
  postText: string;
  postedAt: string;
  platform: "X" | "TELEGRAM";
};

export type Deck = {
  date: string;
  cards: DeckCard[];
};

export type Reveal = {
  cardId: string;
  trader: {
    name: string;
    handle: string | null;
    platform: "X" | "TELEGRAM";
    followers: number | null;
    avatarUrl: string | null;
    profileUrl: string | null;
  };
  record: {
    w7: number | null;
    n7: number;
    w30: number | null;
    n30: number;
    assetW7: number | null;
    assetN7: number;
  };
  position: {
    direction: "long" | "short";
    openAt: string;
    openPrice: number | null;
    quoteSymbol: string;
    perf: { d1: number | null; d7: number; d30: number | null };
    lifecycle: { type: string; at: string; price: number | null }[];
  };
  source: { url: string | null; platform: string };
  arguments: { id: number; side: string; title: string; backers: number; status: string }[];
};

export type Choice = "follow" | "fade";
export type Confidence = 1 | 2 | 3;

export type CardAggregate = { follow: number; fade: number; total: number };
export type DayStats = { players: number; median: number; betterPct: number };
