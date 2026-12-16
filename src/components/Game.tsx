"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Card } from "@/components/Card";
import { Choice } from "@/components/Choice";
import { Confidence } from "@/components/Confidence";
import { DaySummary } from "@/components/DaySummary";
import { Onboarding } from "@/components/Onboarding";
import { ProgressRail } from "@/components/ProgressRail";
import { RevealBody } from "@/components/Reveal";
import { Stamp } from "@/components/Stamp";
import { Wordmark } from "@/components/Wordmark";
import type {
  CardAggregate,
  Choice as ChoiceValue,
  Confidence as ConfidenceValue,
  DayStats,
  Deck,
  Reveal as RevealData,
} from "@/lib/game/contracts";
import { pointsFor, probabilityFor } from "@/lib/game/scoring";
import { hasScored, hasTallied, markScored, markTallied } from "@/lib/game/social";
import {
  emptyDay,
  loadPlayer,
  recordCard,
  savePlayer,
  upsertDay,
  type DayPlay,
  type PlayerState,
} from "@/lib/game/state";

const CONF_LABEL: Record<ConfidenceValue, string> = { 1: "low", 2: "medium", 3: "high" };

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function Game({
  deck,
  date,
  replay = false,
  asOf,
  challengeScore,
}: {
  deck: Deck;
  date: string;
  replay?: boolean;
  asOf?: string;
  challengeScore?: number;
}) {
  const [player, setPlayer] = useState<PlayerState | null>(null);
  const [day, setDay] = useState<DayPlay>(() => emptyDay(date));
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<ChoiceValue | null>(null);
  const [confidence, setConfidence] = useState<ConfidenceValue | null>(null);
  const [reveal, setReveal] = useState<RevealData | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");
  const [room, setRoom] = useState<CardAggregate | null>(null);
  const [dayStats, setDayStats] = useState<DayStats | null>(null);

  useEffect(() => {
    setOrigin(window.location.origin);
    const loaded = loadPlayer();
    setPlayer(loaded);
    const existing = loaded.days[date];
    if (replay) {
      // A replay starts fresh and only persists if this date was never played.
      setDay(emptyDay(date));
      setIndex(0);
      return;
    }
    if (existing) {
      setDay(existing);
      if (existing.done) {
        setIndex(deck.cards.length);
      } else {
        const played = new Set(Object.keys(existing.outcomes));
        const next = deck.cards.findIndex((card) => !played.has(card.id));
        setIndex(next === -1 ? deck.cards.length : next);
      }
    }
  }, [date, deck.cards.length, replay]);

  const card = deck.cards[index];
  const finished = index >= deck.cards.length;
  const probability = choice && confidence ? probabilityFor(choice, confidence) : null;

  const loadRoom = useCallback(
    async (cardId: string) => {
      try {
        const res = await fetch(`/api/social/card?date=${date}&cardId=${cardId}`);
        if (res.ok) setRoom((await res.json()) as CardAggregate);
      } catch {
        // the room stat is optional
      }
    },
    [date],
  );

  const recordCardSocial = useCallback(
    async (cardId: string, picked: ChoiceValue) => {
      if (!hasTallied(cardId)) {
        markTallied(cardId);
        try {
          await fetch("/api/social/card", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ date, cardId, choice: picked }),
          });
        } catch {
          // optional
        }
      }
      await loadRoom(cardId);
    },
    [date, loadRoom],
  );

  const commit = useCallback(async () => {
    if (!card || !choice || !confidence) return;
    setPending(true);
    setError(null);
    try {
      const res = await fetch(`/api/reveal/${date}/${card.id}`);
      if (res.status === 404) {
        setError("This case file moved. Reload to get today's deck.");
        return;
      }
      if (!res.ok) throw new Error(`reveal ${res.status}`);
      const data = (await res.json()) as RevealData;
      const profitable = data.position.perf.d7 > 0;
      const points = pointsFor(probabilityFor(choice, confidence), profitable);
      const updated = {
        ...recordCard(day, card, { choice, confidence, profitable, points, assetClass: card.asset.className }),
        done: index + 1 >= deck.cards.length,
      };
      setDay(updated);
      setReveal(data);
      void recordCardSocial(card.id, choice);
      const base = player ?? loadPlayer();
      if (!replay || !base.days[date]) {
        const nextPlayer = upsertDay(base, updated, todayIso());
        setPlayer(nextPlayer);
        savePlayer(nextPlayer);
      }
    } catch {
      setError("The tape is jammed. Try again.");
    } finally {
      setPending(false);
    }
  }, [card, choice, confidence, date, day, index, player, deck.cards.length, recordCardSocial]);

  const advance = () => {
    setReveal(null);
    setRoom(null);
    setChoice(null);
    setConfidence(null);
    setError(null);
    setIndex((i) => i + 1);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (reveal) {
        if (event.key === "Enter") advance();
        return;
      }
      if (event.key === "f" || event.key === "F") setChoice("follow");
      if (event.key === "d" || event.key === "D") setChoice("fade");
      if (event.key === "1" || event.key === "2" || event.key === "3") {
        setConfidence(Number(event.key) as ConfidenceValue);
      }
      if (event.key === "Enter" && choice && confidence) void commit();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  useEffect(() => {
    if (!finished || hasScored(date)) return;
    markScored(date);
    void (async () => {
      try {
        const res = await fetch("/api/social/score", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ date, score: day.total }),
        });
        if (res.ok) setDayStats((await res.json()) as DayStats);
      } catch {
        // optional
      }
    })();
  }, [finished, date, day.total]);

  if (deck.cards.length === 0) {
    return (
      <p className="border border-rule bg-card px-5 py-8 text-center font-display text-xl">
        No case file for this date.
      </p>
    );
  }

  const played = Object.keys(day.outcomes).length;

  return (
    <div className="flex flex-col gap-5">
      <header className="flex items-baseline justify-between gap-4">
        <Link href="/" className="hover:opacity-80">
          <Wordmark className="text-2xl" />
        </Link>
        <div className="flex items-baseline gap-4">
          <span className="micro text-ink-3">
            {player ? `Streak ${player.streak}` : "\u00a0"}
          </span>
          <Link href="/archive" className="micro text-ink-2 underline decoration-rule-2 underline-offset-4 hover:text-ink">
            Archive
          </Link>
        </div>
      </header>

      <div className="flex items-center justify-between gap-4">
        <span className="micro text-ink-3">
          {new Intl.DateTimeFormat("en-GB", { month: "short", day: "2-digit", year: "numeric", timeZone: "UTC" })
            .format(new Date(`${date}T00:00:00.000Z`))
            .toUpperCase()}
          {replay ? " · REPLAY" : ""}
        </span>
      </div>

      <ProgressRail total={deck.cards.length} current={finished ? deck.cards.length - 1 : index} played={played} />

      {!finished && !reveal ? <Onboarding /> : null}

      {finished ? (
        <DaySummary
          deck={deck}
          day={day}
          streak={player?.streak ?? 0}
          url={origin}
          challengeScore={challengeScore}
          dayStats={dayStats}
        />
      ) : card ? (
        <Card
          card={card}
          trader={reveal?.trader ?? null}
          stamp={
            reveal ? (
              <Stamp
                label={reveal.position.perf.d7 > 0 ? "PROFIT" : "LOSS"}
                value={`${reveal.position.perf.d7 >= 0 ? "+" : ""}${reveal.position.perf.d7.toFixed(2)}%`}
                tone={reveal.position.perf.d7 > 0 ? "profit" : "loss"}
              />
            ) : null
          }
        >
          {reveal && choice && confidence ? (
            <RevealBody
              reveal={reveal}
              assetSymbol={card.asset.symbol}
              choice={choice}
              confidence={confidence}
              probability={probabilityFor(choice, confidence)}
              points={pointsFor(probabilityFor(choice, confidence), reveal.position.perf.d7 > 0)}
              onNext={advance}
              room={room}
            />
          ) : (
            <div className="flex flex-col gap-4">
              <Choice value={choice} onChange={setChoice} />
              <Confidence value={confidence} onChange={setConfidence} />
              <p className="min-h-5 text-xs text-ink-3">
                {probability !== null
                  ? `You are pricing this call at ${Math.round(probability * 100)}% profitable.`
                  : "Make your call, then set your conviction."}
              </p>
              <button
                type="button"
                data-action="lock"
                disabled={!choice || !confidence || pending}
                onClick={() => void commit()}
                className="h-11 w-full border border-ink bg-card text-xs font-medium uppercase tracking-[0.1em] text-ink transition-colors hover:bg-paper-deep disabled:cursor-not-allowed disabled:opacity-40"
              >
                {pending ? "Opening the file…" : "Lock it in"}
              </button>
              {error ? <p className="text-xs text-loss">{error}</p> : null}
            </div>
          )}
        </Card>
      ) : null}

      <footer className="micro flex items-center justify-between text-ink-3">
        <span>
          Data: Centaur
          {asOf ? ` · read ${new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" }).format(new Date(asOf))} UTC` : ""} ·{" "}
          <Link href="/about" className="underline decoration-rule-2 underline-offset-4 hover:text-ink">
            About
          </Link>
        </span>
        <span>Not financial advice</span>
      </footer>
    </div>
  );
}
