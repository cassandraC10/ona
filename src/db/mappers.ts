import { checkedOn, type Scholarship } from "../data/scholarships.ts";
import { SUBJECT_TAGS } from "../data/subjects.ts";
import type { NewScholarshipRow } from "./schema.ts";

/** Turn a TS seed entry into a database row. */
export function toRow(s: Scholarship): NewScholarshipRow {
  const tags = SUBJECT_TAGS[s.id];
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
    fields: s.fields,
    subjects: !tags || tags === "any" ? ["any"] : tags,
    openToNigerians: s.openToNigerians,
    officialUrl: s.officialUrl,
    lastChecked: checkedOn(s),
  };
}
