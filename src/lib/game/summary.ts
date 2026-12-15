import { pointsFor } from "@/lib/game/scoring";

/** What a blind "always follow" / "always fade" at medium conviction would have scored. */
export function blindScores(outcomes: { profitable: boolean }[]): { follow: number; fade: number } {
  return outcomes.reduce(
    (acc, outcome) => ({
      follow: acc.follow + pointsFor(0.75, outcome.profitable),
      fade: acc.fade + pointsFor(0.25, outcome.profitable),
    }),
    { follow: 0, fade: 0 },
  );
}

export function comparisonLine(you: number, follow: number, fade: number): string {
  const best = Math.max(follow, fade);
  if (you > best) return "You beat both blind strategies.";
  if (you > Math.min(follow, fade)) return "You beat one blind strategy.";
  return "The tape beat you.";
}
