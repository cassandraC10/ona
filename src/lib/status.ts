import type { Scholarship } from "@/data/scholarships";

export type Status = "closing" | "open" | "opening" | "varies" | "closed";

export const CLOSING_SOON_DAYS = 30;
const DAY = 86_400_000;
const TZ = "Africa/Lagos";

/** Today's calendar date in Lagos, as YYYY-MM-DD. */
export function todayKey(now: Date) {
  // en-CA formats as YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(now);
}

function dayNumber(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / DAY;
}

/**
 * Whole calendar days from today (Lagos) to the given date.
 * 0 = it's today, 1 = tomorrow, negative = already passed.
 */
export function daysUntil(iso: string, now: Date) {
  return dayNumber(iso) - dayNumber(todayKey(now));
}

export function getStatus(s: Scholarship, now: Date): Status {
  if (s.deadlineKind === "closed") return "closed";
  if (s.opens && daysUntil(s.opens, now) > 0) return "opening";
  // Next round not officially published yet: never claim it is open.
  if (s.deadlineKind === "expected") {
    if (s.deadline && daysUntil(s.deadline, now) < 0) return "closed";
    return "opening";
  }
  if (!s.deadline) return "varies";
  const d = daysUntil(s.deadline, now);
  if (d < 0) return s.deadlineKind === "varies" ? "varies" : "closed";
  if (d <= CLOSING_SOON_DAYS) return "closing";
  return "open";
}

/** True only when we know of at least one live closing date. */
export function isAcceptingNow(s: Scholarship, now: Date) {
  const st = getStatus(s, now);
  return st === "open" || st === "closing";
}

export const statusLabel: Record<Status, string> = {
  closing: "Closing soon",
  open: "Open",
  opening: "Opening soon",
  varies: "Check each course",
  closed: "Closed",
};

/** Lower = more urgent. Used to sort the board and the carousel. */
export function urgency(s: Scholarship, now: Date) {
  const st = getStatus(s, now);
  const rank: Record<Status, number> = { closing: 0, open: 1, opening: 2, varies: 3, closed: 4 };
  const days = s.deadline ? daysUntil(s.deadline, now) : 9999;
  return rank[st] * 100_000 + Math.max(days, 0);
}

export function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;

export function countdownText(s: Scholarship, now: Date) {
  const st = getStatus(s, now);
  if (st === "closed") return s.nextRound ? "Next round TBC" : "Closed";
  if (st === "opening") {
    const approx = s.deadlineKind === "expected" ? "~" : "";
    if (s.opens && daysUntil(s.opens, now) > 0) return `Opens in ${approx}${plural(daysUntil(s.opens, now), "day")}`;
    return "Call not published yet";
  }
  if (!s.deadline) return "Check each course";
  const d = daysUntil(s.deadline, now);
  if (d < 0) return "Check each course";
  if (d === 0) return "Closes today";
  if (d === 1) return "Closes tomorrow";
  return `${plural(d, "day")} left`;
}

/** Short deadline line used on the board, e.g. "8 Dec 2026 · 12 days left". */
export function deadlineLine(s: Scholarship, now: Date) {
  const st = getStatus(s, now);
  if (!s.deadline || st === "closed" || (st === "varies" && daysUntil(s.deadline, now) < 0)) {
    return countdownText(s, now);
  }
  if (st === "opening") {
    const label = s.deadlineKind === "expected" ? "closes ~" : "closes ";
    return `${countdownText(s, now)} · ${label}${formatDate(s.deadline)}`;
  }
  const from = s.deadlineKind === "varies" ? "from " : "";
  return `${from}${formatDate(s.deadline)} · ${countdownText(s, now)}`;
}
