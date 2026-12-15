import { notFound } from "next/navigation";
import { Game } from "@/components/Game";
import { buildDeck } from "@/lib/centaur/deck";
import { getPool } from "@/lib/centaur/pool";
import { isPlayableDate } from "@/lib/validation";

export default async function PlayPage({
  params,
  searchParams,
}: {
  params: Promise<{ date: string }>;
  searchParams: Promise<{ s?: string }>;
}) {
  const { date } = await params;
  const { s } = await searchParams;
  if (!isPlayableDate(date)) notFound();
  const pool = await getPool(date);
  const deck = await buildDeck(date, pool);
  const challengeScore = s != null && /^-?\d{1,4}$/.test(s) ? Number(s) : undefined;
  return (
    <main className="mx-auto min-h-dvh w-full max-w-[600px] px-4 pb-16 pt-6 sm:px-6">
      <Game deck={deck} date={date} replay asOf={new Date().toISOString()} challengeScore={challengeScore} />
    </main>
  );
}
