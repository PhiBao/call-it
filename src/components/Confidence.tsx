import type { Confidence as ConfidenceValue } from "@/lib/game/contracts";

const LEVELS: { value: ConfidenceValue; label: string }[] = [
  { value: 1, label: "Low" },
  { value: 2, label: "Med" },
  { value: 3, label: "High" },
];

export function Confidence({
  value,
  onChange,
}: {
  value: ConfidenceValue | null;
  onChange: (confidence: ConfidenceValue) => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="micro shrink-0 text-ink-3">Conviction</span>
      <div role="group" aria-label="Conviction" className="grid flex-1 grid-cols-3 border border-rule-2">
        {LEVELS.map((level) => {
          const selected = value === level.value;
          return (
            <button
              key={level.value}
              type="button"
              data-action={`conf-${level.value}`}
              aria-pressed={selected}
              onClick={() => onChange(level.value)}
              className={`h-9 border-r border-rule-2 text-xs uppercase tracking-[0.08em] transition-colors last:border-r-0 ${
                selected ? "bg-ink text-paper" : "bg-card text-ink-2 hover:bg-paper-deep"
              }`}
            >
              {level.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
