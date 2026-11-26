import type { Scholarship } from "@/data/scholarships";

export type Status = "closing" | "open" | "opening" | "varies" | "closed";

export const CLOSING_SOON_DAYS = 30;
const DAY = 86_400_000;

export function parseDate(iso: string) {
  // Treat deadlines as end-of-day UTC so "today" still counts as open.
  return new Date(`${iso}T23:59:59Z`);
}

export function daysUntil(iso: string, now: Date) {
  return Math.ceil((parseDate(iso).getTime() - now.getTime()) / DAY);
}

export function getStatus(s: Scholarship, now: Date): Status {
  if (s.deadlineKind === "closed") return "closed";
  if (s.opens && parseDate(s.opens).getTime() > now.getTime() + DAY) return "opening";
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

export const statusLabel: Record<Status, string> = {
  closing: "Closing soon",
  open: "Open",
  opening: "Opening soon",
  varies: "Varies by course",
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
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(parseDate(iso));
}

export function countdownText(s: Scholarship, now: Date) {
  const st = getStatus(s, now);
  if (st === "closed") return s.nextRound ? "Next round TBC" : "Closed";
  if (st === "opening") {
    const approx = s.deadlineKind === "expected" ? "~" : "";
    if (s.opens) {
      const d = daysUntil(s.opens, now);
      return `Opens in ${approx}${d} day${d === 1 ? "" : "s"}`;
    }
    return "Call not published yet";
  }
  if (!s.deadline) return "Check each course";
  const d = daysUntil(s.deadline, now);
  if (d < 0) return "Check each course";
  if (d === 0) return "Closes today";
  return `${d} day${d === 1 ? "" : "s"} left`;
}

/** Short deadline line used on the board, e.g. "8 Dec 2026 · 13 days left". */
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
