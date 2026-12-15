export function Stamp({
  label,
  value,
  tone,
}: {
  label: "PROFIT" | "LOSS";
  value: string;
  tone: "profit" | "loss";
}) {
  const color = tone === "profit" ? "border-profit text-profit" : "border-loss text-loss";
  return (
    <span
      className={`animate-stamp inline-block shrink-0 rotate-[-3deg] border-[3px] border-double px-2 py-0.5 font-mono text-[11px] font-medium uppercase leading-tight tracking-[0.14em] ${color}`}
    >
      {label} {value}
    </span>
  );
}
