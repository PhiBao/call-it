import type { Metadata } from "next";
import Link from "next/link";
import { Wordmark } from "@/components/Wordmark";

export const metadata: Metadata = { title: "About - CALL IT" };

export default function AboutPage() {
  return (
    <main className="mx-auto min-h-dvh w-full max-w-[640px] px-4 pb-16 pt-6 sm:px-6">
      <header className="flex items-baseline justify-between">
        <Link href="/" className="hover:opacity-80">
          <Wordmark className="text-2xl" />
        </Link>
        <Link href="/archive" className="micro text-ink-2 underline decoration-rule-2 underline-offset-4 hover:text-ink">
          Archive
        </Link>
      </header>

      <article className="mt-8 flex flex-col gap-6">
        <h1 className="font-display text-4xl font-semibold tracking-tight">Five calls a day. One judge: you.</h1>

        <p className="text-[1.0625rem] leading-relaxed text-ink-2">
          CALL IT is a daily game of reading traders. Each case shows a real post from a public trader, with their
          name, handle and channel hidden. You decide whether the call made money at the seven-day mark, and how
          sure you are. Then the file opens: who said it, their record, and what actually happened.
        </p>

        <section>
          <h2 className="font-display text-2xl font-semibold">Where the data comes from</h2>
          <p className="mt-2 text-[1.0625rem] leading-relaxed text-ink-2">
            Every case is built from the Centaur API: source-linked public posts from X and Telegram, the positions
            they opened, and Centaur&apos;s fixed-window 1D / 7D / 30D evaluations of those positions. The outcome is
            never computed by us from a price chart: it is the API&apos;s evaluated return. Each reveal links back to
            the original post.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-semibold">How you are scored</h2>
          <p className="mt-2 text-[1.0625rem] leading-relaxed text-ink-2">
            Your side and conviction set the probability you are assigning to &quot;this call is profitable at
            7D&quot;:
          </p>
          <table className="mt-3 w-full border-y hairline text-sm">
            <thead>
              <tr className="border-b hairline">
                <th className="micro py-2 text-left text-ink-3">Conviction</th>
                <th className="micro py-2 text-right text-ink-3">Follow</th>
                <th className="micro py-2 text-right text-ink-3">Fade</th>
              </tr>
            </thead>
            <tbody className="numeric">
              {[
                ["Low", "60%", "40%"],
                ["Med", "75%", "25%"],
                ["High", "90%", "10%"],
              ].map((row) => (
                <tr key={row[0]} className="border-b hairline last:border-0">
                  <td className="py-2 text-left">{row[0]}</td>
                  <td className="py-2 text-right">{row[1]}</td>
                  <td className="py-2 text-right">{row[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-[1.0625rem] leading-relaxed text-ink-2">
            Points per case are <span className="numeric">round(100 × (1 − 2 × (p − outcome)²))</span>, the Brier
            score rescaled to a friendly range. A coin flip always scores 50. Confident and right scores near 100;
            confident and wrong costs you.
          </p>
          <p className="numeric mt-2 border-l-2 border-rule-2 pl-3 text-sm text-ink-2">
            Example: you fade at high conviction, so p = 0.10. The call lost money, outcome = 0. Points =
            round(100 × (1 − 2 × 0.01)) = 98. If it had made money: round(100 × (1 − 2 × 0.81)) = −62.
          </p>
          <p className="mt-3 text-[1.0625rem] leading-relaxed text-ink-2">
            The daily maximum is 490. Your profile tracks calibration: when you said 90%, how often were you right?
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-semibold">What is hidden, and why</h2>
          <p className="mt-2 text-[1.0625rem] leading-relaxed text-ink-2">
            Before you commit, the card carries no trader name, handle, avatar, profile link or position direction.
            We remove those from the text too, and a case is dropped entirely if the identity cannot be masked
            safely. The point is to judge the call, not the follower count.
          </p>
        </section>

        <section className="border-t hairline pt-4">
          <p className="text-sm leading-relaxed text-ink-3">
            Not financial advice. CALL IT is a game for learning to read public market commentary. Trader content is
            public and is shown after the reveal with a link to its source. Built for the Centaur Builder Challenge
            on the Centaur API. No account, no tracking: your record lives in this browser.
          </p>
        </section>
      </article>
    </main>
  );
}
