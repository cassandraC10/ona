"use server";

import { refresh } from "next/cache";

import { getScholarships } from "@/lib/scholarships";
import { setSaved } from "@/lib/saved";
import { getCurrentUser } from "@/lib/session";

/** Save or unsave. Returns "sign-in" when nobody is signed in. */
export async function toggleSaved(scholarshipId: string, save: boolean): Promise<"ok" | "sign-in"> {
  const user = await getCurrentUser();
  if (!user) return "sign-in";
  // Only published scholarships can be saved; anything can be removed.
  if (save && !(await getScholarships()).some((s) => s.id === scholarshipId)) return "ok";
  await setSaved(user.id, scholarshipId, save);
  return "ok";
}

/** Remove from "My list" (and re-render the list). */
export async function removeSaved(scholarshipId: string): Promise<void> {
  const user = await getCurrentUser();
  if (!user) return;
  await setSaved(user.id, scholarshipId, false);
  refresh();
}
