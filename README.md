# Ọ̀nà: the way to funded study

A scholarship board for Nigerian and African students. Every deadline is checked against the provider's official page.
Sister project to **Signal** (kasjob-ai.vercel.app).

**Stack:** Next.js 16 · TypeScript · Tailwind CSS v4 · shadcn/ui (new-york, Radix) · Vercel

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

## What's in the MVP

- **Hero:** live counts (accepting applications / closing in 30 days / fully funded)
- **Closing soonest carousel:** scrolls horizontally, pauses on hover/focus, sorted by urgency
- **The board:** table of all 15 scholarships, with search plus filters for level, region, funding and status
- **Modal:** click any row or card; **Esc** closes it. Shows covers, eligibility, how to apply, deadline note and official link
- **Live status:** computed from today's date (Closing soon ≤ 30 days / Open / Opening soon / Varies / Closed)
- No auth, no apply flow, no dark mode (per the brief)

## Public beta: setup you do once (about 10 minutes)

1. **Turn on Netlify Forms.** Netlify → your site → *Forms* → **Enable form detection**, then redeploy. Sign-ups land under *Forms → reminders* (email, level, which scholarship, source). Turn on email notifications so you see each sign-up.
   - The form posts to `/__forms.html` (required by Netlify's Next.js runtime). It only works on Netlify, not on `localhost`.
2. **Analytics (free).** Create a free Umami Cloud account and add a website. Copy its *Website ID* into Netlify → *Site configuration → Environment variables* as `NEXT_PUBLIC_UMAMI_WEBSITE_ID`, then redeploy. Events tracked: `reminder-signup`, `official-link`, `share` (with channel).
3. **Site URL (for share previews and the sitemap).** Optional: set `NEXT_PUBLIC_SITE_URL` (defaults to `https://ona-bot.netlify.app`). Change it when you buy a domain.
4. **Google.** Add the site in Google Search Console and submit `/sitemap.xml`.

## What's in the beta

- 62 verified scholarships (batch 1 + `src/data/batch-2.ts` + `src/data/batch-3.ts`), across UK, Europe, Africa, Asia, North America, Oceania, Nigeria and multi-country, with a field-of-study filter (`src/data/subjects.ts`)
- A page per scholarship at `/scholarships/[id]`, with SEO metadata, a share image (`opengraph-image`), WhatsApp/X/copy-link sharing, a reminder sign-up and related scholarships
- Countdowns use calendar days in Lagos time (fixes an off-by-one)
- A pause button on the carousel for accessibility
- `npm test` runs the status-logic tests (Node's built-in runner)

## Data

`src/data/scholarships.ts` holds 15 scholarships, 5 each for UK / Europe / Rest of world. `VERIFIED_AT` stamps the date they were checked.
`deadlineKind` keeps the UI honest:

| kind | meaning |
|---|---|
| `fixed` | one published closing date |
| `varies` | each course or partner sets its own date (we show the earliest known one) |
| `expected` | next round not published yet, so the date is the usual window and is never shown as "Open" |
| `closed` | round closed; `nextRound` says when it usually reopens |

To add a scholarship, copy an entry, fill it from the **official** page, and bump `VERIFIED_AT`.

## Skills installed (from the course guideline)

- `shadcn/ui`: `.agents/skills/shadcn`
- `make-interfaces-feel-better`: `.agents/skills/make-interfaces-feel-better`

UI primitives live in `src/components/ui` and follow standard shadcn source. On your own machine, `npx shadcn@latest add <component>` works with `components.json`.

---

## Roadmap and prompts for the next phases

### Phase 2: free full launch (target 11 Dec 2026)
The full plan and build order are in `CLAUDE.md`, which Claude Code reads automatically. To start, open Claude Code in this folder and say:
> We're starting Phase 2 of Ọ̀nà. Read CLAUDE.md, then help me plan step 1 (Neon + Drizzle database) before writing code.

### Phase 3: Launch video
Use the "Launch Video Concept and Story" prompt from the course doc as it is.
