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
- **The live data is the Neon database.** Skye edits it in `/admin`. The TS files in `src/data/` (`scholarships.ts`, `batch-2.ts`, `batch-3.ts`, plus `subjects.ts`, `requirements.ts`, `eligibility-rules.ts`, `countries.ts`) are the seed: `db:seed` only adds missing rows and fills empty columns. Once something is edited in /admin, `db:check` will show it as different. That's expected; don't "fix" it by overwriting.
- **Only add dates you have confirmed on the provider's official page.** If the new round isn't published, set `deadlineKind: "expected"` and say so in `deadlineNote`. Never show an unconfirmed round as open.
- **Never invent eligibility rules.** Every matcher rule quotes an eligibility line word for word (`eligibility-rules.ts`, checked by `tests/eligibility.test.ts`; the /admin form enforces the same). Requirements lists only contain what the official page names.
- Status logic is in `src/lib/status.ts`. It uses calendar days in Africa/Lagos, and its tests are in `tests/status.test.ts`.
- `last_checked` per scholarship is the date it was last checked; the footer shows the newest one.

## Design
- Calm and editorial. Fraunces for display headings, Geist for UI, and Noto Serif only for the Ọ̀nà wordmark (it renders the tone marks properly).
- Use the theme tokens in `src/app/globals.css`. No dark mode for now.
- Use the `make-interfaces-feel-better` skill for UI polish and the `shadcn` skill for components.
- Mobile first. Most users are on Android phones with slow data.

## Phase 2: free full launch, target 11 Dec 2026 (built Nov 2026)
Each feature switches itself off when its env var is missing: no UI, no errors, no outside requests. Pages read env vars at build time, so **after adding or changing an env var in Netlify, trigger a new deploy.**

1. **Database. Done.** Neon Postgres with Drizzle (`src/db/`, migrations in `drizzle/`, 0000 to 0007). Pages read through the cached functions in `src/lib/scholarships.ts` (tag `scholarships`).
   - `npm run db:migrate` applies migrations, `npm run db:seed` adds missing scholarships and fills empty columns only, `npm run db:check` compares the database with the TS files (read-only).
   - **Never run `db:seed -- --force` without asking Skye.** It overwrites rows (and so undoes /admin edits). Use `--only <id>`, and run `db:check` first.
   - Production builds fail without `DATABASE_URL`, so old TS data is never served by accident.
2. **Matcher. Done.** `/match`, rule engine in `src/lib/match.ts` (tests in `tests/match.test.ts`). Answers stay in the browser (`src/lib/match-storage.ts`). Umami event `match`.
   - AI top picks (Claude Haiku 5.5, `src/lib/ai-rank*.ts`, `/api/match/rank`): **off until `ANTHROPIC_API_KEY` is set.** 300 calls a day (`ai_usage`), 9-second timeout, only ids and facts from our own data.
3. **Telegram bot. Done.** `src/lib/telegram/`, webhook `/api/telegram/webhook` (secret header derived from the token), `npm run telegram:webhook` registers it. Off until `TELEGRAM_BOT_TOKEN` is set. Reminders 30/7/1 days before confirmed deadlines plus a Monday digest, via `netlify/functions/reminders.mts` -> `/api/cron/reminders` (needs `CRON_SECRET`); `telegram_sent` stops duplicates.
4. **Sign-in. Done.** Better Auth 1.7.21 (pinned), Google only (`src/lib/auth.ts`, `/sign-in`, `/account`). Off until `AUTH_SECRET`, `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET` are set. Profile prefilled from the matcher; Delete my account cascades to everything the person owns. Pages never read the session outside a `<Suspense>`; the header icon is a plain link so pages stay static.
   - **Parked:** the email magic link and Resend, until there's a verified domain (`RESEND_API_KEY`).
5. **Admin screen. Done.** `/admin` for `ADMIN_EMAILS` only (everyone else gets a 404). Add, edit, publish/hide, "checked today"; saves call `updateTag("scholarships")`. New scholarships start hidden.
6. **Daily source check. Done.** `netlify/functions/source-check.mts` runs hourly and checks 8 pages a run (`src/lib/source-check*.ts`). Flags changed dates, broken links, and pages unreachable 3 times in a row in /admin. **Flags only: it never changes a scholarship.**
7. **Saved scholarships. Done.** Save buttons (page and pop-up) and `/my-list` (`saved_scholarships`).
8. **Later:** email reminders with Resend (30/7/1 days plus the Monday digest) and importing the beta sign-ups from Netlify Forms into `reminder_signups`, once a domain is verified. AI picks once there's budget for `ANTHROPIC_API_KEY`.

Env vars (set in Netlify and `.env.local`, never commit them): `DATABASE_URL`, `CRON_SECRET`, `TELEGRAM_BOT_TOKEN`, `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `ADMIN_EMAILS`; later `RESEND_API_KEY` and `ANTHROPIC_API_KEY`. Keep everything free until about 1,000 users. Paid plans (₦2,500/month, ₦15,000/year via Paystack) come later, behind a switch.
