# CALL IT

**A daily game where you read a real trader's call with their name hidden, make your call, and find out if you beat their actual record.**

**Live app:** https://call-it-sigma.vercel.app

### Try it in 60 seconds

1. Open the live app. Five cases are waiting; no signup.
2. Read the post, pick **Follow** or **Fade**, set your conviction, and press **Lock it in**.
3. The file opens: who said it, their record, and what really happened. Play the five, then copy the share text or save the share image.

### Proof

- A real deck generated from the live API: [`proof/deck-2026-12-08.json`](./proof/deck-2026-12-08.json)
- Its first declassified card: [`proof/reveal-2026-12-08-1.json`](./proof/reveal-2026-12-08-1.json)
- The run log (command, date, request count): [`proof/generate.log`](./proof/generate.log)
- Live health check: https://call-it-sigma.vercel.app/api/health
- Every reveal links to the original public post it came from.

---

## Product

**What it is.** A Wordle-shaped daily ritual for market judgment. Each case is a real public post from a trader that Centaur tracked, with the identity and position direction stripped. You decide whether the call made money at the seven-day mark and how confident you are. Then the case is declassified.

**Who it is for.** Retail traders and market-curious people who already read trading accounts on X and Telegram, and who have no fast, honest way to tell good calls from loud ones.

**The problem.** Trust in this space is vibes. Anyone can post a winning screenshot, and checking a public record by hand is rare and slow. Practice is worse: paper trading uses fake money against fake fills, and following a guru costs real money before you learn anything.

**Value proposition.** One honest rep per card, in about three minutes a day. You train judgment against real calls with real, source-backed outcomes, and you build a calibration record that tells you whether your confidence is earned.

**Why now.** Centaur exposes source-linked public posts, the positions they opened, and fixed-window 1D/7D/30D evaluations of those positions. That substrate makes an honest version of this game possible for the first time; a screenshot-and-vibes version would not be.

**Key insight.** The trader's *record* is the hidden variable that makes the reveal meaningful. The outcome alone is noisy; the record explains it, and your score tells you whether you read it better than chance.

## User experience

**Primary workflow.** Open → read a masked post → call it → set conviction → reveal → next. Five cases, then a summary with a share grid.

**Activation moment.** The first reveal: your call, their identity, their record, the real outcome, your points. It happens in under a minute.

**Important interactions.**
- Text-only calls, keyboard shortcuts (`F` follow, `D` fade, `1/2/3` conviction, `Enter` to lock), and a reveal that can be replayed from the archive.
- The record is local: streak, calibration, follow vs fade accuracy, accuracy by market, and a rank from lifetime points.
- The summary compares you with two blind strategies (always follow, always fade) on the same five cases.
- The share text carries a challenge link: a friend plays the same date and sees your score at the end. A downloadable share image is generated server-side for posts.
- After the reveal: how the room split on that call. On the summary: how you placed against every player that day (percentile and median). All anonymous aggregates.

**Differentiation.** It is not a simulator and not a directory of grades. It is a judgment trainer: masked calls, base-rate-aware scoring, and a personal calibration curve, all on real evaluated positions.

## Innovation

What you can do now that was difficult before: **practice judging market calls against the truth, safely and in minutes**. The enabling technology is not a model; it is Centaur's source-linked position record with fixed-window performance. The product turns public chatter into a repeatable feedback loop: every call is a round, every round is scored, and every score is explainable.

## Hackathon relevance

**Event:** Centaur Builder Challenge (https://www.centaur.io/campaigns/builder-challenge).
**Track:** the single Centaur main track. The event has no partner tracks or sub-prizes.

### Centaur integration map

Every Centaur call lives in `src/lib/centaur/`. Nothing else in the app talks to the API.

| What it does in the product | Centaur read | Where |
|---|---|---|
| Finds the day's open calls and their traders | `GET /v2/events` | [`src/lib/centaur/candidates.ts`](./src/lib/centaur/candidates.ts) · `fetchOpenEvents` |
| Gets the honest outcome (never recomputed from a chart) | `GET /v2/positions` · `timeBasedPerformances` 1D/7D/30D | [`src/lib/centaur/candidates.ts`](./src/lib/centaur/candidates.ts) · `fetchPositions` |
| Reads the source post that becomes the card | `GET /v2/messages` | [`src/lib/centaur/candidates.ts`](./src/lib/centaur/candidates.ts) · `fetchMessages` |
| Attaches the caller's record (overall and asset-specific) | `GET /v2/traders/stats` | [`src/lib/centaur/candidates.ts`](./src/lib/centaur/candidates.ts) · `fetchTraderStats`, [`src/lib/centaur/reveal.ts`](./src/lib/centaur/reveal.ts) |
| Identifies the asset on the card | `GET /v2/assets` | [`src/lib/centaur/candidates.ts`](./src/lib/centaur/candidates.ts) · `fetchAssets` |
| Reconstructs the position's history for the reveal | `GET /v2/events?positionIds=` | [`src/lib/centaur/reveal.ts`](./src/lib/centaur/reveal.ts) · `buildReveal` |
| Keeps the key server-side and handles errors | `x-api-key`, typed errors, one retry on 429/503 | [`src/lib/centaur/client.ts`](./src/lib/centaur/client.ts) |
| Builds the deterministic masked deck | - | [`src/lib/centaur/deck.ts`](./src/lib/centaur/deck.ts) · `selectCandidates` |
| Serves the deck and the reveal | - | [`src/app/api/deck/[date]/route.ts`](./src/app/api/deck/%5Bdate%5D/route.ts), [`src/app/api/reveal/[date]/[cardId]/route.ts`](./src/app/api/reveal/%5Bdate%5D/%5BcardId%5D/route.ts) |

### How the product addresses the four judging criteria

| Criterion (25% each) | How CALL IT answers it |
|---|---|
| **Centaur data drives it** | There is no other data source. Each card is a Centaur trade event, its position's evaluated return, its source message, the trader's stats and the asset identity. Remove Centaur and the product has no content. |
| **Originality, creativity and reach** | The first judgment trainer on real calls with masked identity and calibration scoring. It ships with a one-tap share grid, so every player produces a reachable artifact. |
| **Works end to end** | Deployed on Vercel, live data on every page load, no fixtures in the product path. The proof run above was generated from the live API and regenerates byte-identically. |
| **Docs and demo** | This README, the demo flow below, and the architecture diagram. A builder can clone, add a key and run it in under ten minutes. |

## Provenance

- **Built during the challenge.** All application code in this repository was written for the Centaur Builder Challenge in December 2026. There was no prior project work.
- **References, not reuse.** The Centaur documentation and the `centaur-io/centaur-api-examples` starter (MIT) were read for API conventions. No code was copied from it.
- **AI tools.** Built with the OpenCode coding agent (SubQ Savant) for discovery, specification and implementation. The planning artifacts (discovery notes, build package) live outside the repo in `~/common/discovery/centaur-builder-challenge/`.
- **Libraries.** Next.js 16.5.1, React 19.3.1, Tailwind CSS 4.3.5, zod 4.6.7, Vitest 5.1.2. No component library.

## Architecture

![How a case is made](./docs/card-pipeline.svg)

**Overview.** Next.js App Router on Vercel. Server Components and Route Handlers read Centaur with a server-side key; the browser only receives masked deck data and post-commit reveal data. There is no database and no account system.

**Backend decision.** No persistent backend is needed. Server-side code exists for two requirements: the API key must stay secret, and deck construction, masking and reveal lookups must run where the key and the answer live. A dedicated service or database would add cost and failure modes without serving a product requirement. Player state lives in `localStorage`.

**Major components.**

| Component | Responsibility |
|---|---|
| `src/lib/centaur/client.ts` | One authenticated fetch: timeout, error type, retry on 429/503 |
| `src/lib/centaur/candidates.ts` | Batched join of events, positions, messages, stats and assets + quality filters |
| `src/lib/centaur/deck.ts` | Seeded selection, per-trader dedupe, class balance, masking, card ids |
| `src/lib/centaur/reveal.ts` | Rebuilds the deck, matches the card, returns identity/record/lifecycle |
| `src/lib/game/*` | Pure scoring, share text, local state schema, profile math |
| `src/components/*` | The case file UI and the game state machine |

**Data flow.** Centaur reads → candidate pool → filters → seeded selection + masking → masked deck to the browser → player commits → reveal endpoint → record updated locally.

**Important technical decisions.** Deterministic decks keyed by date; no identity in the deck payload (enforced by a test); the 7D return is read from Centaur, never computed locally; text-only masking (images can carry handles).

**External services.** Centaur REST API v2 (`https://api.centaur.io`). Nothing else at runtime.

**Frontend/backend boundary.** The browser never sees `CENTAUR_API_KEY`, never calls Centaur directly, and never receives reveal data before a choice is made.

## Running

**Prerequisites:** Node.js 24 (tested on 22.14 and set to 24 on Vercel) and pnpm.

```bash
pnpm install
cp .env.example .env.local   # set CENTAUR_API_KEY (get one at app.centaur.io)
pnpm dev                    # http://localhost:3000
pnpm test                   # unit tests
pnpm check                  # typecheck + tests + production build
pnpm deck --date 2026-12-08  # generate a real deck from the CLI
```

**Environment variables:**

| Name | Required | Purpose |
|---|---|---|
| `CENTAUR_API_KEY` | yes | Server-side Centaur credential. Never exposed to the browser. |
| `CENTAUR_BASE_URL` | no | Override the API base URL (defaults to `https://api.centaur.io`). |
| `SUPABASE_URL` | no | Supabase project URL for the anonymous social aggregates. The game works without it. |
| `SUPABASE_SERVICE_ROLE_KEY` | no | Server-only Supabase key. Never exposed to the browser. |

**Deploy:** `vercel --prod` (the project has `CENTAUR_API_KEY` set for Production).

## Demo

**Deployed application:** https://call-it-sigma.vercel.app

**Demo flow:**
1. Open the app on today's date: the case card, the redaction bars, the call buttons.
2. Read the post aloud, pick a side and a conviction, lock it in.
3. Point at the reveal: the trader's name and avatar appear, the stamp shows the real 7D outcome, and the record row shows their win rate and sample (overall and on this asset).
4. Show the position history strip (open → add → close) and the points line with the Brier math.
5. Finish the five cases, show the summary and copy the share text.
6. Open the archive and replay a past date; open the profile and show the calibration chart.
7. Optional live proof: run `pnpm deck --date <yesterday>` in a terminal beside the app.

**What a judge should try first:** card one, high conviction, on an asset they think they know.

## Verification

| Claim | Status | Evidence |
|---|---|---|
| Real Centaur data in the product path | **Real, live** | `proof/deck-2026-12-08.json` generated from `api.centaur.io`; source links in every reveal |
| 7D outcome | **Real** | Centaur's `timeBasedPerformances['7D']`, not computed by the app |
| Trader record | **Real** | `GET /v2/traders/stats`, shown with its sample size |
| Daily deck determinism | **Verified** | Two runs for the same date diff to nothing; unit test |
| Identity hidden before commit | **Verified** | Deck payload has no identity fields; a test asserts it |
| Scoring formula | **Implemented** | `src/lib/game/scoring.ts`, unit tests, explained on `/about` |
| Share loop | **Implemented** | challenge link in the share text; `/api/share/:date/:score/:grid` renders the image card |
| Room aggregate / daily stats | **Real, live** | Supabase Postgres (anonymous counts only) through `/api/social/*`; verified in production |
| Live deployment | **Live** | https://call-it-sigma.vercel.app |
| Onchain | **Not applicable** | No chain interaction |
| Mocked or simulated | **None** | There are no fixtures in the product path. Archive scores are stored locally, by design. |

## Security and reliability

- The Centaur API key lives only in server environment variables. Every Centaur read runs in Server Components or Route Handlers; the browser receives only masked deck data and the post-commit reveal. No `NEXT_PUBLIC_` variable exists.
- Trader content is untrusted: it is rendered as text, never as HTML (`dangerouslySetInnerHTML` is not used anywhere).
- Route inputs are validated: a real calendar date, not in the future, and a card id that must belong to the rebuilt deck.
- A soft per-instance token bucket rate-limits the API routes; security headers (nosniff, referrer policy, frame deny, CSP in production) are set in `next.config.ts`.
- No accounts, no PII, no analytics: player state stays in `localStorage`. The optional Supabase layer stores only anonymous aggregates (follow/fade counts per card, scores per day) with row-level security and no grants to public roles; its service key is server-only.
- Known limitation: the rate limiter is in-memory per serverless instance, so it dampens bursts rather than enforcing a global limit; the Centaur key quota is the hard limit.
- Failure states: an upstream error shows "The tape is jammed." with a retry; an empty date shows "No case file for this date."; a bad date is a 404.

## Limitations and roadmap

- No accounts or global leaderboard: your record is on your device.
- Text-only masking: posts whose images carry the identity are shown without images.
- One evaluated horizon (7D) drives the score; 1D and 30D are shown for context.
- The card pool is the Centaur trader universe, filtered conservatively; some days may have fewer than five ideal cases.
- Roadmap: accounts + leaderboards, weekly streaks and themed challenges, more horizons, chart images with OCR redaction, onchain attestations of your record, and a public API for third parties to build their own games on the same scoring.

## Validation

- Internal playtest of real cards during the build (quality of the reveal, base rates, and the "would I come back tomorrow" loop).
- No external user interviews were run before submission; the event's timeline was short. The honest next step is to put it in front of the X trading audience and measure day-2 return and share rate.
- What would invalidate the thesis: players finding the reveal obvious or noisy after a few days, or the masked call being unreadable without the chart. Both are testable in the first week of real use.
