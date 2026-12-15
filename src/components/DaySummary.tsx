"use client";

import Link from "next/link";
import { ShareGrid } from "@/components/ShareGrid";
import type { DayStats, Deck } from "@/lib/game/contracts";
import { DAILY_MAX, scoreBand } from "@/lib/game/scoring";
import { blindScores, comparisonLine } from "@/lib/game/summary";
import { shareText } from "@/lib/game/share";
import type { DayPlay } from "@/lib/game/state";

export function DaySummary({
  deck,
  day,
  streak,
  url,
  challengeScore,
  dayStats,
}: {
  deck: Deck;
  day: DayPlay;
  streak: number;
  url: string;
  challengeScore?: number;
  dayStats?: DayStats | null;
}) {
  const outcomes = deck.cards
    .map((card) => day.outcomes[card.id])
    .filter((outcome): outcome is { profitable: boolean; points: number } => Boolean(outcome));
  const correct = deck.cards.filter((card) => {
    const outcome = day.outcomes[card.id];
    const choice = day.choices[card.id];
    if (!outcome || !choice) return false;
    return (choice.choice === "follow" && outcome.profitable) || (choice.choice === "fade" && !outcome.profitable);
  }).length;
  const blind = blindScores(outcomes);
  const challengeUrl = `${url}/play/${deck.date}?s=${day.total}`;
  const text = shareText({
    date: deck.date,
    outcomes,
    total: day.total,
    streak,
    url: challengeUrl,
  });

  return (
    <section className="animate-advance border border-rule bg-card px-5 py-8 shadow-lift sm:px-7">
      <p className="micro text-center text-ink-3">Day complete</p>
      <p className="mt-2 text-center font-display text-6xl font-semibold tracking-tight">
        {day.total}
        <span className="numeric ml-1 align-middle text-sm font-normal text-ink-3">
          {" / "}
          {DAILY_MAX}
        </span>
      </p>
      <p className="mt-1 text-center font-display text-xl italic text-ink-2">{scoreBand(day.total)}</p>

      <div className="mt-6">
        <ShareGrid outcomes={outcomes} text={text} />
        <div className="mt-2 text-center">
          <a
            href={`/api/share/${deck.date}/${day.total}/${outcomes.map((o) => (o.profitable ? "1" : "0")).join("")}`}
            download={`call-it-${deck.date}.png`}
            className="micro text-ink-3 underline decoration-rule-2 underline-offset-4 hover:text-ink"
          >
            Save share image
          </a>
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-2 divide-x divide-rule border-y hairline">
        <div className="py-2 pr-3">
          <dt className="micro text-ink-3">Calls read right</dt>
          <dd className="numeric mt-0.5 text-lg">
            {correct}/{outcomes.length}
          </dd>
        </div>
        <div className="py-2 pl-3">
          <dt className="micro text-ink-3">Streak</dt>
          <dd className="numeric mt-0.5 text-lg">{streak} {streak === 1 ? "day" : "days"}</dd>
        </div>
      </dl>

      <dl className="mt-6 flex flex-col gap-1 border-y hairline py-3 text-sm">
        <div className="flex items-baseline justify-between">
          <dt className="micro text-ink">You</dt>
          <dd className="numeric text-ink">{day.total}</dd>
        </div>
        <div className="flex items-baseline justify-between">
          <dt className="micro text-ink-3">Always follow</dt>
          <dd className="numeric text-ink-2">{blind.follow}</dd>
        </div>
        <div className="flex items-baseline justify-between">
          <dt className="micro text-ink-3">Always fade</dt>
          <dd className="numeric text-ink-2">{blind.fade}</dd>
        </div>
      </dl>
      <p className="mt-2 text-sm text-ink-2">{comparisonLine(day.total, blind.follow, blind.fade)}</p>
      {dayStats && dayStats.players > 0 ? (
        <p className="micro mt-2 text-ink-3">
          You beat {Math.round(dayStats.betterPct)}% of {dayStats.players} players today · median {dayStats.median}
        </p>
      ) : null}
      {challengeScore != null ? (
        <p className="mt-2 border-l-2 border-stamp pl-3 text-sm text-ink">
          {day.total > challengeScore
            ? `You beat a friend's ${challengeScore}.`
            : day.total === challengeScore
              ? `You matched a friend's ${challengeScore}.`
              : `A friend scored ${challengeScore}. You: ${day.total}.`}
        </p>
      ) : null}

      <div className="mt-6 flex items-center justify-between">
        <Link href="/archive" className="text-sm text-ink-2 underline decoration-rule-2 underline-offset-4 hover:text-ink">
          Archive
        </Link>
        <Link href="/profile" className="text-sm text-ink-2 underline decoration-rule-2 underline-offset-4 hover:text-ink">
          Your record
        </Link>
      </div>
      <p className="micro mt-5 text-center text-ink-3">Come back tomorrow for five new cases.</p>
    </section>
  );
}
