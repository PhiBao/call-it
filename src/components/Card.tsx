import type { ReactNode } from "react";
import { AssetChip } from "@/components/AssetChip";
import { PostText } from "@/components/PostText";
import { Redaction } from "@/components/Redaction";
import type { DeckCard } from "@/lib/game/contracts";

export type CardTrader = {
  name: string;
  handle: string | null;
  platform: "X" | "TELEGRAM";
  followers: number | null;
  avatarUrl: string | null;
};

const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
const dateTime = new Intl.DateTimeFormat("en-GB", {
  month: "short",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
  hour12: false,
});

export function Card({
  card,
  trader = null,
  stamp = null,
  children,
}: {
  card: DeckCard;
  trader?: CardTrader | null;
  stamp?: ReactNode;
  children?: ReactNode;
}) {
  const revealed = Boolean(trader);
  const caseNumber = card.id.slice(0, 4).toUpperCase();

  return (
    <article className="animate-advance border border-rule bg-card shadow-lift">
      <header className="flex items-center justify-between gap-3 border-b hairline px-5 py-3 sm:px-7">
        <span className="micro text-ink-3">Case No. {caseNumber}</span>
        <AssetChip asset={card.asset} />
      </header>

      <div className="flex items-center gap-3 border-b hairline px-5 py-3 sm:px-7">
        {trader?.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={trader.avatarUrl} alt="" width={32} height={32} className="h-8 w-8 rounded-[2px] object-cover" />
        ) : (
          <Redaction square revealed={revealed} />
        )}

        <div className="min-w-0 flex-1">
          <div className="flex min-h-5 items-baseline gap-2">
            {trader ? (
              <>
                <span className="truncate text-sm font-medium text-ink">{trader.name}</span>
                {trader.handle ? <span className="numeric shrink-0 text-xs text-ink-3">@{trader.handle}</span> : null}
              </>
            ) : (
              <Redaction className="w-[12ch]" />
            )}
          </div>
          <div className="micro mt-0.5 flex flex-wrap items-center gap-x-1.5 text-ink-3">
            <span>{trader?.platform ?? card.platform}</span>
            <span aria-hidden>·</span>
            <span>{dateTime.format(new Date(card.postedAt))} UTC</span>
            {trader?.followers ? (
              <>
                <span aria-hidden>·</span>
                <span>{compact.format(trader.followers)} followers</span>
              </>
            ) : null}
          </div>
        </div>

        {stamp}
      </div>

      <div className="px-5 py-5 sm:px-7 sm:py-6">
        <PostText text={card.postText} />
      </div>

      {children ? <div className="border-t hairline px-5 py-4 sm:px-7">{children}</div> : null}
    </article>
  );
}
