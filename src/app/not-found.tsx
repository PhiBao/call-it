import Link from "next/link";
import { Wordmark } from "@/components/Wordmark";

export default function NotFound() {
  return (
    <main className="mx-auto min-h-dvh w-full max-w-[600px] px-4 pb-16 pt-6 sm:px-6">
      <Wordmark className="text-2xl" />
      <div className="mt-6 border border-rule bg-card px-5 py-10 text-center shadow-lift sm:px-7">
        <p className="micro text-stamp">Not found</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">No such case file.</h1>
        <p className="mt-2 text-sm text-ink-2">That date is not on record, or it has not happened yet.</p>
        <Link
          href="/"
          className="mt-6 inline-block h-11 border border-ink bg-ink px-6 text-xs font-medium uppercase leading-[2.75rem] tracking-[0.1em] text-paper hover:bg-ink-2"
        >
          Back to today
        </Link>
      </div>
    </main>
  );
}
