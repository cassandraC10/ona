/**
 * The rule-based matcher. Pure functions, no network: it runs in the browser
 * on the scholarships the page already has.
 *
 * It only rules a scholarship out for something our data states: its levels,
 * its field tags, its destination countries, `openToNigerians`, or a rule in
 * src/data/eligibility-rules.ts (each of which quotes an eligibility line).
 * Anything we can't test becomes a "Check" note, never a disqualifier.
 */
import { ANYWHERE } from "../data/countries.ts";
import type { MinDegreeClass } from "../data/eligibility-rules.ts";
import { DEFAULT_NATIONALITY, isAfrican } from "../data/nationalities.ts";
import type { Level, Scholarship } from "../data/scholarships.ts";
import { SUBJECTS, isAnyField, matchesSubject, tagsOf, type Subject } from "../data/subjects.ts";
import { deadlineLine, getStatus, urgency } from "./status.ts";

export type CurrentLevel = "secondary" | "undergraduate" | "bachelors" | "masters" | "phd";
export type DegreeClassAnswer = "first" | "second-upper" | "second-lower" | "third" | "studying";

export const CURRENT_LEVELS: { value: CurrentLevel; label: string }[] = [
  { value: "secondary", label: "Secondary school" },
  { value: "undergraduate", label: "Undergraduate (still studying)" },
  { value: "bachelors", label: "Bachelor's degree" },
  { value: "masters", label: "Master's degree" },
  { value: "phd", label: "PhD" },
];

/** Nigerian terms. A UK 2:1 is Second Class Upper. */
export const DEGREE_CLASSES: { value: DegreeClassAnswer; label: string }[] = [
  { value: "first", label: "First Class" },
  { value: "second-upper", label: "Second Class Upper" },
  { value: "second-lower", label: "Second Class Lower" },
  { value: "third", label: "Third Class / Pass" },
  { value: "studying", label: "Still studying" },
];

const CLASS_RANK: Record<Exclude<DegreeClassAnswer, "studying">, number> = {
  first: 4,
  "second-upper": 3,
  "second-lower": 2,
  third: 1,
};
const CLASS_LABEL: Record<MinDegreeClass, string> = {
  first: "First Class",
  "second-upper": "Second Class Upper (2:1)",
};

export interface MatchAnswers {
  /** A country from NATIONALITY_OPTIONS, or "Other" */
  nationality: string;
  currentLevel: CurrentLevel;
  /** Not asked (undefined) when the target level is Undergraduate */
  degreeClass?: DegreeClassAnswer;
  /** A field of study, or "any" for "not sure / any field" */
  field: Subject | "any";
  workYears: number;
  targetLevel: Level;
  /** Empty means "Anywhere" */
  targetCountries: string[];
}

export interface Match {
  s: Scholarship;
  /** One line, built only from the scholarship's own fields */
  reason: string;
  /** Things to confirm on the official page */
  checks: string[];
  score: number;
}

export interface RuledOut {
  s: Scholarship;
  /** Why, quoting our data */
  reasons: string[];
}

export interface MatchResult {
  /** Not closed, best first */
  open: Match[];
  /** Closed now, but a fit: "Plan ahead: opens next round" */
  planAhead: Match[];
  /** Would match, but only outside the chosen countries */
  outsideCountries: Match[];
  ruledOut: RuledOut[];
}

/** Check every rule for one scholarship. */
export function assess(
  s: Scholarship,
  a: MatchAnswers,
): { reasons: string[]; checks: string[]; countryMiss: boolean } {
  const reasons: string[] = [];
  const checks: string[] = [];
  const r = s.rules ?? {};

  // Level
  if (!s.levels.includes(a.targetLevel)) {
    reasons.push(`For ${s.levels.join(" and ")} study, not ${a.targetLevel}`);
  }

  // Field of study
  if (a.field !== "any" && !matchesSubject(tagsOf(s), a.field)) {
    reasons.push(`Fields: ${s.fields}`);
  }

  // Nationality
  const nigerian = a.nationality === DEFAULT_NATIONALITY;
  const african = isAfrican(a.nationality);
  const n = r.nationality;
  if (nigerian && !s.openToNigerians) {
    reasons.push("Not open to Nigerian applicants");
  } else if (!n) {
    if (!nigerian) {
      checks.push("Ọ̀nà has confirmed this one for Nigerians. Check the official page for your nationality.");
    }
  } else {
    switch (n.scope) {
      case "any":
        break;
      case "outside-europe":
        if (!african) checks.push(n.source);
        break;
      case "african":
        if (!african) reasons.push(n.source);
        break;
      case "african-listed":
        if (!african) reasons.push(n.source);
        else if (!nigerian) checks.push(n.source);
        break;
      case "nigerian":
        if (!nigerian) reasons.push(n.source);
        break;
      case "nigeria-route":
        if (!nigerian) {
          checks.push(
            `This listing is the Nigeria route. Your country may have its own round through the ${n.via ?? "embassy"}.`,
          );
        }
        break;
    }
  }

  // Work experience
  if (r.workYears && a.workYears < r.workYears.min) {
    (r.workYears.usually ? checks : reasons).push(r.workYears.source);
  }

  // Class of degree (not asked for undergraduate study)
  if (r.degreeClass && a.targetLevel !== "Undergraduate") {
    const need = r.degreeClass.min;
    if (!a.degreeClass || a.degreeClass === "studying") {
      checks.push(`Needs at least ${CLASS_LABEL[need]}: "${r.degreeClass.source}"`);
    } else if (CLASS_RANK[a.degreeClass] < CLASS_RANK[need]) {
      reasons.push(r.degreeClass.source);
    }
  }

  // Already holds a master's
  if (r.noPriorMasters && (a.currentLevel === "masters" || a.currentLevel === "phd")) {
    reasons.push(r.noPriorMasters.source);
  }

  if (r.womenOnly) checks.push(r.womenOnly.source);
  checks.push(...(r.checks ?? []));

  // Destination
  const countries = s.countries ?? [];
  const countryMiss =
    a.targetCountries.length > 0 &&
    !countries.includes(ANYWHERE) &&
    !countries.some((c) => a.targetCountries.includes(c));

  return { reasons, checks, countryMiss };
}

/** The one-line reason, built only from the scholarship's own fields. */
export function reasonLine(s: Scholarship, a: MatchAnswers, now: Date): string {
  const funding = s.funding === "Full" ? "Fully funded" : "Partly funded";
  const parts = [`${funding} ${a.targetLevel} in ${s.destination}`];
  const tags = tagsOf(s);
  if (a.field !== "any" && !isAnyField(tags)) {
    const label = SUBJECTS.find((f) => f.value === a.field)?.label;
    if (label) parts.push(label);
  } else if (isAnyField(tags)) {
    parts.push("any subject");
  }
  parts.push(getStatus(s, now) === "closed" ? (s.nextRound ?? s.deadlineNote) : deadlineLine(s, now));
  return parts.join(" · ");
}

function score(s: Scholarship, a: MatchAnswers): number {
  let n = 0;
  if (a.field !== "any" && !isAnyField(tagsOf(s))) n += 2; // made for your field
  if (s.funding === "Full") n += 1;
  if (a.targetCountries.length > 0 && !(s.countries ?? []).includes(ANYWHERE)) n += 1; // a country you named
  return n;
}

export function matchScholarships(all: Scholarship[], a: MatchAnswers, now: Date): MatchResult {
  const result: MatchResult = { open: [], planAhead: [], outsideCountries: [], ruledOut: [] };
  for (const s of all) {
    const { reasons, checks, countryMiss } = assess(s, a);
    if (reasons.length) {
      result.ruledOut.push({ s, reasons });
      continue;
    }
    const closed = getStatus(s, now) === "closed";
    // "Plan ahead" promises a next round, so only closed ones that have one go there.
    if (closed && !s.nextRound) {
      result.ruledOut.push({ s, reasons: ["Closed, and no next round has been announced"] });
      continue;
    }
    const m: Match = { s, reason: reasonLine(s, a, now), checks, score: score(s, a) };
    if (countryMiss) result.outsideCountries.push(m);
    else if (closed) result.planAhead.push(m);
    else result.open.push(m);
  }
  const best = (x: Match, y: Match) => y.score - x.score || urgency(x.s, now) - urgency(y.s, now);
  result.open.sort(best);
  result.outsideCountries.sort(best);
  result.planAhead.sort((x, y) => y.score - x.score || x.s.name.localeCompare(y.s.name));
  return result;
}
