/**
 * Turns the admin form into a database row, or a list of problems.
 * Pure (no database), so tests/admin-form.test.ts can check it.
 *
 * The no-invention rule applies here too: every matcher rule must quote one
 * of the scholarship's own eligibility lines, word for word.
 */
import { ANYWHERE, TARGET_COUNTRIES } from "../../data/countries.ts";
import type { EligibilityRules } from "../../data/eligibility-rules.ts";
import type { DeadlineKind, Funding, Level, Region } from "../../data/scholarships.ts";
import { SUBJECTS } from "../../data/subjects.ts";
import type { NewScholarshipRow } from "../../db/schema.ts";

export const REGIONS: Region[] = ["UK", "Europe", "Africa", "Asia", "North America", "Oceania", "Multiple", "Nigeria"];
export const LEVELS: Level[] = ["Undergraduate", "Master's", "PhD"];
export const FUNDINGS: Funding[] = ["Full", "Partial"];
export const DEADLINE_KINDS: { value: DeadlineKind; label: string }[] = [
  { value: "fixed", label: "Fixed: one published closing date" },
  { value: "varies", label: "Varies: each course sets its own (give the earliest)" },
  { value: "expected", label: "Expected: next round not published yet (never shown as open)" },
  { value: "closed", label: "Closed: round over (say when it usually reopens)" },
];

/** What the form posts, read through these two functions (FormData in the app, a Map in tests). */
export interface FormReader {
  get(name: string): string | null;
  getAll(name: string): string[];
}

export type FormResult =
  | { ok: true; row: Omit<NewScholarshipRow, "createdAt" | "updatedAt"> }
  | { ok: false; errors: Record<string, string> };

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const lines = (v: string | null) =>
  (v ?? "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

export function parseScholarshipForm(f: FormReader): FormResult {
  const errors: Record<string, string> = {};
  const text = (name: string, label: string, required = true) => {
    const v = (f.get(name) ?? "").trim();
    if (required && !v) errors[name] = `${label} is required`;
    return v;
  };
  const date = (name: string, label: string, required = false) => {
    const v = (f.get(name) ?? "").trim();
    if (!v) {
      if (required) errors[name] = `${label} is required`;
      return null;
    }
    if (!ISO_DATE.test(v) || Number.isNaN(Date.parse(v))) errors[name] = `${label} must be a date`;
    return v;
  };

  const id = text("id", "Id");
  if (id && (!ID.test(id) || id.length > 64)) {
    errors.id = "Id: lowercase letters, numbers and single hyphens, up to 64 characters (it's in the page address)";
  }

  const region = f.get("region") as Region;
  if (!REGIONS.includes(region)) errors.region = "Choose a region";
  const levels = f.getAll("levels").filter((l): l is Level => LEVELS.includes(l as Level));
  if (levels.length === 0) errors.levels = "Tick at least one level";
  const funding = f.get("funding") as Funding;
  if (!FUNDINGS.includes(funding)) errors.funding = "Choose full or partial";
  const deadlineKind = f.get("deadlineKind") as DeadlineKind;
  if (!DEADLINE_KINDS.some((k) => k.value === deadlineKind)) errors.deadlineKind = "Choose a deadline type";

  const deadline = date("deadline", "Deadline", deadlineKind === "fixed");
  const opens = date("opens", "Opens");
  const lastChecked = date("lastChecked", "Last checked", true);
  const nextRound = text("nextRound", "Next round", false);
  if (deadlineKind === "closed" && !nextRound) {
    errors.nextRound = "Say when it usually reopens (or that it isn't confirmed)";
  }

  const officialUrl = text("officialUrl", "Official link");
  if (officialUrl && !/^https:\/\/[^\s]+$/.test(officialUrl)) errors.officialUrl = "Use the full https:// link";

  const eligibility = lines(f.get("eligibility"));
  if (eligibility.length === 0) errors.eligibility = "Add at least one eligibility line";
  const covers = lines(f.get("covers"));
  if (covers.length === 0) errors.covers = "Add at least one line";
  const howToApply = lines(f.get("howToApply"));
  if (howToApply.length === 0) errors.howToApply = "Add at least one step";

  const subjects = f.getAll("subjects").filter((s) => s === "any" || SUBJECTS.some((x) => x.value === s));
  if (subjects.length === 0) errors.subjects = "Tick 'Any subject' or at least one field";

  const countries = f
    .getAll("countries")
    .filter((c) => c === ANYWHERE || (TARGET_COUNTRIES as readonly string[]).includes(c));
  if (countries.length === 0) errors.countries = "Tick 'Anywhere' or at least one country (the matcher uses this)";

  const rules = parseRules(f.get("rules"), eligibility, errors);
  const req = parseRequirements(f.get("requirements"), errors);
  const requirementsChecked = date("requirementsChecked", "Requirements checked on", req.items.length > 0);

  const row = {
    id,
    name: text("name", "Name"),
    provider: text("provider", "Provider"),
    region,
    destination: text("destination", "Destination"),
    levels,
    funding,
    deadline,
    opens,
    deadlineKind,
    deadlineNote: text("deadlineNote", "Deadline note"),
    nextRound: nextRound || null,
    summary: text("summary", "Summary"),
    covers,
    eligibility,
    howToApply,
    requirements: req.items.length ? req.items : null,
    requirementDetails: req.details,
    requirementsChecked: req.items.length ? requirementsChecked : null,
    fields: text("fields", "Fields"),
    subjects: subjects.includes("any") ? ["any"] : subjects,
    openToNigerians: f.get("openToNigerians") === "on",
    rules,
    countries: countries.includes(ANYWHERE) ? [ANYWHERE] : countries,
    officialUrl,
    lastChecked: lastChecked ?? "",
    published: f.get("published") === "on",
  };
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, row };
}

/** Matcher rules as JSON. Every quoted line must be one of this scholarship's eligibility lines. */
export function parseRules(raw: string | null, eligibility: string[], errors: Record<string, string>): EligibilityRules {
  const v = (raw ?? "").trim();
  if (!v) return {};
  let rules: EligibilityRules;
  try {
    rules = JSON.parse(v);
  } catch {
    errors.rules = "Matcher rules must be valid JSON (or empty)";
    return {};
  }
  if (!rules || typeof rules !== "object" || Array.isArray(rules)) {
    errors.rules = "Matcher rules must be a JSON object";
    return {};
  }
  const quoted = [
    rules.nationality?.source,
    rules.workYears?.source,
    rules.degreeClass?.source,
    rules.noPriorMasters?.source,
    rules.womenOnly?.source,
    ...(Array.isArray(rules.checks) ? rules.checks : []),
  ].filter((q): q is string => typeof q === "string");
  const missing = quoted.filter((q) => !eligibility.includes(q));
  if (missing.length) {
    errors.rules = `These aren't eligibility lines of this scholarship, word for word: ${missing.map((m) => `"${m}"`).join(", ")}`;
  }
  return rules;
}

/**
 * Requirements, one per line. A line starting with "-" is a detail of the
 * requirement above it (format, length, who signs, a different deadline).
 */
export function parseRequirements(
  raw: string | null,
  errors: Record<string, string>,
): { items: string[]; details: string[][] } {
  const items: string[] = [];
  const details: string[][] = [];
  for (const line of lines(raw)) {
    if (line.startsWith("-")) {
      const d = line.replace(/^-+\s*/, "");
      if (!d) continue;
      if (items.length === 0) {
        errors.requirements = "A detail line (starting with -) needs a requirement above it";
        continue;
      }
      details[details.length - 1].push(d);
    } else {
      items.push(line);
      details.push([]);
    }
  }
  return { items, details };
}

/** The textarea text for existing requirements (the reverse of parseRequirements). */
export function requirementsToText(items: string[] | null | undefined, details: string[][] | null | undefined): string {
  return (items ?? []).flatMap((text, i) => [text, ...(details?.[i] ?? []).map((d) => `- ${d}`)]).join("\n");
}
