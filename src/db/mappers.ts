import { checkedOn, type Scholarship } from "../data/scholarships.ts";
import { countriesFor } from "../data/countries.ts";
import { subjectTagsFor } from "../data/subjects.ts";
import type { NewScholarshipRow, ScholarshipRow } from "./schema.ts";

/** Turn a TS seed entry into a database row. */
export function toRow(s: Scholarship): NewScholarshipRow {
  return {
    id: s.id,
    name: s.name,
    provider: s.provider,
    region: s.region,
    destination: s.destination,
    levels: s.levels,
    funding: s.funding,
    deadline: s.deadline,
    opens: s.opens ?? null,
    deadlineKind: s.deadlineKind,
    deadlineNote: s.deadlineNote,
    nextRound: s.nextRound ?? null,
    summary: s.summary,
    covers: s.covers,
    eligibility: s.eligibility,
    howToApply: s.howToApply,
    requirements: s.requirements ?? null,
    // [] (not null) when there are none, so the seed knows this column has been filled.
    requirementDetails: s.requirementDetails ?? [],
    requirementsChecked: s.requirementsChecked ?? null,
    fields: s.fields,
    subjects: subjectTagsFor(s.id),
    openToNigerians: s.openToNigerians,
    rules: s.rules ?? {},
    countries: s.countries ?? countriesFor(s.destination),
    officialUrl: s.officialUrl,
    lastChecked: checkedOn(s),
  };
}

/**
 * Turn a database row back into the Scholarship shape the UI already uses.
 * Empty optional columns become missing fields, as in the TS files.
 */
export function fromRow(r: ScholarshipRow): Scholarship {
  return {
    id: r.id,
    name: r.name,
    provider: r.provider,
    region: r.region,
    destination: r.destination,
    levels: r.levels,
    funding: r.funding,
    deadline: r.deadline,
    ...(r.opens ? { opens: r.opens } : {}),
    deadlineKind: r.deadlineKind,
    deadlineNote: r.deadlineNote,
    ...(r.nextRound ? { nextRound: r.nextRound } : {}),
    summary: r.summary,
    covers: r.covers,
    eligibility: r.eligibility,
    howToApply: r.howToApply,
    ...(r.requirements?.length
      ? {
          requirements: r.requirements,
          requirementDetails: r.requirements.map((_, i) => r.requirementDetails?.[i] ?? []),
          ...(r.requirementsChecked ? { requirementsChecked: r.requirementsChecked } : {}),
        }
      : {}),
    fields: r.fields,
    subjects: r.subjects,
    openToNigerians: r.openToNigerians,
    rules: r.rules ?? {},
    countries: r.countries ?? countriesFor(r.destination),
    officialUrl: r.officialUrl,
    checked: r.lastChecked,
  };
}

/** A seed entry as the database version should look (for tests and db:check). */
export function expectedFromSeed(s: Scholarship): Scholarship {
  return { ...s, checked: checkedOn(s), subjects: subjectTagsFor(s.id) };
}
