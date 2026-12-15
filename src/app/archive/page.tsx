"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArchiveRow } from "@/components/ArchiveRow";
import { Wordmark } from "@/components/Wordmark";
import { loadPlayer, type PlayerState } from "@/lib/game/state";

const DAY_MS = 86_400_000;

function lastDates(count: number): string[] {
  const today = Date.now();
  return Array.from({ length: count }, (_, i) =>
    new Date(today - i * DAY_MS).toISOString().slice(0, 10),
  );
}

export default function ArchivePage() {
  const [player, setPlayer] = useState<PlayerState | null>(null);
  useEffect(() => setPlayer(loadPlayer()), []);

  return (
    <main className="mx-auto min-h-dvh w-full max-w-[600px] px-4 pb-16 pt-6 sm:px-6">
      <header className="flex items-baseline justify-between">
        <Link href="/" className="hover:opacity-80">
          <Wordmark className="text-2xl" />
        </Link>
        <Link href="/profile" className="micro text-ink-2 underline decoration-rule-2 underline-offset-4 hover:text-ink">
          Your record
        </Link>
      </header>

      <h1 className="mt-8 font-display text-3xl font-semibold tracking-tight">The archive</h1>
      <p className="mt-1 text-sm text-ink-2">Every case file can be replayed. Scores are saved on this device.</p>

      <div className="mt-6 border-t hairline">
        {lastDates(30).map((date) => (
          <ArchiveRow key={date} date={date} day={player?.days[date]} />
        ))}
      </div>

      {player && Object.keys(player.days).length === 0 ? (
        <p className="mt-6 text-sm text-ink-3">Nothing played yet. Today&apos;s five cases are waiting on the front page.</p>
      ) : null}
    </main>
  );
}
