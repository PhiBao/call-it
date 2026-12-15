import { Card } from "@/components/Card";
import { Wordmark } from "@/components/Wordmark";
import type { DeckCard } from "@/lib/game/contracts";

const sample: DeckCard = {
  id: "10ad14a40568b945",
  index: 0,
  asset: { symbol: "BTC", name: "Bitcoin", className: "crypto", logoUrl: null },
  postText:
    "Last time I was this down on $BTC I literally touched grass the day of and went to a national forest\n\nBottom signal",
  postedAt: "2026-11-30T21:03:54.000Z",
  platform: "X",
};

export default function Home() {
  return (
    <main className="mx-auto max-w-[600px] px-4 py-10 sm:px-6">
      <header className="mb-6 flex items-baseline justify-between">
        <Wordmark className="text-2xl" />
        <span className="micro text-ink-3">DEC 15 · 2026</span>
      </header>
      <Card card={sample}>
        <div className="flex gap-2">
          <button className="flex-1 border border-ink bg-ink px-4 py-3 text-sm font-medium text-paper">
            FOLLOW
          </button>
          <button className="flex-1 border border-ink bg-card px-4 py-3 text-sm font-medium text-ink">
            FADE
          </button>
        </div>
      </Card>
    </main>
  );
}
