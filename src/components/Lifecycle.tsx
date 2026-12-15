import type { Reveal } from "@/lib/game/contracts";

const day = new Intl.DateTimeFormat("en-GB", { month: "short", day: "2-digit", timeZone: "UTC" });

function price(value: number | null): string | null {
  if (value == null) return null;
  return value >= 1000 ? value.toLocaleString("en", { maximumFractionDigits: 0 }) : value.toPrecision(4);
}

export function Lifecycle({ events }: { events: Reveal["position"]["lifecycle"] }) {
  if (events.length === 0) return null;
  return (
    <div className="overflow-x-auto">
      <ol className="flex min-w-max items-start gap-0">
        {events.map((event, i) => (
          <li key={`${event.type}-${event.at}-${i}`} className="flex items-center">
            {i > 0 ? <span aria-hidden className="mx-2 h-px w-6 bg-rule-2 sm:w-10" /> : null}
            <span className="flex flex-col items-start">
              <span className="flex items-center gap-1.5">
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-ink" />
                <span className="micro text-ink">{event.type}</span>
              </span>
              <span className="numeric mt-0.5 text-[11px] text-ink-3">
                {day.format(new Date(event.at))}
                {price(event.price) ? ` · ${price(event.price)}` : ""}
              </span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
