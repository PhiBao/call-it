# CALL IT

Read the call. Make yours.

A daily game where you read a real trader's call with their name hidden, make your call,
and find out if you beat their actual record. Built on the Centaur API.

Live app: https://call-it-sigma.vercel.app

## Security and reliability

- The Centaur API key lives only in server environment variables. Every Centaur read runs in
  Server Components or Route Handlers; the browser receives only masked deck data and the
  post-commit reveal. No `NEXT_PUBLIC_` variable exists.
- Trader content is untrusted: it is rendered as text, never as HTML (`dangerouslySetInnerHTML`
  is not used anywhere).
- Route inputs are validated: a real calendar date, not in the future, and a card id that must
  belong to the rebuilt deck.
- A soft per-instance token bucket rate-limits the API routes; security headers (nosniff,
  referrer policy, frame deny, CSP in production) are set in `next.config.ts`.
- No accounts, no PII, no analytics: player state stays in `localStorage`.
- Known limitation: the rate limiter is in-memory per serverless instance, so it dampens
  bursts rather than enforcing a global limit; the Centaur key quota is the hard limit.
