import { notFound } from "next/navigation";
import { Game } from "@/components/Game";
import { buildDeck } from "@/lib/centaur/deck";
import { getPool } from "@/lib/centaur/pool";
import { isPlayableDate } from "@/lib/validation";

export default async function PlayPage({ params }: { params: Promise<{ date: string }> }) {
  const { date } = await params;
  if (!isPlayableDate(date)) notFound();
  const pool = await getPool(date);
  const deck = await buildDeck(date, pool);
  return (
    <main className="mx-auto min-h-dvh w-full max-w-[600px] px-4 pb-16 pt-6 sm:px-6">
      <Game deck={deck} date={date} replay asOf={new Date().toISOString()} />
    </main>
  );
}
