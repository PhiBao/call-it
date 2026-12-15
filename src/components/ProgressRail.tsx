export function ProgressRail({
  total,
  current,
  played,
}: {
  total: number;
  current: number;
  played: number;
}) {
  return (
    <div className="flex items-center gap-2" aria-label={`Case ${Math.min(current + 1, total)} of ${total}`}>
      <div className="flex flex-1 gap-1.5">
        {Array.from({ length: total }, (_, i) => {
          const state = i < played ? "played" : i === current ? "current" : "todo";
          return (
            <span
              key={i}
              aria-hidden
              className={`h-1.5 flex-1 ${
                state === "played" ? "bg-ink" : state === "current" ? "border border-ink bg-transparent" : "bg-rule"
              }`}
            />
          );
        })}
      </div>
      <span className="micro text-ink-3">
        {Math.min(current + 1, total)}/{total}
      </span>
    </div>
  );
}
