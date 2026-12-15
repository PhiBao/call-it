"use client";

import { DeckError } from "@/components/DeckError";
import { Wordmark } from "@/components/Wordmark";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto min-h-dvh w-full max-w-[600px] px-4 pb-16 pt-6 sm:px-6">
      <Wordmark className="text-2xl" />
      <div className="mt-6">
        <DeckError onRetry={reset} />
      </div>
    </main>
  );
}
