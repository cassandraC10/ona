import "server-only";

import { and, asc, eq, isNull, lt, or, sql } from "drizzle-orm";

import { db } from "@/db/client";
import { scholarships, sourceChecks, sourceFlags } from "@/db/schema";
import { SITE_URL } from "@/lib/site";
import { classify, extractDates, flagFor, type CheckOutcome } from "@/lib/source-check";

/** Pages checked per run. The hourly schedule covers every scholarship within a day. */
const BATCH = 8;
const FETCH_TIMEOUT_MS = 5_000;
/** Don't re-check a page within this many hours. */
const RECHECK_AFTER_HOURS = 20;
const MAX_BYTES = 1_500_000;

async function fetchPage(url: string, now: Date): Promise<{ outcome: CheckOutcome; status: number | null }> {
  try {
    const res = await fetch(url, {
      redirect: "follow",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: {
        "user-agent": `Mozilla/5.0 (compatible; OnaSourceCheck/1.0; +${SITE_URL})`,
        accept: "text/html,application/xhtml+xml",
      },
    });
    const kind = classify(res.status);
    if (kind === "dead") return { outcome: { kind: "dead", status: res.status }, status: res.status };
    if (kind === "failed") return { outcome: { kind: "failed", reason: String(res.status) }, status: res.status };
    if (!(res.headers.get("content-type") ?? "").includes("html")) {
      return { outcome: { kind: "ok", dates: null }, status: res.status }; // e.g. a PDF: link works, no dates read
    }
    const html = (await res.text()).slice(0, MAX_BYTES);
    return { outcome: { kind: "ok", dates: extractDates(html, now) }, status: res.status };
  } catch (error) {
    const reason = error instanceof Error ? `${error.name}: ${(error.cause as Error)?.message ?? error.message}` : "error";
    return { outcome: classify(null, reason) === "dead" ? { kind: "dead", status: 0 } : { kind: "failed", reason: "timeout or network error" }, status: null };
  }
}

/**
 * Check the pages that haven't been checked for a while. Only writes to
 * source_checks and source_flags; never touches a scholarship.
 */
export async function runSourceCheck(stopAt: number): Promise<{ checked: number; flagged: number }> {
  if (!db) return { checked: 0, flagged: 0 };
  const now = new Date();
  const cutoff = new Date(now.getTime() - RECHECK_AFTER_HOURS * 3_600_000);

  const due = await db
    .select({
      id: scholarships.id,
      url: scholarships.officialUrl,
      deadline: scholarships.deadline,
      kind: scholarships.deadlineKind,
      prevDates: sourceChecks.dates,
      failCount: sourceChecks.failCount,
    })
    .from(scholarships)
    .leftJoin(sourceChecks, eq(sourceChecks.scholarshipId, scholarships.id))
    .where(and(eq(scholarships.published, true), or(isNull(sourceChecks.checkedAt), lt(sourceChecks.checkedAt, cutoff))))
    .orderBy(sql`${sourceChecks.checkedAt} asc nulls first`, asc(scholarships.id))
    .limit(BATCH);

  let flagged = 0;
  await Promise.all(
    due.map(async (s) => {
      if (Date.now() > stopAt) return;
      const { outcome, status } = await fetchPage(s.url, now);
      const failCount = outcome.kind === "failed" ? (s.failCount ?? 0) + 1 : 0;
      const ourDeadline = s.kind === "fixed" || s.kind === "varies" ? s.deadline : null;
      const flag = flagFor(outcome, s.prevDates ?? null, failCount, ourDeadline);

      const dates = outcome.kind === "ok" && outcome.dates ? outcome.dates : (s.prevDates ?? null);
      await db!
        .insert(sourceChecks)
        .values({ scholarshipId: s.id, checkedAt: now, httpStatus: status, dates, failCount })
        .onConflictDoUpdate({
          target: sourceChecks.scholarshipId,
          set: { checkedAt: now, httpStatus: status, dates, failCount },
        });

      if (flag) {
        // One open flag per scholarship and kind: a newer finding replaces the older text.
        const [open] = await db!
          .select({ id: sourceFlags.id })
          .from(sourceFlags)
          .where(and(eq(sourceFlags.scholarshipId, s.id), eq(sourceFlags.kind, flag.kind), isNull(sourceFlags.dismissedAt)));
        if (open) {
          await db!.update(sourceFlags).set({ detail: flag.detail, createdAt: now }).where(eq(sourceFlags.id, open.id));
        } else {
          await db!.insert(sourceFlags).values({ scholarshipId: s.id, kind: flag.kind, detail: flag.detail });
        }
        flagged++;
      }
    }),
  );
  return { checked: due.length, flagged };
}

export type OpenFlag = {
  id: number;
  scholarshipId: string;
  name: string;
  officialUrl: string;
  kind: string;
  detail: string;
  createdAt: Date;
};

export async function listOpenFlags(): Promise<OpenFlag[]> {
  if (!db) return [];
  return db
    .select({
      id: sourceFlags.id,
      scholarshipId: sourceFlags.scholarshipId,
      name: scholarships.name,
      officialUrl: scholarships.officialUrl,
      kind: sourceFlags.kind,
      detail: sourceFlags.detail,
      createdAt: sourceFlags.createdAt,
    })
    .from(sourceFlags)
    .innerJoin(scholarships, eq(scholarships.id, sourceFlags.scholarshipId))
    .where(isNull(sourceFlags.dismissedAt))
    .orderBy(sql`${sourceFlags.createdAt} desc`);
}
