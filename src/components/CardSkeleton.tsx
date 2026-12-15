export function CardSkeleton() {
  return (
    <div className="border border-rule bg-card shadow-lift" role="status" aria-label="Loading case">
      <div className="flex items-center justify-between border-b hairline px-5 py-3 sm:px-7">
        <span className="h-2.5 w-24 bg-rule" />
        <span className="h-6 w-40 bg-rule/70" />
      </div>
      <div className="flex items-center gap-3 border-b hairline px-5 py-3 sm:px-7">
        <span className="h-8 w-8 bg-ink/80" />
        <div className="flex flex-col gap-1.5">
          <span className="h-3 w-28 bg-rule" />
          <span className="h-2 w-40 bg-rule/70" />
        </div>
      </div>
      <div className="flex flex-col gap-2.5 px-5 py-6 sm:px-7">
        <span className="h-3.5 w-full bg-rule/80" />
        <span className="h-3.5 w-11/12 bg-rule/80" />
        <span className="h-3.5 w-2/3 bg-rule/80" />
        <span className="mt-3 h-14 w-full bg-rule/50" />
        <span className="h-9 w-full bg-rule/50" />
      </div>
    </div>
  );
}
