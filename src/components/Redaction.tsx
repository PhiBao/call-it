/**
 * A solid ink bar standing in for a hidden piece of identity. Retracts when the
 * card is declassified. Decorative: the real text is announced elsewhere.
 */
export function Redaction({
  revealed = false,
  square = false,
  className = "",
}: {
  revealed?: boolean;
  square?: boolean;
  className?: string;
}) {
  const shape = square ? "h-8 w-8" : "h-[0.95em] w-[8ch]";
  return (
    <span
      aria-hidden
      className={`inline-block shrink-0 bg-ink align-middle transition-[width,opacity] duration-200 ease-out ${
        revealed ? "w-0 opacity-0" : shape
      } ${className}`}
    />
  );
}
