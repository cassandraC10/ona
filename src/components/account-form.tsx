"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckIcon, LogOutIcon, Trash2Icon } from "lucide-react";

import { saveProfile, type SaveState } from "@/app/account/actions";
import { Choices, CountryPicker, PickSelect, Question } from "@/components/choice-chips";
import { Button } from "@/components/ui/button";
import { NATIONALITY_OPTIONS } from "@/data/nationalities";
import { SUBJECTS } from "@/data/subjects";
import { authClient } from "@/lib/auth-client";
import { TARGET_LEVELS, answersFrom } from "@/lib/match-answers";
import { loadAnswers } from "@/lib/match-storage";
import type { CurrentUser, Profile } from "@/lib/session";

type Values = { country: string; level: string; field: string; targetCountries: string[] };

export function AccountForm({ user, profile }: { user: CurrentUser; profile: Profile | null }) {
  const [values, setValues] = useState<Values>({
    country: profile?.country ?? "Nigeria",
    level: profile?.level ?? "Master's",
    field: profile?.field ?? "any",
    targetCountries: profile?.targetCountries ?? [],
  });
  const [fromMatcher, setFromMatcher] = useState(false);
  const [state, action, saving] = useActionState<SaveState, FormData>(saveProfile, null);

  // First visit with no saved profile: fill it in from this phone's Match me answers.
  useEffect(() => {
    if (profile) return;
    const saved = loadAnswers();
    if (!saved) return;
    const a = answersFrom(saved);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of browser storage after mount
    setValues({ country: a.nationality, level: a.targetLevel, field: a.field, targetCountries: a.targetCountries });
    setFromMatcher(true);
  }, [profile]);

  const set = <K extends keyof Values>(key: K, v: Values[K]) => setValues((x) => ({ ...x, [key]: v }));

  return (
    <>
      <form action={action} className="mt-8 flex flex-col gap-8 rounded-3xl bg-card p-5 shadow-[0_0_0_1px_var(--border)] sm:p-8">
        {fromMatcher && (
          <p className="rounded-2xl bg-secondary/70 px-4 py-3 text-sm">
            Filled in from your <b>Match me</b> answers. Check them, then save.
          </p>
        )}
        {/* The chips and selects are client state; these hidden fields carry them to the server action. */}
        <input type="hidden" name="country" value={values.country} />
        <input type="hidden" name="level" value={values.level} />
        <input type="hidden" name="field" value={values.field} />
        {values.targetCountries.map((c) => (
          <input key={c} type="hidden" name="targetCountries" value={c} />
        ))}

        <Question label="Your nationality">
          <PickSelect
            label="Your nationality"
            value={values.country}
            onChange={(v) => set("country", v)}
            options={NATIONALITY_OPTIONS.map((n) => ({ value: n, label: n }))}
          />
        </Question>
        <Choices
          legend="Level you want to study"
          name="levelChoice"
          options={TARGET_LEVELS.map((l) => ({ value: l as string, label: l }))}
          value={values.level}
          onChange={(v) => set("level", v)}
        />
        <Question label="Field of study">
          <PickSelect
            label="Field of study"
            value={values.field}
            onChange={(v) => set("field", v)}
            options={[{ value: "any", label: "Not sure / any field" }, ...SUBJECTS.map((s) => ({ value: s.value, label: s.label }))]}
          />
        </Question>
        <CountryPicker
          legend="Countries you'd like to study in"
          value={values.targetCountries}
          onChange={(v) => set("targetCountries", v)}
        />

        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" size="lg" disabled={saving}>
            {saving ? "Saving…" : "Save profile"}
          </Button>
          {state && (
            <p role="status" className="flex items-center gap-1.5 text-sm text-muted-foreground">
              {state.ok && <CheckIcon className="size-4 text-primary" strokeWidth={2} />}
              {state.message}
            </p>
          )}
        </div>
      </form>

      <AccountActions email={user.email} />
    </>
  );
}

function AccountActions({ email }: { email: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signOut = async () => {
    setBusy(true);
    await authClient.signOut();
    router.push("/");
    router.refresh();
  };

  const deleteAccount = async () => {
    setBusy(true);
    setError(null);
    const { error } = await authClient.deleteUser();
    if (error) {
      // Better Auth asks for a recent sign-in before deleting an account.
      setError("For your safety, please sign out, sign in again, then delete straight away.");
      setBusy(false);
      return;
    }
    router.push("/");
    router.refresh();
  };

  return (
    <section className="mt-10 flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Signed in as <span className="text-foreground">{email}</span>
        </p>
        <Button variant="outline" onClick={signOut} disabled={busy}>
          <LogOutIcon strokeWidth={1.75} />
          Sign out
        </Button>
      </div>

      <div className="rounded-3xl p-5 shadow-[0_0_0_1px_var(--border)] sm:p-6">
        <h2 className="font-display text-xl font-medium">Delete my account</h2>
        <p className="mt-1.5 text-sm text-muted-foreground text-pretty">
          This deletes your account, your profile and your saved scholarships from Ọ̀nà. It can&apos;t be undone.
        </p>
        {!confirming ? (
          <Button variant="outline" className="mt-4" onClick={() => setConfirming(true)}>
            <Trash2Icon strokeWidth={1.75} />
            Delete my account
          </Button>
        ) : (
          <div className="mt-4 flex flex-wrap gap-3">
            <Button onClick={deleteAccount} disabled={busy} className="bg-urgent text-white hover:bg-urgent/90">
              {busy ? "Deleting…" : "Yes, delete everything"}
            </Button>
            <Button variant="ghost" onClick={() => setConfirming(false)} disabled={busy}>
              Keep my account
            </Button>
          </div>
        )}
        {error && (
          <p role="alert" className="mt-3 text-sm text-urgent">
            {error}
          </p>
        )}
      </div>
    </section>
  );
}
