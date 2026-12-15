import { CardSkeleton } from "@/components/CardSkeleton";
import { Wordmark } from "@/components/Wordmark";

export default function Loading() {
  return (
    <main className="mx-auto min-h-dvh w-full max-w-[600px] px-4 pb-16 pt-6 sm:px-6">
      <div className="flex items-baseline justify-between">
        <Wordmark className="text-2xl" />
        <span className="micro text-ink-3">Opening the file…</span>
      </div>
      <div className="mt-6">
        <CardSkeleton />
      </div>
    </main>
  );
}
