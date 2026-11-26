import "server-only";

import { and, desc, eq } from "drizzle-orm";

import { db } from "@/db/client";
import { savedScholarships } from "@/db/schema";

export async function savedIds(userId: string): Promise<string[]> {
  if (!db) return [];
  const rows = await db
    .select({ id: savedScholarships.scholarshipId })
    .from(savedScholarships)
    .where(eq(savedScholarships.userId, userId))
    .orderBy(desc(savedScholarships.createdAt));
  return rows.map((r) => r.id);
}

export async function setSaved(userId: string, scholarshipId: string, saved: boolean): Promise<void> {
  if (!db) return;
  if (saved) {
    await db.insert(savedScholarships).values({ userId, scholarshipId }).onConflictDoNothing();
  } else {
    await db
      .delete(savedScholarships)
      .where(and(eq(savedScholarships.userId, userId), eq(savedScholarships.scholarshipId, scholarshipId)));
  }
}
