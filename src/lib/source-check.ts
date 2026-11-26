/**
 * Daily source check: the pure parts (no network or database), tested in
 * tests/source-check.test.ts. It only ever produces flags for Skye to review;
 * nothing here changes a scholarship.
 */
import { formatDate } from "./status.ts";

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const MONTH = "(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?";
const DAY = "(\\d{1,2})(?:st|nd|rd|th)?";
const YEAR = "(20\\d{2})";

/** Page HTML to plain text: drop scripts, styles and tags, decode a few entities. */
export function htmlToText(html: string): string {
  return html
    .replace(/<(script|style|noscript|svg)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ");
}

function iso(y: number, m: number, d: number): string | null {
  const date = new Date(Date.UTC(y, m, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m || date.getUTCDate() !== d) return null;
  return date.toISOString().slice(0, 10);
}

/**
 * Every calendar date written on the page ("6 October 2026", "October 6, 2026",
 * "15 Jan 2027", "2026-10-06"), sorted and without repeats. Only dates from
 * last year to three years ahead count, so copyright lines and old news fade out.
 * Numeric dates like 06/10/2026 are skipped: day and month order is ambiguous.
 */
export function extractDates(html: string, now: Date): string[] {
  const text = htmlToText(html);
  const thisYear = now.getUTCFullYear();
  const found = new Set<string>();
  const add = (y: string, m: number, d: string) => {
    const year = Number(y);
    if (year < thisYear - 1 || year > thisYear + 3) return;
    const v = iso(year, m, Number(d));
    if (v) found.add(v);
  };
  const month = (name: string) => MONTHS.indexOf(name.slice(0, 3).toLowerCase());

  for (const m of text.matchAll(new RegExp(`\\b${DAY}\\s+(?:of\\s+)?${MONTH},?\\s+${YEAR}\\b`, "gi"))) add(m[3], month(m[2]), m[1]);
  for (const m of text.matchAll(new RegExp(`\\b${MONTH}\\s+${DAY},?\\s+${YEAR}\\b`, "gi"))) add(m[3], month(m[1]), m[2]);
  for (const m of text.matchAll(/\b(20\d{2})-(\d{2})-(\d{2})\b/g)) add(m[1], Number(m[2]) - 1, m[3]);
  return [...found].sort();
}

export function diffDates(before: string[], after: string[]): { added: string[]; removed: string[] } {
  return {
    added: after.filter((d) => !before.includes(d)),
    removed: before.filter((d) => !after.includes(d)),
  };
}

export type FlagKind = "dates-changed" | "dead-link" | "unreachable";

/** After this many failed checks in a row, an unreachable page gets a flag. */
export const UNREACHABLE_AFTER = 3;

export type CheckOutcome =
  | { kind: "ok"; dates: string[] | null }
  | { kind: "dead"; status: number }
  | { kind: "failed"; reason: string };

/** Sort an HTTP result. Blocked (403/429) and server errors are "failed", not "dead". */
export function classify(status: number | null, reason?: string): "ok" | "dead" | "failed" {
  if (status === null) return reason?.includes("ENOTFOUND") ? "dead" : "failed";
  if (status === 404 || status === 410) return "dead";
  if (status >= 200 && status < 300) return "ok";
  return "failed";
}

/** What to flag after a check, given the dates found last time (null = no baseline yet). */
export function flagFor(
  outcome: CheckOutcome,
  previousDates: string[] | null,
  failCount: number,
  ourDeadline: string | null,
): { kind: FlagKind; detail: string } | null {
  if (outcome.kind === "dead") {
    return { kind: "dead-link", detail: `The official link returns ${outcome.status || "no such site"}. Find the new page.` };
  }
  if (outcome.kind === "failed") {
    return failCount >= UNREACHABLE_AFTER
      ? { kind: "unreachable", detail: `Couldn't open the official page ${failCount} checks in a row (${outcome.reason}). Check it by hand.` }
      : null;
  }
  if (!outcome.dates || previousDates === null) return null; // first look: baseline only
  const { added, removed } = diffDates(previousDates, outcome.dates);
  if (added.length === 0 && removed.length === 0) return null;
  const fmt = (ds: string[]) => ds.map(formatDate).join(", ");
  const parts = [
    added.length ? `New dates on the page: ${fmt(added)}.` : "",
    removed.length ? `No longer on the page: ${fmt(removed)}.` : "",
    ourDeadline && !outcome.dates.includes(ourDeadline) ? `Our deadline (${formatDate(ourDeadline)}) isn't on the page now.` : "",
  ];
  return { kind: "dates-changed", detail: parts.filter(Boolean).join(" ") };
}
