import Link from "next/link";
import type { DayPlay } from "@/lib/game/state";

const label = new Intl.DateTimeFormat("en-GB", {
  month: "short",
  day: "2-digit",
  timeZone: "UTC",
});

export function ArchiveRow({ date, day }: { date: string; day?: DayPlay }) {
  const outcomes = day ? Object.values(day.outcomes) : [];
  const played = outcomes.length > 0;
  return (
    <Link
      href={`/play/${date}`}
      className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-3 border-b hairline px-1 py-3 transition-colors hover:bg-paper-deep/50"
    >
      <span className="numeric text-sm text-ink">{label.format(new Date(`${date}T00:00:00.000Z`)).toUpperCase()}</span>
      <span className="flex gap-1" aria-hidden>
        {played
          ? outcomes.map((o, i) => (
              <span key={i} className={`h-2 w-2 ${o.profitable ? "bg-profit" : "bg-loss"}`} />
            ))
          : <span className="micro text-ink-3">not played</span>}
      </span>
      <span className="numeric w-12 text-right text-sm text-ink-2">{played ? day?.total : "–"}</span>
      <span className="micro w-12 text-right text-ink-3">{played ? "Replay" : "Play"}</span>
    </Link>
  );
}
