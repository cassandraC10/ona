import "server-only";

import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";

import { db } from "@/db/client";
import { scholarships, type ScholarshipRow } from "@/db/schema";
import { getCurrentUser, isAdmin, type CurrentUser } from "@/lib/session";

/** Admin pages and actions: only for ADMIN_EMAILS. Everyone else gets a plain 404. */
export async function requireAdmin(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user || !isAdmin(user) || !db) notFound();
  return user;
}

/** Every scholarship, drafts included, straight from the database (never cached). */
export async function listAllScholarships(): Promise<ScholarshipRow[]> {
  return db!.select().from(scholarships).orderBy(asc(scholarships.name));
}

export async function getScholarshipRow(id: string): Promise<ScholarshipRow | undefined> {
  const [row] = await db!.select().from(scholarships).where(eq(scholarships.id, id));
  return row;
}
