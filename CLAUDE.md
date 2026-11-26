@AGENTS.md

# Ọ̀nà: project guide for Claude Code

Ọ̀nà (ona-bot.netlify.app) is a scholarship board for Nigerian and African students: verified deadlines, a page per scholarship, and reminders. The owner is Skye, who is a designer and not a full-time developer. Explain decisions in plain words, keep changes small and reviewable, and commit with clear messages.

## Standing rules
- **"Test on your phone" checklist.** Every push that changes something visible ends with a short checklist for Skye: what to open, what to tap, and what should happen. Write it for a phone (most users are on Android with slow data).
- Never run `db:seed -- --force` without asking Skye first (see Phase 2, step 1).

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
1. **Database. Done (Nov 2026).** Neon Postgres with Drizzle (`src/db/`, migrations in `drizzle/`). Pages read through the cached functions in `src/lib/scholarships.ts` (tag `scholarships`). The TS files in `src/data/` stay the seed source.
   - `npm run db:migrate` applies migrations, `npm run db:seed` adds missing scholarships only, and `npm run db:check` compares the database with the TS files (read-only).
   - **Never run `db:seed -- --force` without asking Skye.** It overwrites database rows. Use `--only <id>` to limit it, and run `db:check` first.
   - Production builds fail without `DATABASE_URL`, so old TS data is never served by accident.
2. **Matcher (no account needed).** A short "Match me" flow: nationality, current level and class of degree, field, years of work experience, target level and target countries. Rank every published scholarship that isn't closed, using hard rules taken only from our data. Give each match a one-line reason built from the scholarship's own fields, and list any disqualifiers. **Never invent eligibility rules that aren't in our data.** The AI ranking step (Claude Haiku 5.5) is on only when `ANTHROPIC_API_KEY` is set, and the rule-based result always shows first. Track a `match` Umami event.
3. **Telegram bot** (@ona_scholarships_bot, `TELEGRAM_BOT_TOKEN`). A webhook route, plus a "Get Telegram reminders" button on each scholarship page linking to `t.me/ona_scholarships_bot?start=<id>`. Commands `/start`, `/subscribe` (a scholarship or a filter like "UK master's"), `/list` and `/stop`. Reminders 30, 7 and 1 days before, plus a Monday digest, from a Netlify scheduled function. Chat ids are stored in the database.
4. **Sign-in.** Better Auth (exact version pinned), Google only for now. Profile: level, field, country and target countries (countries, not regions), plus "Delete my account". Prefill the profile from the matcher if the person used it. **Parked:** the email magic link and Resend, until there's a verified domain.
5. **Admin screen.** Only for emails in `ADMIN_EMAILS`. Add, edit, publish/unpublish, set `last_checked`, and refresh the `scholarships` cache tag on save.
6. **Daily source check.** A Netlify scheduled function fetches each official link and flags changed dates or dead links in the admin screen. Never auto-publish a change. Batch the checks to stay within Netlify's function time limits.
7. **Saved scholarships.** Signed-in users can save a scholarship and see a "My list" page.
8. **Later:** email reminders with Resend (30/7/1 days plus the Monday digest), and importing the beta sign-ups from Netlify Forms, once a domain is verified.

Env vars Phase 2 will need (set them in Netlify, never commit them): `DATABASE_URL`, `ADMIN_EMAILS`, `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `RESEND_API_KEY`, `TELEGRAM_BOT_TOKEN`, `ANTHROPIC_API_KEY`. Keep everything free until about 1,000 users. Paid plans (₦2,500/month, ₦15,000/year via Paystack) come later, behind a switch.
