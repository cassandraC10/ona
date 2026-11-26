/**
 * Telegram bot logic with no network or database: parsing commands and
 * filters, choosing which reminders are due, and writing the messages.
 * Tested in tests/telegram.test.ts.
 */
import { ANYWHERE, TARGET_COUNTRIES } from "../../data/countries.ts";
import type { Level, Scholarship } from "../../data/scholarships.ts";
import { daysUntil, formatDate, getStatus } from "../status.ts";

export const BOT_USERNAME = "ona_scholarships_bot";
export const REMINDER_DAYS = [30, 7, 1] as const;
export const MAX_SUBSCRIPTIONS = 20;

export interface TelegramFilter {
  level?: Level;
  countries?: string[];
}

/** "/subscribe@ona_scholarships_bot UK masters" -> { cmd: "subscribe", arg: "UK masters" } */
export function parseCommand(text: string): { cmd: string; arg: string } | null {
  const m = /^\/([a-z]+)(?:@\w+)?(?:\s+([\s\S]*))?$/i.exec(text.trim());
  return m ? { cmd: m[1].toLowerCase(), arg: (m[2] ?? "").trim() } : null;
}

const LEVEL_WORDS: [RegExp, Level][] = [
  [/\b(phd|ph\.d|doctorate|doctoral)\b/i, "PhD"],
  [/\b(masters?|master's|msc|m\.sc|mba|ma|mphil|postgraduate|postgrad)\b/i, "Master's"],
  [/\b(undergraduate|undergrad|bachelors?|bachelor's|bsc|b\.sc|ug|first degree)\b/i, "Undergraduate"],
];

const EUROPE = [
  "United Kingdom",
  "Ireland",
  "Germany",
  "France",
  "Netherlands",
  "Belgium",
  "Sweden",
  "Switzerland",
  "Hungary",
  "Poland",
  "Portugal",
];

const COUNTRY_WORDS: [RegExp, string[]][] = [
  [/\b(uk|u\.k\.|britain|great britain|england|scotland|wales)\b/i, ["United Kingdom"]],
  [/\b(us|u\.s\.|usa|u\.s\.a\.|america|united states)\b/i, ["United States"]],
  [/\b(holland|dutch)\b/i, ["Netherlands"]],
  [/\b(korea)\b/i, ["South Korea"]],
  [/\b(turkey|turkiye|türkiye)\b/i, ["Türkiye"]],
  [/\b(europe|european|eu)\b/i, EUROPE],
  ...TARGET_COUNTRIES.map((c): [RegExp, string[]] => [new RegExp(`\\b${c}\\b`, "i"), [c]]),
];

/** Read a level and/or countries out of free text. Null if it names neither. */
export function parseFilter(text: string): TelegramFilter | null {
  const level = LEVEL_WORDS.find(([re]) => re.test(text))?.[1];
  const countries = [...new Set(COUNTRY_WORDS.filter(([re]) => re.test(text)).flatMap(([, c]) => c))];
  if (!level && countries.length === 0) return null;
  return { ...(level ? { level } : {}), ...(countries.length ? { countries } : {}) };
}

const SHORT: Record<string, string> = { "United Kingdom": "UK", "United States": "US" };

export function filterLabel(f: TelegramFilter): string {
  const where =
    f.countries && f.countries.length === EUROPE.length && EUROPE.every((c) => f.countries!.includes(c))
      ? "Europe"
      : (f.countries ?? []).map((c) => SHORT[c] ?? c).join(", ");
  const level = f.level ? (f.level === "Undergraduate" ? "undergraduate" : f.level === "PhD" ? "PhD" : "master's") : "";
  return [where, level].filter(Boolean).join(" ") || "all scholarships";
}

export function matchesFilter(s: Scholarship, f: TelegramFilter): boolean {
  if (f.level && !s.levels.includes(f.level)) return false;
  if (f.countries?.length) {
    const c = s.countries ?? [];
    if (!c.includes(ANYWHERE) && !c.some((x) => f.countries!.includes(x))) return false;
  }
  return true;
}

/** Scholarships named by an id or part of a name, best first. */
export function findScholarships(query: string, all: Scholarship[]): Scholarship[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const exact = all.find((s) => s.id === q);
  if (exact) return [exact];
  return all.filter((s) => s.name.toLowerCase().includes(q) || s.provider.toLowerCase().includes(q)).slice(0, 5);
}

/** A deadline we can announce: confirmed (not "expected") and not yet passed. */
function announceable(s: Scholarship, now: Date): boolean {
  if (!s.deadline || s.deadlineKind === "expected" || s.deadlineKind === "closed") return false;
  const st = getStatus(s, now);
  return st === "open" || st === "closing" || st === "varies";
}

/** Scholarships whose deadline is exactly 30, 7 or 1 days away today (Lagos time). */
export function dueReminders(all: Scholarship[], now: Date): { s: Scholarship; days: number }[] {
  return all
    .filter((s) => announceable(s, now))
    .map((s) => ({ s, days: daysUntil(s.deadline!, now) }))
    .filter((r) => (REMINDER_DAYS as readonly number[]).includes(r.days));
}

/** Monday digest: announceable deadlines in the next 30 days, soonest first. */
export function closingSoon(all: Scholarship[], now: Date, within = 30): Scholarship[] {
  return all
    .filter((s) => announceable(s, now))
    .filter((s) => {
      const d = daysUntil(s.deadline!, now);
      return d >= 0 && d <= within;
    })
    .sort((a, b) => a.deadline!.localeCompare(b.deadline!));
}

/** Is today Monday in Lagos? */
export function isMondayInLagos(now: Date): boolean {
  return new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Lagos", weekday: "long" }).format(now) === "Monday";
}

// ───────── Messages (Telegram HTML) ─────────

export const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const link = (s: Scholarship, site: string) => `<a href="${site}/scholarships/${s.id}">${esc(s.name)}</a>`;
const when = (days: number) => (days === 1 ? "tomorrow" : `in ${days} days`);

export function reminderMessage(s: Scholarship, days: number, site: string): string {
  const varies = s.deadlineKind === "varies" ? " (earliest known date; courses vary)" : "";
  return [
    `⏰ <b>${link(s, site)}</b> closes ${when(days)}: ${formatDate(s.deadline!)}${varies}.`,
    esc(s.deadlineNote),
    `Apply on the official page: ${esc(s.officialUrl)}`,
  ].join("\n\n");
}

export function digestMessage(list: Scholarship[], site: string, now: Date): string {
  const lines = list.map((s) => `• ${link(s, site)}: ${formatDate(s.deadline!)} (${when(daysUntil(s.deadline!, now))})`);
  return [`📅 <b>Closing in the next 30 days</b> (for your subscriptions)`, ...lines, `\nAll deadlines: ${site}/#closing`].join(
    "\n",
  );
}

export const HELP = [
  "<b>Ọ̀nà reminders</b>: I'll message you 30, 7 and 1 days before deadlines, and send a closing-soon list every Monday.",
  "",
  "/subscribe <i>name</i>: follow one scholarship, e.g. <code>/subscribe chevening</code>",
  "/subscribe <i>filter</i>: follow a group, e.g. <code>/subscribe UK master's</code> or <code>/subscribe PhD Germany</code>",
  "/list: what you follow",
  "/stop 2: stop item 2 from /list. /stop on its own stops everything",
].join("\n");
