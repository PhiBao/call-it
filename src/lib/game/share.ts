export function shareText({
  date,
  outcomes,
  total,
  streak,
  url,
}: {
  date: string;
  outcomes: { profitable: boolean }[];
  total: number;
  streak: number;
  url: string;
}): string {
  const label = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00.000Z`));
  const grid = outcomes.map((o) => (o.profitable ? "🟩" : "🟥")).join("");
  return `CALL IT · ${label}\n${grid} · ${total} pts\nStreak ${streak}\n${url}`;
}
