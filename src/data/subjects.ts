/**
 * Field-of-study tags for the "Field" filter on the board.
 *
 * "any" means the scholarship is open to (almost) any subject. It shows up
 * under every field, because that's what a student filtering by field wants
 * to see. Everything else is tagged with the broad areas its eligible
 * courses fall into. The free-text `fields` line on each entry stays the
 * precise wording.
 *
 * Every scholarship must have an entry here (tests/subjects.test.ts checks).
 */

export const SUBJECTS = [
  { value: "sci", label: "Science & Maths" },
  { value: "eng", label: "Engineering & Tech" },
  { value: "health", label: "Health & Medicine" },
  { value: "biz", label: "Business & Economics" },
  { value: "env", label: "Agriculture & Environment" },
  { value: "policy", label: "Policy, Law & Development" },
  { value: "arts", label: "Arts, Design & Media" },
  { value: "hum", label: "Humanities & Social Sciences" },
] as const;

export type Subject = (typeof SUBJECTS)[number]["value"];
type Tags = Subject[] | "any";

const devThemes: Subject[] = ["sci", "eng", "health", "biz", "env", "policy"];

export const SUBJECT_TAGS: Record<string, Tags> = {
  // Batch 1
  chevening: "any",
  "commonwealth-masters": devThemes,
  "commonwealth-shared": devThemes,
  "gates-cambridge": "any",
  clarendon: "any",
  "daad-epos": ["biz", "eng", "env", "health", "policy"],
  "erasmus-mundus": "any",
  "stipendium-hungaricum": "any",
  eiffel: ["policy", "biz", "eng", "sci"],
  "si-global-professionals": ["policy", "health", "biz", "sci", "eng"],
  "mastercard-foundation": "any",
  "turkiye-burslari": "any",
  "gks-graduate": "any",
  mext: "any",
  "fulbright-ffsp-nigeria": "any",

  // Batch 2
  "weidenfeld-hoffmann": ["policy", "biz", "hum", "sci", "health", "env"],
  "afox-mastercard-oxford": "any",
  "afox-oxford-mba": ["biz"],
  "eni-oxford-african": ["hum", "biz", "policy"],
  "reach-oxford": ["sci", "eng", "biz", "policy", "hum", "arts", "env"],
  "rhodes-west-africa": "any",
  "commonwealth-phd": devThemes,
  "eth-esop": ["sci", "eng", "env"],
  "epfl-excellence": ["sci", "eng"],
  "swiss-government-excellence": "any",
  "uva-amsterdam-merit": "any",
  "leiden-lexs": "any",
  "nl-scholarship": "any",
  "heinrich-boll": "any",
  "daad-helmut-schmidt": ["policy"],
  "goi-ies-ireland": "any",
  "mandela-rhodes": "any",
  "pan-african-university": ["sci", "eng", "env", "policy"],
  "mastercard-uct": "any",
  "yenching-academy": ["hum", "policy"],
  "chinese-government-scholarship": "any",
  "gks-undergraduate": "any",
  "taiwan-moe-scholarship": "any",
  "knight-hennessy": "any",
  "lester-pearson": "any",
  "jj-wbgsp": ["policy", "biz", "health", "env"],
  "rotary-peace": ["policy"],
  "schwarzman-scholars": ["policy", "biz"],
  "ptdf-overseas": ["eng", "sci"],
  "nnpc-snepco-university": "any",
  "nlng-ugss": "any",
  "mtn-foundation": ["sci", "eng", "health"],

  // Batch 3
  "tu-delft-van-effen": ["eng", "sci", "arts"],
  "wur-africa-scholarship": ["env", "sci", "hum"],
  "maastricht-nl-high-potential": ["biz", "health", "hum", "policy", "sci", "arts"],
  "radboud-scholarship": ["sci", "hum", "policy", "biz"],
  "twente-uts": ["eng", "sci", "hum", "biz"],
  "science-leuven": ["sci"],
  "oxford-said-future-leaders": ["biz"],
  "sussex-chancellors": "any",
  "edinburgh-mastercard": ["policy", "env", "biz", "health", "hum"],
  "ubc-mastercard": ["env", "sci", "eng"],
  "aauw-international": ["sci", "eng", "health"],
  "humphrey-fellowship": ["policy", "health", "arts", "eng"],
  "schlumberger-fftf": ["sci", "eng"],
  "australia-awards-africa": ["env", "health", "policy"],
  "erasmus-mundus-digicrea": ["arts", "eng"],
};

/** Tags as stored in the database: a list of subject values, or ["any"]. */
export function subjectTagsFor(id: string): string[] {
  const tags = SUBJECT_TAGS[id];
  return !tags || tags === "any" ? ["any"] : tags;
}

/** A scholarship's tags: from the database when present, else from SUBJECT_TAGS. */
export function tagsOf(s: { id: string; subjects?: string[] }): string[] {
  return s.subjects?.length ? s.subjects : subjectTagsFor(s.id);
}

/** True when a scholarship with these tags should appear under the chosen field. */
export function matchesSubject(tags: string[], subject: Subject): boolean {
  return tags.includes("any") || tags.includes(subject);
}

export function isAnyField(tags: string[]): boolean {
  return tags.includes("any");
}

/**
 * Field-of-study labels to include in search, so "arts" finds Arts, Design &
 * Media scholarships. "Any subject" entries get none, or every field search
 * would match them all.
 */
export function subjectSearchText(tags: string[]): string {
  if (isAnyField(tags)) return "";
  return SUBJECTS.filter((f) => tags.includes(f.value))
    .map((f) => f.label)
    .join(" ");
}
