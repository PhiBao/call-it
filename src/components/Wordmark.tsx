export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-display font-semibold tracking-tight ${className}`}>
      CALL IT<span className="text-stamp">.</span>
    </span>
  );
}
