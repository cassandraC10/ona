import "server-only";

import { timingSafeEqual } from "node:crypto";

/**
 * Scheduled jobs call /api/cron/* with "Authorization: Bearer <CRON_SECRET>".
 * Without CRON_SECRET set, every cron route refuses.
 */
export function isCronRequest(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  const header = request.headers.get("authorization");
  if (!secret || !header) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const given = Buffer.from(header);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/** Stop work a little before Netlify's 10-second limit for regular functions. */
export const stopAtFromNow = (ms = 8_000) => Date.now() + ms;
