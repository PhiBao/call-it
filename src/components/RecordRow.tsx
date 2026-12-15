import type { Reveal } from "@/lib/game/contracts";

const count = new Intl.NumberFormat("en");

function pct(value: number | null): string {
  return value == null ? "n/a" : `${value.toFixed(0)}%`;
}

export function RecordRow({ record, assetSymbol }: { record: Reveal["record"]; assetSymbol: string }) {
  const cells = [
    { label: "7D win rate", value: pct(record.w7) },
    { label: "Sample", value: count.format(record.n7) },
    { label: `On ${assetSymbol}`, value: pct(record.assetW7) },
  ];
  return (
    <dl className="grid grid-cols-3 divide-x divide-rule border-y hairline">
      {cells.map((cell) => (
        <div key={cell.label} className="px-2 py-2 first:pl-0 last:pr-0 sm:px-3">
          <dt className="micro text-ink-3">{cell.label}</dt>
          <dd className="numeric mt-0.5 text-base text-ink sm:text-lg">{cell.value}</dd>
        </div>
      ))}
    </dl>
  );
}
