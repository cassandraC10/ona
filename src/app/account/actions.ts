"use server";

import { db } from "@/db/client";
import { profiles } from "@/db/schema";
import { TARGET_COUNTRIES } from "@/data/countries";
import { NATIONALITY_OPTIONS } from "@/data/nationalities";
import { SUBJECTS } from "@/data/subjects";
import { TARGET_LEVELS } from "@/lib/match-answers";
import { getCurrentUser } from "@/lib/session";

export type SaveState = { ok: boolean; message: string } | null;

const oneOf = (value: FormDataEntryValue | null, allowed: readonly string[]) =>
  typeof value === "string" && allowed.includes(value) ? value : null;

export async function saveProfile(_prev: SaveState, form: FormData): Promise<SaveState> {
  const user = await getCurrentUser();
  if (!user || !db) return { ok: false, message: "Please sign in again." };

  const values = {
    country: oneOf(form.get("country"), NATIONALITY_OPTIONS),
    level: oneOf(form.get("level"), TARGET_LEVELS),
    field: oneOf(form.get("field"), ["any", ...SUBJECTS.map((s) => s.value)]),
    targetCountries: [
      ...new Set(
        form
          .getAll("targetCountries")
          .filter((c): c is string => typeof c === "string" && (TARGET_COUNTRIES as readonly string[]).includes(c)),
      ),
    ],
  };

  await db
    .insert(profiles)
    .values({ userId: user.id, ...values })
    .onConflictDoUpdate({ target: profiles.userId, set: values });
  return { ok: true, message: "Saved" };
}
