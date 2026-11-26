"use server";

import { redirect } from "next/navigation";
import { refresh, updateTag } from "next/cache";
import { eq } from "drizzle-orm";

import { db } from "@/db/client";
import { scholarships, sourceFlags } from "@/db/schema";
import { getScholarshipRow, requireAdmin } from "@/lib/admin/data";
import { parseScholarshipForm } from "@/lib/admin/scholarship-form";
import { SCHOLARSHIPS_TAG } from "@/lib/scholarships";
import { todayKey } from "@/lib/status";

export type EditorState = { errors: Record<string, string> } | null;

/** Save the add/edit form. On success the public pages refresh straight away. */
export async function saveScholarship(_prev: EditorState, form: FormData): Promise<EditorState> {
  await requireAdmin();
  const mode = form.get("mode") === "new" ? "new" : "edit";
  const result = parseScholarshipForm({
    get: (k) => {
      const v = form.get(k);
      return typeof v === "string" ? v : null;
    },
    getAll: (k) => form.getAll(k).filter((v): v is string => typeof v === "string"),
  });
  if (!result.ok) return { errors: result.errors };
  const { row } = result;

  if (mode === "new") {
    if (await getScholarshipRow(row.id)) return { errors: { id: "A scholarship with this id already exists" } };
    await db!.insert(scholarships).values(row);
  } else {
    const { id, ...changes } = row;
    await db!.update(scholarships).set(changes).where(eq(scholarships.id, id));
  }
  updateTag(SCHOLARSHIPS_TAG);
  redirect(`/admin?saved=${encodeURIComponent(row.id)}`);
}

export async function setPublished(id: string, published: boolean): Promise<void> {
  await requireAdmin();
  await db!.update(scholarships).set({ published }).where(eq(scholarships.id, id));
  updateTag(SCHOLARSHIPS_TAG);
  refresh(); // re-render the admin list
}

/** "I checked the official page today and nothing changed." */
export async function markCheckedToday(id: string): Promise<void> {
  await requireAdmin();
  await db!.update(scholarships).set({ lastChecked: todayKey(new Date()) }).where(eq(scholarships.id, id));
  updateTag(SCHOLARSHIPS_TAG);
  refresh();
}

/** "I've looked at this flag" (after fixing the scholarship, or if it's a false alarm). */
export async function dismissFlag(id: number): Promise<void> {
  await requireAdmin();
  await db!.update(sourceFlags).set({ dismissedAt: new Date() }).where(eq(sourceFlags.id, id));
  refresh();
}
