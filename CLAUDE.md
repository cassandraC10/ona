@AGENTS.md

# Ọ̀nà: project guide for Claude Code

Ọ̀nà (ona-bot.netlify.app) is a scholarship board for Nigerian and African students: verified deadlines, a page per scholarship, and reminders. The owner is Skye, who is a designer and not a full-time developer. Explain decisions in plain words, keep changes small and reviewable, and commit with clear messages.

## Stack
- Next.js 16 (App Router, Turbopack, `cacheComponents: true`), React 19, TypeScript, Tailwind v4.
- shadcn/ui (new-york style) on the `radix-ui` package, in `src/components/ui/`.
- Hosting is **Netlify** (not Vercel) with the Next runtime v5. Use Netlify features: Forms, scheduled functions, env vars. Don't write `vercel.json` or Vercel Cron.
- Analytics are Umami Cloud (EU), gated by `NEXT_PUBLIC_UMAMI_WEBSITE_ID`. Events are `reminder-signup`, `official-link` and `share`, via `track()` in `src/lib/analytics.ts`.
- Tests use Node's built-in runner (`npm test`). Data files import each other with `.ts` extensions so Node can run them.

## Data rules (most important)
- Scholarships live in `src/data/` (`scholarships.ts` plus `batch-2.ts` and `batch-3.ts`). Field-of-study tags are in `subjects.ts`, and every id must be tagged (a test checks this).
- **Only add dates you have confirmed on the provider's official page.** If the new round isn't published, set `deadlineKind: "expected"` and say so in `deadlineNote`. Never show an unconfirmed round as open.
- Status logic is in `src/lib/status.ts`. It uses calendar days in Africa/Lagos, and its tests are in `tests/status.test.ts`.
- `VERIFIED_AT` is the date the data was last checked.

## Design
- Calm and editorial. Fraunces for display headings, Geist for UI, and Noto Serif only for the Ọ̀nà wordmark (it renders the tone marks properly).
- Use the theme tokens in `src/app/globals.css`. No dark mode for now.
- Use the `make-interfaces-feel-better` skill for UI polish and the `shadcn` skill for components.
- Mobile first. Most users are on Android phones with slow data.

## Phase 2: free full launch, target 11 Dec 2026
Build in this order. Ship each step behind the existing UI without breaking the board.
1. **Database.** Neon Postgres with Drizzle. Move the scholarships into a table, seeded from the current TS files, and keep the TS files as the seed source. Add `last_checked` per scholarship.
2. **Admin screen.** A protected page where Skye can add or edit scholarships without code.
3. **Sign-in.** Email magic link plus Google, with a simple profile: level, field, country and target countries.
4. **Saved scholarships.** Signed-in users can save a scholarship and see a "My list" page.
5. **Email reminders with Resend.** Send 30, 7 and 1 days before deadlines for saved scholarships, plus a Monday "closing soon" digest. Run them from a Netlify scheduled function. Import the beta sign-ups from Netlify Forms.
6. **Telegram bot.** Subscribe to a scholarship or a filter (e.g. "UK master's") and get the same reminders.
7. **Matcher.** Rule-based scoring first, then an AI ranking step behind an API route using `ANTHROPIC_API_KEY`. Give one-line reasons and list anything that disqualifies the user.
8. **Daily source check.** A scheduled function that fetches each official page and flags changed dates for Skye to review. Never auto-publish a changed date.

Env vars Phase 2 will need (set them in Netlify, never commit them): `DATABASE_URL`, `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `RESEND_API_KEY`, `TELEGRAM_BOT_TOKEN`, `ANTHROPIC_API_KEY`. Keep everything free until about 1,000 users. Paid plans (₦2,500/month, ₦15,000/year via Paystack) come later, behind a switch.
