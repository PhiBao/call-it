import { Game } from "@/components/Game";
import { buildDeck } from "@/lib/centaur/deck";
import { getPool } from "@/lib/centaur/pool";

export default async function Home() {
  const today = new Date().toISOString().slice(0, 10);
  const pool = await getPool(today);
  const deck = await buildDeck(today, pool);
  return (
    <main className="mx-auto min-h-dvh w-full max-w-[600px] px-4 pb-16 pt-6 sm:px-6">
      <Game deck={deck} date={today} asOf={new Date().toISOString()} />
    </main>
  );
}
