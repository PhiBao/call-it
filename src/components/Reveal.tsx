import type { CardAggregate, Choice, Confidence, Reveal as RevealData } from "@/lib/game/contracts";
import { Lifecycle } from "@/components/Lifecycle";
import { RecordRow } from "@/components/RecordRow";

const CONF_LABEL: Record<Confidence, string> = { 1: "low", 2: "medium", 3: "high" };

function signed(value: number | null): string {
  if (value == null) return "n/a";
  return `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`;
}

function entryPrice(value: number | null): string {
  if (value == null) return "n/a";
  if (value >= 1000) return value.toLocaleString("en", { maximumFractionDigits: 0 });
  if (value >= 1) return value.toFixed(2);
  return value.toPrecision(4);
}

export function RevealBody({
  reveal,
  assetSymbol,
  choice,
  confidence,
  probability,
  points,
  onNext,
  room,
}: {
  reveal: RevealData;
  assetSymbol: string;
  choice: Choice;
  confidence: Confidence;
  probability: number;
  points: number;
  onNext: () => void;
  room?: CardAggregate | null;
}) {
  const outcome = reveal.position.perf.d7 > 0;
  const brier = (probability - (outcome ? 1 : 0)) ** 2;
  const read = `You ${choice === "follow" ? "followed" : "faded"} at ${CONF_LABEL[confidence]} conviction (${Math.round(
    probability * 100,
  )}%). The call ${outcome ? "made" : "lost"} money at the 7-day mark.`;

  return (
    <div aria-live="polite" className="flex flex-col gap-4">
      <p className="text-sm text-ink-2">{read}</p>

      <RecordRow record={reveal.record} assetSymbol={assetSymbol} />

      {room && room.total >= 5 ? (
        <p className="micro text-ink-3">
          The room: {Math.round((100 * room.follow) / room.total)}% followed ·{" "}
          {Math.round((100 * room.fade) / room.total)}% faded
        </p>
      ) : null}

      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 font-mono text-xs text-ink-2">
        <span>1D {signed(reveal.position.perf.d1)}</span>
        <span>7D {signed(reveal.position.perf.d7)}</span>
        <span>30D {signed(reveal.position.perf.d30)}</span>
        <span className="text-ink-3">
          {reveal.position.direction.toUpperCase()} · entry {entryPrice(reveal.position.openPrice)}{" "}
          {reveal.position.quoteSymbol}
        </span>
      </div>

      {reveal.arguments.length > 0 ? (
        <div>
          <p className="micro mb-1.5 text-ink-3">The argument now · {assetSymbol}</p>
          <ul className="flex flex-col gap-1.5">
            {reveal.arguments.map((argument) => (
              <li key={argument.id} className="flex items-baseline gap-2 text-sm">
                <span className={`micro shrink-0 ${argument.side === "short" ? "text-loss" : "text-profit"}`}>
                  {argument.side}
                </span>
                <span className="text-ink-2">{argument.title}</span>
                <span className="micro ml-auto shrink-0 text-ink-3">{argument.backers} back</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {reveal.position.lifecycle.length > 0 ? (
        <div>
          <p className="micro mb-1.5 text-ink-3">Position history</p>
          <Lifecycle events={reveal.position.lifecycle} />
        </div>
      ) : null}

      <div className="flex flex-wrap items-end justify-between gap-4 border-t hairline pt-3">
        <div>
          <p className="micro text-ink-3">Your score</p>
          <p
            className={`numeric text-2xl ${points >= 0 ? "text-profit" : "text-loss"}`}
          >
            {points > 0 ? "+" : ""}
            {points} <span className="text-xs uppercase text-ink-3">pts</span>
          </p>
          <p className="numeric mt-0.5 text-[11px] text-ink-3">
            p={probability.toFixed(2)} · outcome={outcome ? 1 : 0} · brier={brier.toFixed(2)}
          </p>
        </div>
        {reveal.source.url ? (
          <a
            href={reveal.source.url}
            target="_blank"
            rel="noreferrer noopener"
            className="text-right text-xs text-ink-2 underline decoration-rule-2 underline-offset-4 hover:text-ink"
          >
            View original post ↗
          </a>
        ) : null}
      </div>

      <button
        type="button"
        data-action="next"
        onClick={onNext}
        className="h-12 w-full border border-ink bg-ink text-sm font-medium uppercase tracking-[0.1em] text-paper transition-colors hover:bg-ink-2"
      >
        Next case →
      </button>
    </div>
  );
}
