import type { Bucket } from "@/lib/game/profile";

const LABEL: Record<1 | 2 | 3, string> = { 1: "Low", 2: "Med", 3: "High" };

export function Calibration({ buckets }: { buckets: Bucket[] }) {
  const filled = buckets.filter((b) => b.n > 0);
  if (filled.length === 0) {
    return <p className="text-sm text-ink-3">No calls yet. Your calibration appears after your first day.</p>;
  }
  return (
    <div className="flex flex-col gap-4">
      {buckets.map((bucket) => (
        <div key={bucket.conf} className="grid grid-cols-[3.5rem_1fr] items-center gap-3">
          <span className="micro text-ink-3">{LABEL[bucket.conf]}</span>
          {bucket.n === 0 || bucket.actual == null ? (
            <span className="micro text-ink-3">no calls</span>
          ) : (
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="h-2 flex-1 border border-ink-3 bg-transparent">
                  <span className="block h-full bg-ink-3/30" style={{ width: `${bucket.predicted * 100}%` }} />
                </span>
                <span className="numeric w-12 text-right text-[11px] text-ink-3">said {Math.round(bucket.predicted * 100)}%</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2 flex-1 border border-stamp bg-transparent">
                  <span className="block h-full bg-stamp" style={{ width: `${bucket.actual * 100}%` }} />
                </span>
                <span className="numeric w-12 text-right text-[11px] text-stamp">was {Math.round(bucket.actual * 100)}%</span>
              </div>
              <span className="numeric text-[10px] text-ink-3">n={bucket.n}</span>
            </div>
          )}
        </div>
      ))}
      <p className="text-[11px] leading-relaxed text-ink-3">
        Ink is the probability you claimed; red is how often you were right. When red sits left of ink, you were overconfident.
      </p>
    </div>
  );
}
