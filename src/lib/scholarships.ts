import { cacheLife, cacheTag } from "next/cache";

import { scholarships as seedScholarships, VERIFIED_AT, type Scholarship } from "@/data/scholarships";
import { subjectTagsFor } from "@/data/subjects";
import { loadPublishedScholarships } from "@/db/queries";
import { pickRelated } from "@/lib/related";

/** Cache tag for every scholarship read. The admin screen clears it after an edit. */
export const SCHOLARSHIPS_TAG = "scholarships";

/**
 * All published scholarships. Cached for hours and shared by every visitor,
 * so the database is only asked occasionally (or right after an admin edit).
 */
export async function getScholarships(): Promise<Scholarship[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(SCHOLARSHIPS_TAG);

  const fromDb = await loadPublishedScholarships();
  if (fromDb) return fromDb;

  // No DATABASE_URL. Fine for local work, but never quietly serve old data in production.
  if (process.env.NODE_ENV === "production" && process.env.ONA_ALLOW_TS_FALLBACK !== "1") {
    throw new Error(
      "DATABASE_URL is not set, so Ọ̀nà can't load scholarships. Add it in Netlify, " +
        "or set ONA_ALLOW_TS_FALLBACK=1 to build from the TS files on purpose.",
    );
  }
  console.warn("[ona] DATABASE_URL not set: showing scholarships from src/data/ instead of the database.");
  return seedScholarships.map((s) => ({ ...s, subjects: subjectTagsFor(s.id) }));
}

export async function getScholarship(id: string): Promise<Scholarship | undefined> {
  return (await getScholarships()).find((s) => s.id === id);
}

/** The most recent "last checked" date across all scholarships (YYYY-MM-DD). */
export async function getVerifiedAt(): Promise<string> {
  return (await getScholarships())
    .map((s) => s.checked ?? VERIFIED_AT)
    .reduce((latest, d) => (d > latest ? d : latest), "");
}

/**
 * A small pool of related scholarships for a scholarship page, picked on the
 * server so the page doesn't ship all 62. The browser narrows it to 3 with
 * today's date, so anything that closes after the cache was built drops out.
 */
export async function getRelatedPool(id: string): Promise<Scholarship[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(SCHOLARSHIPS_TAG);
  const all = await getScholarships();
  const s = all.find((o) => o.id === id);
  return s ? pickRelated(s, all, new Date(), 6) : [];
}
