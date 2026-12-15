export function DeckError({ onRetry }: { onRetry?: () => void }) {
  return (
    <section className="border border-rule bg-card px-5 py-10 text-center shadow-lift sm:px-7">
      <p className="micro text-stamp">Upstream unavailable</p>
      <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">The tape is jammed.</h1>
      <p className="mx-auto mt-2 max-w-[36ch] text-sm text-ink-2">
        We could not reach the market data. Nothing is lost: your record is kept on this device.
      </p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 h-11 border border-ink bg-ink px-6 text-xs font-medium uppercase tracking-[0.1em] text-paper transition-colors hover:bg-ink-2"
        >
          Try again
        </button>
      ) : null}
    </section>
  );
}
