import "server-only";

import { headers } from "next/headers";
import { eq } from "drizzle-orm";

import { db } from "@/db/client";
import { profiles } from "@/db/schema";
import { authEnabled, getAuth } from "@/lib/auth";

export type CurrentUser = { id: string; name: string; email: string; image?: string | null };

/**
 * The signed-in person, or null. Reads the request's cookies, so (with Cache
 * Components) only call it inside a <Suspense> boundary or a server action.
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  if (!authEnabled()) return null;
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) return null;
  const { id, name, email, image } = session.user;
  return { id, name, email, image };
}

export type Profile = {
  country: string | null;
  level: string | null;
  field: string | null;
  targetCountries: string[];
};

export async function getProfile(userId: string): Promise<Profile | null> {
  if (!db) return null;
  const [row] = await db.select().from(profiles).where(eq(profiles.userId, userId));
  return row
    ? { country: row.country, level: row.level, field: row.field, targetCountries: row.targetCountries }
    : null;
}

/** Comma-separated ADMIN_EMAILS, compared case-insensitively. */
export function isAdmin(user: CurrentUser | null): boolean {
  if (!user) return false;
  const admins = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return admins.includes(user.email.toLowerCase());
}
