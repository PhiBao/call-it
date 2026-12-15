"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Calibration } from "@/components/Calibration";
import { Wordmark } from "@/components/Wordmark";
import { lifetimePoints, profileStats, rankFor } from "@/lib/game/profile";
import { loadPlayer, type PlayerState } from "@/lib/game/state";

function pct(part: number, all: number): string {
  return all === 0 ? "–" : `${Math.round((100 * part) / all)}%`;
}

export default function ProfilePage() {
  const [player, setPlayer] = useState<PlayerState | null>(null);
  useEffect(() => setPlayer(loadPlayer()), []);

  const stats = player ? profileStats(player) : null;
  const life = player ? lifetimePoints(player) : 0;
  const rank = rankFor(life);

  return (
    <main className="mx-auto min-h-dvh w-full max-w-[600px] px-4 pb-16 pt-6 sm:px-6">
      <header className="flex items-baseline justify-between">
        <Link href="/" className="hover:opacity-80">
          <Wordmark className="text-2xl" />
        </Link>
        <Link href="/archive" className="micro text-ink-2 underline decoration-rule-2 underline-offset-4 hover:text-ink">
          Archive
        </Link>
      </header>

      <h1 className="mt-8 font-display text-3xl font-semibold tracking-tight">Your record</h1>
      <p className="mt-1 text-sm text-ink-2">Kept on this device. No account, no tracking.</p>

      {!stats ? null : stats.daysPlayed === 0 && stats.follow.total + stats.fade.total === 0 ? (
        <p className="mt-8 text-sm text-ink-3">
          Nothing on file yet. <Link href="/" className="underline underline-offset-4">Play today&apos;s cases</Link> to start a record.
        </p>
      ) : (
        <>
          <div className="mt-6 border border-rule bg-card px-4 py-3">
            <div className="flex items-baseline justify-between">
              <p className="micro text-ink-3">Rank</p>
              <p className="micro text-ink-3">{life} lifetime pts</p>
            </div>
            <p className="mt-0.5 font-display text-2xl font-semibold">{rank.current}</p>
            {rank.next ? (
              <>
                <div className="mt-2 h-1.5 w-full bg-rule">
                  <div className="h-full bg-ink" style={{ width: `${Math.round(rank.progress * 100)}%` }} />
                </div>
                <p className="micro mt-1 text-ink-3">
                  {rank.toNext} pts to {rank.next}
                </p>
              </>
            ) : null}
          </div>

          <dl className="mt-6 grid grid-cols-4 divide-x divide-rule border-y hairline">
            {[
              { label: "Days", value: stats.daysPlayed },
              { label: "Streak", value: stats.streak },
              { label: "Best", value: stats.best },
              { label: "Avg", value: stats.average },
            ].map((cell) => (
              <div key={cell.label} className="px-2 py-3 first:pl-0 last:pr-0">
                <dt className="micro text-ink-3">{cell.label}</dt>
                <dd className="numeric mt-1 text-xl">{cell.value}</dd>
              </div>
            ))}
          </dl>

          <section className="mt-8">
            <h2 className="font-display text-xl font-semibold">Calibration</h2>
            <p className="mb-4 mt-1 text-sm text-ink-2">Do your confident calls hold up?</p>
            <Calibration buckets={stats.calibration} />
          </section>

          <section className="mt-8 grid grid-cols-2 gap-4">
            <div className="border border-rule bg-card p-4">
              <p className="micro text-ink-3">Followed</p>
              <p className="numeric mt-1 text-3xl">{pct(stats.follow.correct, stats.follow.total)}</p>
              <p className="micro mt-1 text-ink-3">{stats.follow.correct}/{stats.follow.total} right</p>
            </div>
            <div className="border border-rule bg-card p-4">
              <p className="micro text-ink-3">Faded</p>
              <p className="numeric mt-1 text-3xl">{pct(stats.fade.correct, stats.fade.total)}</p>
              <p className="micro mt-1 text-ink-3">{stats.fade.correct}/{stats.fade.total} right</p>
            </div>
          </section>

          {Object.keys(stats.byClass).length > 0 ? (
            <section className="mt-8">
              <h2 className="font-display text-xl font-semibold">By market</h2>
              <dl className="mt-3 border-t hairline">
                {Object.entries(stats.byClass).map(([name, acc]) => (
                  <div key={name} className="flex items-center justify-between border-b hairline py-2">
                    <dt className="micro text-ink-2">{name}</dt>
                    <dd className="numeric text-sm">
                      {pct(acc.correct, acc.total)} <span className="text-ink-3">({acc.total})</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}

          <section className="mt-8">
            <h2 className="font-display text-xl font-semibold">Last days</h2>
            <dl className="mt-3 border-t hairline">
              {stats.history.map((row) => (
                <div key={row.date} className="flex items-center justify-between border-b hairline py-2">
                  <dt className="numeric text-sm">{row.date}</dt>
                  <dd className="numeric text-sm text-ink-2">{row.total} pts</dd>
                </div>
              ))}
            </dl>
          </section>
        </>
      )}
    </main>
  );
}
