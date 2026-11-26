/**
 * Eligibility rules the matcher can check, per scholarship.
 *
 * THE RULE: every rule quotes, word for word, the eligibility line it comes
 * from (`source`), and tests/eligibility.test.ts fails if that line isn't in
 * the scholarship's `eligibility` list. Never add a rule the data doesn't state.
 *
 * - Hard rules (nationality, workYears, degreeClass, noPriorMasters) can rule
 *   a scholarship out. Wording like "usually" makes a rule soft: it becomes a
 *   "Check" note instead.
 * - `checks` are eligibility lines we can't test from the matcher's answers
 *   (grades, age, "top 10%"). They are shown as "Check" notes, never used to
 *   rule anything out.
 * - "nigeria-route" is not an eligibility rule: it marks a global programme
 *   whose listing only covers Nigeria, so non-Nigerians are never ruled out.
 * - No entry here means: Nigerians qualify (every entry is checked for
 *   Nigerians), other nationalities get "Check".
 */

export type NationalityScope =
  /** Open to every nationality */
  | "any"
  /** Non-EU/EEA, non-French or non-UK: every African nationality qualifies */
  | "outside-europe"
  /** Citizens of any African country */
  | "african"
  /** Only some African countries (Nigeria included): other Africans should check */
  | "african-listed"
  /** Nigerian citizens only (Nigerian programmes such as PTDF, NNPC/SNEPCo, NLNG) */
  | "nigerian"
  /**
   * A global programme; our listing describes only the Nigeria route. Nigerians
   * qualify; anyone else gets a "Check" note pointing to their own country's round.
   */
  | "nigeria-route";

/** Minimum class of degree, in Nigerian terms (a UK 2:1 is Second Class Upper). */
export type MinDegreeClass = "first" | "second-upper";

type Quoted = { source: string };

export interface EligibilityRules {
  nationality?: {
    scope: NationalityScope;
    /** For "nigeria-route": whose embassy runs other countries' rounds */
    via?: string;
  } & Quoted;
  workYears?: { min: number; usually?: boolean } & Quoted;
  degreeClass?: { min: MinDegreeClass } & Quoted;
  /** Not for people who already hold a master's (or other postgraduate) degree */
  noPriorMasters?: Quoted;
  womenOnly?: Quoted;
  checks?: string[];
}

export const ELIGIBILITY_RULES: Record<string, EligibilityRules> = {
  // ───────── Work experience ─────────
  chevening: {
    workYears: { min: 2, source: "At least two years' (2,800 hours) work experience" },
  },
  "daad-epos": {
    workYears: { min: 2, usually: true, source: "Usually at least two years' professional experience" },
  },
  "rotary-peace": {
    workYears: { min: 3, source: "At least 3 years' relevant experience (master's track)" },
  },
  "humphrey-fellowship": {
    nationality: {
      scope: "nigeria-route",
      via: "US embassy",
      source: "Nigerian mid-career professional (usually 5+ years' experience)",
    },
    workYears: { min: 5, usually: true, source: "Nigerian mid-career professional (usually 5+ years' experience)" },
  },
  "si-global-professionals": { checks: ["Proven work and leadership experience"] },
  "jj-wbgsp": { checks: ["Paid, full-time development work now"] },

  // ───────── Class of degree ─────────
  "commonwealth-masters": {
    degreeClass: { min: "second-upper", source: "At least an upper second-class (2:1) first degree" },
  },
  "commonwealth-phd": {
    degreeClass: { min: "second-upper", source: "First degree at upper second class, plus a relevant master's" },
  },
  "mandela-rhodes": {
    nationality: { scope: "african", source: "Citizen of an African country" },
    degreeClass: { min: "second-upper", source: "70% average or upper second class" },
  },
  "edinburgh-mastercard": {
    nationality: { scope: "african", source: "Citizen of an African country" },
    degreeClass: { min: "second-upper", source: "UK 2:1 equivalent or higher" },
    noPriorMasters: { source: "No previous postgraduate degree" },
  },
  "wur-africa-scholarship": {
    nationality: { scope: "african", source: "Citizen of an African country" },
    degreeClass: { min: "first", source: "First Class Honours or 80%+ GPA in your bachelor's" },
    checks: ["Unconditionally admitted to a WUR MSc (no master's degree yet preferred)"],
  },

  // ───────── Nigerian programmes, and the Nigeria route of global ones ─────────
  mext: {
    nationality: {
      scope: "nigeria-route",
      via: "Japanese embassy",
      source: "Nigerian citizen applying through the Embassy in Abuja",
    },
    checks: ["Age and academic limits by category"],
  },
  "fulbright-ffsp-nigeria": {
    nationality: { scope: "nigeria-route", via: "US embassy", source: "Nigerian citizen" },
    checks: ["At least two years into a PhD at a Nigerian university or research institute"],
  },
  "taiwan-moe-scholarship": {
    nationality: {
      scope: "nigeria-route",
      via: "Taiwanese embassy or representative office",
      source: "Nigerian citizen",
    },
  },
  "ptdf-overseas": { nationality: { scope: "nigerian", source: "Nigerian citizen" } },
  "nnpc-snepco-university": { nationality: { scope: "nigerian", source: "Nigerian citizen with a NIN" } },
  "nlng-ugss": {
    nationality: { scope: "nigerian", source: "Nigerian first-year undergraduate at a public university" },
  },

  // ───────── African citizens ─────────
  "mastercard-foundation": {
    nationality: { scope: "african", source: "Citizen of an African country" },
    checks: ["Age limits vary by partner"],
  },
  "afox-mastercard-oxford": {
    nationality: { scope: "african", source: "African national, ordinarily resident in Africa" },
  },
  "afox-oxford-mba": { nationality: { scope: "african", source: "African national, ordinarily resident in Africa" } },
  "pan-african-university": {
    nationality: { scope: "african", source: "Citizen of an African Union member state" },
    checks: ["Age limits: master's 35 (men) or 40 (women)"],
  },
  "mastercard-uct": { nationality: { scope: "african", source: "Citizen of an African country" } },
  "ubc-mastercard": {
    nationality: { scope: "african", source: "African citizen (or refugee in Africa)" },
    noPriorMasters: { source: "Completed a bachelor's, no master's yet" },
  },
  "australia-awards-africa": {
    nationality: {
      scope: "african-listed",
      source: "Citizen of an eligible African country (including Nigeria), living and working in Africa",
    },
    noPriorMasters: { source: "Bachelor's degree, no master's yet" },
  },

  // ───────── Open to all / outside Europe ─────────
  clarendon: { nationality: { scope: "any", source: "Open to all nationalities" } },
  "yenching-academy": { nationality: { scope: "any", source: "Open to all nationalities" } },
  "knight-hennessy": {
    nationality: { scope: "any", source: "All nationalities" },
    checks: ["Bachelor's earned in 2020 or later (for the 2027 cohort)"],
  },
  "oxford-said-future-leaders": { nationality: { scope: "any", source: "Any nationality" } },
  "eth-esop": {
    nationality: { scope: "any", source: "Open to all nationalities" },
    checks: ["Top 10% of your bachelor's programme"],
  },
  "gates-cambridge": { nationality: { scope: "outside-europe", source: "Citizen of any country outside the UK" } },
  eiffel: {
    nationality: { scope: "outside-europe", source: "Non-French nationals, applying for the first time" },
    checks: ["Master's: usually 29 or under. PhD: usually 35 or under"],
  },
  "leiden-lexs": {
    nationality: { scope: "outside-europe", source: "Non-EEA nationality" },
    checks: ["Roughly top 10% academically"],
  },
  "nl-scholarship": { nationality: { scope: "outside-europe", source: "Non-EEA nationality" } },
  "twente-uts": {
    nationality: { scope: "outside-europe", source: "Non-EU/EEA nationality" },
    checks: ["Top 10% of your class"],
  },
  "radboud-scholarship": {
    nationality: { scope: "outside-europe", source: "Non-EU/EEA nationality" },
    checks: ["Excellent grades and motivation"],
  },
  "maastricht-nl-high-potential": {
    nationality: { scope: "outside-europe", source: "Non-EU/EEA nationality (no EU dual nationality)" },
    checks: ["Excellent academic record. Only about 2% of applicants win"],
  },
  "tu-delft-van-effen": {
    nationality: { scope: "outside-europe", source: "Excellent international (non-EU) applicant" },
    checks: ["Strong academic record, typically top of class"],
  },

  // ───────── Women only ─────────
  "aauw-international": {
    womenOnly: { source: "Woman, not a US citizen or permanent resident" },
    checks: ["Minimum 3.5/4.0 GPA (or equivalent)"],
  },
  "schlumberger-fftf": {
    womenOnly: { source: "Woman from an eligible developing country (no dual citizenship with a developed country)" },
  },

  // ───────── Grades and age we can't test ─────────
  "mtn-foundation": { checks: ["300-level STEM student (CGPA 3.5+) or 400-level medical student"] },
  "turkiye-burslari": { checks: ["Age and grade limits by level (see the official call)"] },
  "gks-graduate": { checks: ["Grade and age limits apply (see the official guidelines)"] },
  "gks-undergraduate": {
    checks: ["High-school graduate (born after 1 March 2002 for the 2027 round)", "Minimum grade requirements"],
  },
  "sussex-chancellors": { checks: ["Excellent grades (the page lists Nigerian benchmarks)"] },
};
