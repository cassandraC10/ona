/**
 * The matcher's question options, defaults, and the one function that turns
 * untrusted input (browser storage, or a request body on the server) into
 * valid answers. Anything not in the option lists falls back to the default.
 */
import { TARGET_COUNTRIES } from "../data/countries.ts";
import { DEFAULT_NATIONALITY, NATIONALITY_OPTIONS } from "../data/nationalities.ts";
import type { Level } from "../data/scholarships.ts";
import { SUBJECTS } from "../data/subjects.ts";
import { CURRENT_LEVELS, DEGREE_CLASSES, type MatchAnswers } from "./match.ts";

export const TARGET_LEVELS: Level[] = ["Undergraduate", "Master's", "PhD"];

export const WORK_YEARS = [
  { value: 0, label: "None" },
  { value: 1, label: "1 year" },
  { value: 2, label: "2 years" },
  { value: 3, label: "3 years" },
  { value: 4, label: "4 years" },
  { value: 5, label: "5+ years" },
];

export const DEFAULT_ANSWERS: MatchAnswers = {
  nationality: DEFAULT_NATIONALITY,
  currentLevel: "bachelors",
  degreeClass: "second-upper",
  field: "any",
  workYears: 0,
  targetLevel: "Master's",
  targetCountries: [],
};

export function answersFrom(raw: unknown): MatchAnswers {
  if (!raw || typeof raw !== "object") return DEFAULT_ANSWERS;
  const r = raw as Record<string, unknown>;
  const pick = <T>(value: unknown, allowed: readonly T[], fallback: T): T =>
    allowed.includes(value as T) ? (value as T) : fallback;
  const d = DEFAULT_ANSWERS;
  return {
    nationality: pick(r.nationality, NATIONALITY_OPTIONS, d.nationality),
    currentLevel: pick(r.currentLevel, CURRENT_LEVELS.map((c) => c.value), d.currentLevel),
    degreeClass: pick(r.degreeClass, DEGREE_CLASSES.map((c) => c.value), d.degreeClass),
    field: pick(r.field, ["any", ...SUBJECTS.map((s) => s.value)] as const, d.field),
    workYears: pick(r.workYears, WORK_YEARS.map((w) => w.value), d.workYears),
    targetLevel: pick(r.targetLevel, TARGET_LEVELS, d.targetLevel),
    targetCountries: Array.isArray(r.targetCountries)
      ? [...new Set(r.targetCountries.filter((c): c is string => (TARGET_COUNTRIES as readonly string[]).includes(c)))]
      : [],
  };
}

/** Class of degree isn't asked for undergraduate study, so it never counts there. */
export function effectiveAnswers(a: MatchAnswers): MatchAnswers {
  return { ...a, degreeClass: a.targetLevel === "Undergraduate" ? undefined : a.degreeClass };
}
