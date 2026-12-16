import type { Choice as ChoiceValue } from "@/lib/game/contracts";

const OPTIONS: { value: ChoiceValue; label: string; hint: string }[] = [
  { value: "follow", label: "Follow", hint: "The call makes money" },
  { value: "fade", label: "Fade", hint: "The call loses money" },
];

export function Choice({
  value,
  onChange,
}: {
  value: ChoiceValue | null;
  onChange: (choice: ChoiceValue) => void;
}) {
  return (
    <div role="group" aria-label="Your call" className="grid grid-cols-2 gap-2">
      {OPTIONS.map((option) => {
        const selected = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            data-action={option.value}
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={`flex h-14 flex-col items-center justify-center border transition-colors ${
              selected
                ? "border-ink bg-ink text-paper"
                : "border-rule-2 bg-card text-ink hover:bg-paper-deep"
            }`}
          >
            <span className="text-sm font-medium uppercase tracking-[0.1em]">{option.label}</span>
            <span className={`text-[11px] ${selected ? "text-paper/70" : "text-ink-3"}`}>{option.hint}</span>
          </button>
        );
      })}
    </div>
  );
}
