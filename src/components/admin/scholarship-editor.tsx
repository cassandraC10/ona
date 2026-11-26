"use client";

import { useActionState, useState } from "react";
import Link from "next/link";

import { saveScholarship, type EditorState } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { ANYWHERE, TARGET_COUNTRIES } from "@/data/countries";
import { SUBJECTS } from "@/data/subjects";
import type { ScholarshipRow } from "@/db/schema";
import { DEADLINE_KINDS, FUNDINGS, LEVELS, REGIONS, requirementsToText } from "@/lib/admin/scholarship-form";
import { todayKey } from "@/lib/status";
import { cn } from "@/lib/utils";

const field =
  "w-full rounded-2xl bg-card px-4 py-2.5 text-base shadow-[0_0_0_1px_var(--input)] outline-none transition-[box-shadow] duration-150 focus-visible:shadow-[0_0_0_1px_var(--primary),0_0_0_4px_var(--ring)] sm:text-sm";

/** Add or edit one scholarship. Lists are one item per line. */
export function ScholarshipEditor({ initial }: { initial?: ScholarshipRow }) {
  const [state, action, saving] = useActionState<EditorState, FormData>(saveScholarship, null);
  const [lastChecked, setLastChecked] = useState(initial?.lastChecked ?? todayKey(new Date()));
  const errors = state?.errors ?? {};
  const v = initial;

  return (
    <form action={action} className="mt-8 flex flex-col gap-6">
      <input type="hidden" name="mode" value={v ? "edit" : "new"} />
      {Object.keys(errors).length > 0 && (
        <p role="alert" className="rounded-2xl bg-urgent/10 px-4 py-3 text-sm text-urgent">
          Please fix the {Object.keys(errors).length === 1 ? "field" : "fields"} marked below.
        </p>
      )}

      <Group title="Basics">
        <Field label="Id (in the page address)" error={errors.id} hint={v ? "Can't be changed after creation." : "e.g. chevening, daad-epos"}>
          <input name="id" defaultValue={v?.id} readOnly={!!v} className={cn(field, v && "bg-muted")} required />
        </Field>
        <Field label="Name" error={errors.name}>
          <input name="name" defaultValue={v?.name} className={field} required />
        </Field>
        <Field label="Provider" error={errors.provider}>
          <input name="provider" defaultValue={v?.provider} className={field} required />
        </Field>
        <Field label="Official link" error={errors.officialUrl} hint="Every date must come from this page.">
          <input name="officialUrl" type="url" defaultValue={v?.officialUrl} className={field} required />
        </Field>
        <Field label="Summary (one or two sentences)" error={errors.summary}>
          <textarea name="summary" defaultValue={v?.summary} rows={3} className={field} required />
        </Field>
      </Group>

      <Group title="Where and who">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Region" error={errors.region}>
            <select name="region" defaultValue={v?.region ?? ""} className={field} required>
              <option value="" disabled>
                Choose…
              </option>
              {REGIONS.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </Field>
          <Field label="Destination (as shown)" error={errors.destination}>
            <input name="destination" defaultValue={v?.destination} className={field} required />
          </Field>
        </div>
        <Checks
          legend="Countries (used by the matcher)"
          name="countries"
          error={errors.countries}
          options={[{ value: ANYWHERE, label: "Anywhere" }, ...TARGET_COUNTRIES.map((c) => ({ value: c, label: c }))]}
          checked={v?.countries ?? []}
        />
        <Checks legend="Levels" name="levels" error={errors.levels} options={LEVELS.map((l) => ({ value: l, label: l }))} checked={v?.levels ?? []} />
        <Checks
          legend="Fields of study (for the Field filter)"
          name="subjects"
          error={errors.subjects}
          options={[{ value: "any", label: "Any subject" }, ...SUBJECTS.map((s) => ({ value: s.value, label: s.label }))]}
          checked={v?.subjects ?? []}
        />
        <Field label="Fields (exact wording)" error={errors.fields}>
          <input name="fields" defaultValue={v?.fields} className={field} required />
        </Field>
        <label className="flex min-h-11 items-center gap-3 text-sm">
          <input type="checkbox" name="openToNigerians" defaultChecked={v?.openToNigerians ?? true} className="size-5 accent-[var(--primary)]" />
          Open to Nigerian applicants
        </label>
      </Group>

      <Group title="Deadline">
        <Field label="Type" error={errors.deadlineKind}>
          <select name="deadlineKind" defaultValue={v?.deadlineKind ?? "fixed"} className={field}>
            {DEADLINE_KINDS.map((k) => (
              <option key={k.value} value={k.value}>
                {k.label}
              </option>
            ))}
          </select>
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Deadline" error={errors.deadline}>
            <input name="deadline" type="date" defaultValue={v?.deadline ?? ""} className={field} />
          </Field>
          <Field label="Opens (only if in the future)" error={errors.opens}>
            <input name="opens" type="date" defaultValue={v?.opens ?? ""} className={field} />
          </Field>
        </div>
        <Field label="Deadline note" error={errors.deadlineNote} hint="Exactly what the official page says about timing.">
          <textarea name="deadlineNote" defaultValue={v?.deadlineNote} rows={2} className={field} required />
        </Field>
        <Field label="Next round (for closed ones)" error={errors.nextRound}>
          <input name="nextRound" defaultValue={v?.nextRound ?? ""} className={field} />
        </Field>
      </Group>

      <Group title="Details (one per line)">
        <Field label="Funding" error={errors.funding}>
          <select name="funding" defaultValue={v?.funding ?? "Full"} className={field}>
            {FUNDINGS.map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
        </Field>
        <Lines name="covers" label="What it covers" value={v?.covers} error={errors.covers} />
        <Lines name="eligibility" label="Who can apply" value={v?.eligibility} error={errors.eligibility} />
        <Lines name="howToApply" label="How to apply" value={v?.howToApply} error={errors.howToApply} />
        <Field
          label="Requirements (only if the official page lists them)"
          error={errors.requirements}
          hint='One document per line. Lines starting with "-" are its details from the official page (format, length, who signs, a different deadline). No details = a plain line.'
        >
          <textarea
            name="requirements"
            defaultValue={requirementsToText(v?.requirements, v?.requirementDetails)}
            rows={Math.max(4, (v?.requirements?.length ?? 0) * 2 + 1)}
            className={field}
            placeholder={"CV\n- Europass format\n- One PDF, 5 MB max\nTranscripts"}
          />
        </Field>
        <Field label="Requirements checked on the official page" error={errors.requirementsChecked}>
          <input
            name="requirementsChecked"
            type="date"
            defaultValue={v?.requirementsChecked ?? todayKey(new Date())}
            className={field}
          />
        </Field>
      </Group>

      <Group title="Matcher rules (advanced)">
        <p className="text-[13px] text-muted-foreground text-pretty">
          JSON. Every <code>source</code> and <code>checks</code> entry must be one of the &ldquo;Who can apply&rdquo; lines above, word for word.
          Leave empty if unsure.
        </p>
        <Field label="Rules" error={errors.rules}>
          <textarea
            name="rules"
            defaultValue={v?.rules && Object.keys(v.rules).length ? JSON.stringify(v.rules, null, 2) : ""}
            rows={6}
            className={cn(field, "font-mono text-[13px]")}
            spellCheck={false}
          />
        </Field>
      </Group>

      <Group title="Publishing">
        <Field label="Last checked against the official page" error={errors.lastChecked}>
          <div className="flex gap-2">
            <input name="lastChecked" type="date" value={lastChecked} onChange={(e) => setLastChecked(e.target.value)} className={field} required />
            <Button type="button" variant="outline" onClick={() => setLastChecked(todayKey(new Date()))}>
              Today
            </Button>
          </div>
        </Field>
        <label className="flex min-h-11 items-center gap-3 text-sm">
          <input type="checkbox" name="published" defaultChecked={v?.published ?? false} className="size-5 accent-[var(--primary)]" />
          Published (visible on the site)
        </label>
      </Group>

      <div className="sticky bottom-0 -mx-5 flex gap-3 bg-background/90 px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur sm:mx-0 sm:px-0">
        <Button type="submit" size="lg" disabled={saving}>
          {saving ? "Saving…" : "Save"}
        </Button>
        <Button asChild variant="ghost" size="lg">
          <Link href="/admin">Cancel</Link>
        </Button>
      </div>
    </form>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-4 rounded-3xl bg-card p-5 shadow-[0_0_0_1px_var(--border)] sm:p-6">
      <legend className="sr-only">{title}</legend>
      <h2 className="font-display text-lg font-medium">{title}</h2>
      {children}
    </fieldset>
  );
}

function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[13px] font-medium">{label}</span>
      {children}
      {hint && !error && <span className="text-[12px] text-muted-foreground">{hint}</span>}
      {error && <span className="text-[13px] text-urgent">{error}</span>}
    </label>
  );
}

function Lines({ name, label, value, error }: { name: string; label: string; value?: string[]; error?: string }) {
  return (
    <Field label={label} error={error}>
      <textarea name={name} defaultValue={(value ?? []).join("\n")} rows={Math.max(3, (value?.length ?? 0) + 1)} className={field} />
    </Field>
  );
}

function Checks({
  legend,
  name,
  options,
  checked,
  error,
}: {
  legend: string;
  name: string;
  options: { value: string; label: string }[];
  checked: string[];
  error?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[13px] font-medium">{legend}</span>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.value} className="relative">
            <input type="checkbox" name={name} value={o.value} defaultChecked={checked.includes(o.value)} className="peer sr-only" />
            <span className="flex h-10 cursor-pointer items-center rounded-full px-3.5 text-[13px] shadow-[0_0_0_1px_var(--input)] transition-colors duration-150 peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:ring-[3px] peer-focus-visible:ring-ring">
              {o.label}
            </span>
          </label>
        ))}
      </div>
      {error && <span className="text-[13px] text-urgent">{error}</span>}
    </div>
  );
}
