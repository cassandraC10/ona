import type { Scholarship } from "../data/scholarships.ts";
import { getStatus, urgency } from "./status.ts";

/**
 * "Also worth a look": the soonest-closing scholarships that aren't closed.
 * Ones that share a level with this scholarship come first; if there aren't
 * enough, the rest is filled with anything else that's still open.
 */
export function pickRelated(s: Scholarship, all: Scholarship[], now: Date, count = 3): Scholarship[] {
  const notClosed = all
    .filter((o) => o.id !== s.id && getStatus(o, now) !== "closed")
    .sort((a, b) => urgency(a, now) - urgency(b, now));
  const sameLevel = notClosed.filter((o) => o.levels.some((l) => s.levels.includes(l)));
  const others = notClosed.filter((o) => !sameLevel.includes(o));
  return [...sameLevel, ...others].slice(0, count);
}
