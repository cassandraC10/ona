import { asc, eq } from "drizzle-orm";
import type { Scholarship } from "../data/scholarships.ts";
import { db } from "./client.ts";
import { fromRow } from "./mappers.ts";
import { scholarships } from "./schema.ts";

/**
 * Plain database reads with no Next.js caching, so Node scripts can use them
 * too. Pages should use src/lib/scholarships.ts, which adds the cache.
 *
 * Returns null when there's no database (DATABASE_URL not set).
 */
export async function loadPublishedScholarships(): Promise<Scholarship[] | null> {
  if (!db) return null;
  const rows = await db
    .select()
    .from(scholarships)
    .where(eq(scholarships.published, true))
    .orderBy(asc(scholarships.name));
  return rows.map(fromRow);
}
