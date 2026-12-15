import type { DeckCard } from "@/lib/game/contracts";

export function AssetChip({ asset }: { asset: DeckCard["asset"] }) {
  return (
    <span className="micro inline-flex max-w-[62%] items-center gap-1.5 border border-rule bg-paper-deep/60 px-2 py-1 text-ink-2">
      {asset.logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={asset.logoUrl} alt="" width={14} height={14} className="h-3.5 w-3.5 shrink-0 object-contain" />
      ) : null}
      <span className="text-ink">{asset.symbol}</span>
      <span aria-hidden>·</span>
      <span className="truncate normal-case tracking-normal">{asset.name}</span>
      <span aria-hidden>·</span>
      <span>{asset.className}</span>
    </span>
  );
}
