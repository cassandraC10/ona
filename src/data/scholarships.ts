import { batch2 } from "./batch-2.ts";
import { batch3 } from "./batch-3.ts";
import { countriesFor } from "./countries.ts";
import { ELIGIBILITY_RULES, type EligibilityRules } from "./eligibility-rules.ts";
import { REQUIREMENTS } from "./requirements.ts";

/**
 * Ọ̀nà — curated scholarship data (public beta: stored locally, batches 1–3).
 *
 * Every deadline was checked against the provider's official page (or an
 * official university page that mirrors it) on VERIFIED_AT. When a provider
 * has not yet published a new round, the entry is marked "expected" and the
 * date is the usual window, clearly labelled as an estimate in the UI.
 */

export const VERIFIED_AT = "2026-11-26";

export type Region = "UK" | "Europe" | "Africa" | "Asia" | "North America" | "Oceania" | "Multiple" | "Nigeria";
export type Level = "Undergraduate" | "Master's" | "PhD";
export type Funding = "Full" | "Partial";

/**
 * fixed    – one published closing date for everyone
 * varies   – each course / partner sets its own date (we show the nearest known one)
 * expected – next round not yet published; date is the usual window
 * closed   – this round has closed; nextRound describes when it usually reopens
 */
export type DeadlineKind = "fixed" | "varies" | "expected" | "closed";

export interface Scholarship {
  id: string;
  name: string;
  provider: string;
  region: Region;
  destination: string;
  levels: Level[];
  funding: Funding;
  /** ISO date of the next relevant closing date, if known */
  deadline: string | null;
  /** ISO date the application window opens, if it is in the future */
  opens?: string;
  deadlineKind: DeadlineKind;
  deadlineNote: string;
  nextRound?: string;
  summary: string;
  covers: string[];
  eligibility: string[];
  howToApply: string[];
  /** Documents to submit, only where the official page lists them (see requirements.ts) */
  requirements?: string[];
  /** Specifics for each requirement, same order; [] where the page gives none */
  requirementDetails?: string[][];
  /** Date the official page was read for the requirements */
  requirementsChecked?: string;
  fields: string;
  /** Field-of-study tags (or ["any"]); set when read from the database. TS files use subjects.ts. */
  subjects?: string[];
  openToNigerians: boolean;
  /** Matcher rules, each quoting its eligibility line (see eligibility-rules.ts) */
  rules?: EligibilityRules;
  /** Destination countries for the matcher, or ["anywhere"] (see countries.ts) */
  countries?: string[];
  officialUrl: string;
  /** Date this entry was last checked against the official page (defaults to VERIFIED_AT) */
  checked?: string;
}

export const checkedOn = (s: Scholarship) => s.checked ?? VERIFIED_AT;

const batch1: Scholarship[] = [
  // ───────────────────────────── UK ─────────────────────────────
  {
    id: "chevening",
    name: "Chevening Scholarships",
    provider: "UK Government (FCDO)",
    region: "UK",
    destination: "United Kingdom",
    levels: ["Master's"],
    funding: "Full",
    deadline: "2026-10-06",
    deadlineKind: "closed",
    deadlineNote: "2027/28 round closed 6 Oct 2026, 11:00 UTC.",
    nextRound: "Next round usually opens in early August and closes in early October.",
    summary:
      "The UK Government's flagship award for future leaders: a fully funded one-year master's at any eligible UK university.",
    covers: [
      "Full tuition fees",
      "Monthly living stipend",
      "Return economy flight to the UK",
      "Visa application cost",
    ],
    eligibility: [
      "Citizen of a Chevening-eligible country (Nigeria is eligible)",
      "Undergraduate degree completed",
      "At least two years' (2,800 hours) work experience",
      "Return to your home country for at least two years afterwards",
      "Apply to three eligible UK courses and hold an unconditional offer by the July offer deadline",
    ],
    howToApply: [
      "Pick three eligible one-year UK master's courses",
      "Apply on chevening.org via the Nigeria country page",
      "Apply to the universities separately",
      "Shortlisted candidates are interviewed early in the following year",
    ],
    fields: "Any subject",
    openToNigerians: true,
    officialUrl: "https://www.chevening.org/scholarships/application-timeline/",
  },
  {
    id: "commonwealth-masters",
    name: "Commonwealth Master's Scholarships",
    provider: "Commonwealth Scholarship Commission (CSC)",
    region: "UK",
    destination: "United Kingdom",
    levels: ["Master's"],
    funding: "Full",
    deadline: "2026-10-20",
    deadlineKind: "closed",
    deadlineNote: "2027/28 round closed 20 Oct 2026, 16:00 BST. Nominating agencies set earlier dates.",
    nextRound: "Usually opens in early September and closes in mid-October.",
    summary:
      "Fully funded taught master's in the UK for talented people from low- and middle-income Commonwealth countries, built around six development themes.",
    covers: [
      "Tuition fees",
      "Approved return airfare",
      "Monthly stipend and allowances",
    ],
    eligibility: [
      "Citizen of an eligible Commonwealth country (Nigeria is eligible)",
      "At least an upper second-class (2:1) first degree",
      "Unable to afford UK study without the scholarship",
      "Must be nominated by your national nominating agency",
    ],
    howToApply: [
      "Check your national nominating agency's own deadline (it is earlier)",
      "Apply on CSC Central and through the nominating agency",
      "List up to three UK courses in order of preference",
    ],
    fields: "Courses linked to the CSC's six development themes",
    openToNigerians: true,
    officialUrl: "https://cscuk.fcdo.gov.uk/scholarships/commonwealth-masters-scholarship/",
  },
  {
    id: "commonwealth-shared",
    name: "Commonwealth Shared Scholarships",
    provider: "CSC + participating UK universities",
    region: "UK",
    destination: "United Kingdom",
    levels: ["Master's"],
    funding: "Full",
    deadline: "2026-12-08",
    deadlineKind: "fixed",
    deadlineNote: "Closes 8 Dec 2026, 16:00 GMT. Opened 10 Nov 2026.",
    summary:
      "A fully funded one-year master's on a selected list of UK courses, co-funded by the CSC and the host university.",
    covers: [
      "Tuition fees",
      "Monthly maintenance stipend",
      "Return flights",
    ],
    eligibility: [
      "Citizen of a country on the CSC Shared eligible list. Check the list on the official page for the 2027 cycle",
      "Apply to an approved course at a participating UK university",
      "Unable to afford UK study without the scholarship",
    ],
    howToApply: [
      "Choose a course from the 2027/28 approved course list",
      "Complete the Shared Scholarships eligibility checklist",
      "Apply on CSC Central before the deadline",
    ],
    fields: "Only selected one-year master's courses",
    openToNigerians: true,
    officialUrl: "https://cscuk.fcdo.gov.uk/shared",
  },
  {
    id: "gates-cambridge",
    name: "Gates Cambridge Scholarship",
    provider: "Gates Cambridge Trust",
    region: "UK",
    destination: "United Kingdom",
    levels: ["Master's", "PhD"],
    funding: "Full",
    deadline: "2026-12-08",
    deadlineKind: "varies",
    deadlineNote:
      "Depends on your Cambridge course: most use 8 Dec 2026 or 6 Jan 2027 as the funding deadline.",
    summary:
      "One of the world's most competitive awards: full-cost postgraduate study at the University of Cambridge for future leaders.",
    covers: [
      "University composition fee",
      "Maintenance allowance",
      "One economy airfare at start and end",
      "Visa costs",
    ],
    eligibility: [
      "Citizen of any country outside the UK",
      "Applying for a full-time postgraduate degree at Cambridge",
      "Strong academic record, leadership potential and commitment to improving others' lives",
    ],
    howToApply: [
      "Apply to your Cambridge course through the university portal",
      "Tick the Gates Cambridge box in the funding section",
      "Submit the Gates statement and reference by your course's funding deadline",
    ],
    fields: "Any subject offered at Cambridge",
    openToNigerians: true,
    officialUrl: "https://www.gatescambridge.org/apply/timeline/",
  },
  {
    id: "clarendon",
    name: "Clarendon Scholarships",
    provider: "University of Oxford",
    region: "UK",
    destination: "United Kingdom",
    levels: ["Master's", "PhD"],
    funding: "Full",
    deadline: "2026-12-02",
    deadlineKind: "varies",
    deadlineNote:
      "No separate form. Apply to your Oxford course by its Dec 2026 or Jan 2027 deadline (e.g. 2 Dec, 6 Jan, 27 Jan) at 12:00 UK time.",
    summary:
      "Oxford's largest graduate scholarship scheme. Every eligible applicant who applies by the course deadline is considered automatically.",
    covers: [
      "Full course fees",
      "Grant for living costs",
    ],
    eligibility: [
      "Open to all nationalities",
      "Applying for an eligible full-time or part-time Oxford graduate course",
      "Selected on academic excellence and potential",
    ],
    howToApply: [
      "Find your course in Oxford's A–Z of graduate courses",
      "Apply by the deadline labelled for scholarship consideration",
      "Make sure references arrive by the same deadline",
    ],
    fields: "Almost all Oxford graduate courses",
    openToNigerians: true,
    officialUrl: "https://www.ox.ac.uk/clarendon",
  },

  // ─────────────────────────── EUROPE ───────────────────────────
  {
    id: "daad-epos",
    name: "DAAD EPOS Development-Related Courses",
    provider: "DAAD (German Academic Exchange Service)",
    region: "Europe",
    destination: "Germany",
    levels: ["Master's"],
    funding: "Full",
    deadline: null,
    deadlineKind: "varies",
    deadlineNote:
      "Each course sets its own date. Most 2027/28 windows ran Aug–Oct 2026, so check the DAAD course list for any still open.",
    summary:
      "Scholarships for professionals from developing countries to take development-focused master's courses at German universities.",
    covers: [
      "Monthly stipend",
      "Travel allowance",
      "Health insurance",
      "Tuition where applicable",
    ],
    eligibility: [
      "Citizen of a developing or newly industrialised country (Nigeria qualifies)",
      "Usually at least two years' professional experience",
      "Bachelor's degree, usually completed within the last six years",
    ],
    howToApply: [
      "Pick a course from the official EPOS list",
      "Apply directly to that course using its own procedure",
      "Watch the course's own deadline",
    ],
    fields: "Development fields: economics, engineering, environment, public health, planning and more",
    openToNigerians: true,
    officialUrl: "https://www.daad.de/epos",
  },
  {
    id: "erasmus-mundus",
    name: "Erasmus Mundus Joint Masters",
    provider: "European Union",
    region: "Europe",
    destination: "Multiple EU countries",
    levels: ["Master's"],
    funding: "Full",
    deadline: null,
    deadlineKind: "varies",
    deadlineNote:
      "Each programme has its own deadline. Most 2027 intakes close between Oct 2026 and Jan 2027, with a few in Feb–Mar.",
    summary:
      "Study one master's across two or more European countries, with EU scholarships for the top-ranked applicants.",
    covers: [
      "Participation (tuition) costs",
      "Monthly living allowance",
      "Contribution to travel and visa costs",
    ],
    eligibility: [
      "Open to students worldwide",
      "Bachelor's degree or equivalent",
      "Programme-specific requirements, often English proficiency",
    ],
    howToApply: [
      "Browse the Erasmus Mundus catalogue",
      "Apply on each programme's own website (you can apply to several)",
      "Track each programme's deadline separately",
    ],
    fields: "150+ programmes from AI to public health",
    openToNigerians: true,
    officialUrl: "https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus-catalogue_en",
  },
  {
    id: "stipendium-hungaricum",
    name: "Stipendium Hungaricum",
    provider: "Government of Hungary (Tempus Public Foundation)",
    region: "Europe",
    destination: "Hungary",
    levels: ["Undergraduate", "Master's", "PhD"],
    funding: "Full",
    deadline: "2027-01-15",
    deadlineKind: "expected",
    deadlineNote:
      "The 2027/28 call is not published yet. The last round ran 17 Nov to 15 Jan, 14:00 CET.",
    summary:
      "Hungarian government scholarships for degree study, with tuition-free places and a monthly stipend. Nigeria is a partner country.",
    covers: [
      "Tuition-free study",
      "Monthly stipend",
      "Accommodation or housing contribution",
      "Medical insurance",
    ],
    eligibility: [
      "Citizen of a partner country (Nigeria is a partner)",
      "Nigerian applicants do not need an Embassy recommendation",
      "Meet your chosen university's language and entry requirements",
    ],
    howToApply: [
      "Choose up to two programmes on the Stipendium Hungaricum site",
      "Apply on the official DreamApply portal",
      "Sit the university's entrance exam or interview",
    ],
    fields: "Around 900 foreign-language programmes",
    openToNigerians: true,
    officialUrl: "https://abuja.mfa.gov.hu/en/articles/general-information-and-faq-of-the-stipendium-hungaricum-scholarship-program",
  },
  {
    id: "eiffel",
    name: "France Excellence Eiffel",
    provider: "French Ministry for Europe & Foreign Affairs (Campus France)",
    region: "Europe",
    destination: "France",
    levels: ["Master's", "PhD"],
    funding: "Partial",
    deadline: "2027-01-06",
    deadlineKind: "fixed",
    deadlineNote:
      "Universities must submit to Campus France by 6 Jan 2027. Your university's internal deadline will be earlier.",
    summary:
      "A French government award for top international students, nominated by a French university. It pays a monthly allowance plus services.",
    covers: [
      "Monthly allowance",
      "International and national travel",
      "Health insurance",
      "Help finding housing, plus cultural activities",
      "Tuition is not covered",
    ],
    eligibility: [
      "Non-French nationals, applying for the first time",
      "Master's: usually 29 or under. PhD: usually 35 or under",
      "Must be nominated by a French higher-education institution",
    ],
    howToApply: [
      "Apply to a French master's or PhD programme",
      "Ask the university to put you forward for Eiffel",
      "The university submits your file to Campus France. You cannot apply directly",
    ],
    fields: "Law, economics, management, political science, engineering and sciences",
    openToNigerians: true,
    officialUrl: "https://www.campusfrance.org/en/eiffel-scholarship-program-of-excellence",
  },
  {
    id: "si-global-professionals",
    name: "SI Scholarship for Global Professionals",
    provider: "Swedish Institute",
    region: "Europe",
    destination: "Sweden",
    levels: ["Master's"],
    funding: "Full",
    deadline: "2027-01-15",
    opens: "2026-10-16",
    deadlineKind: "fixed",
    deadlineNote:
      "Step 1: apply for the master's by 15 Jan 2027. Step 2: the scholarship form is open 8–24 Feb 2027.",
    summary:
      "A fully funded master's in Sweden for professionals with leadership experience from 34 countries, including Nigeria.",
    covers: [
      "Full tuition fees",
      "Monthly living allowance",
      "Travel grant",
      "Insurance",
    ],
    eligibility: [
      "Citizen of one of the 34 eligible countries (Nigeria is eligible)",
      "Proven work and leadership experience",
      "Admitted to an SI-eligible master's programme",
      "No degree from, and under two years' residence in, Sweden",
    ],
    howToApply: [
      "Apply for an eligible master's on universityadmissions.se by 15 Jan 2027",
      "Apply for the SI scholarship between 8 and 24 Feb 2027",
      "Results come out in late April 2027",
    ],
    fields: "Governance, public health, entrepreneurship and innovation, STEM",
    openToNigerians: true,
    officialUrl: "https://si.se/en/apply/scholarships/swedish-institute-scholarships-for-global-professionals/",
  },

  // ──────────────────────── REST OF WORLD ────────────────────────
  {
    id: "mastercard-foundation",
    name: "Mastercard Foundation Scholars Program",
    provider: "Mastercard Foundation + partner universities",
    region: "Multiple",
    destination: "Africa, UK, North America",
    levels: ["Undergraduate", "Master's"],
    funding: "Full",
    deadline: "2026-11-30",
    deadlineKind: "varies",
    deadlineNote:
      "Each partner has its own date, e.g. ALU 30 Nov 2026, McGill 1 Dec 2026 (fee-waiver applicants), Cambridge by course deadline.",
    summary:
      "Comprehensive scholarships for talented young Africans facing financial barriers, delivered through a network of partner universities.",
    covers: [
      "Tuition",
      "Accommodation and living costs",
      "Travel, laptop and learning materials",
      "Leadership and career support",
    ],
    eligibility: [
      "Citizen of an African country",
      "Strong academics plus demonstrated financial need",
      "Commitment to giving back to your community",
      "Age limits vary by partner",
    ],
    howToApply: [
      "Choose a partner university",
      "Apply through that partner's own scholarship process",
      "Admission alone does not guarantee the scholarship",
    ],
    fields: "Varies by partner",
    openToNigerians: true,
    officialUrl: "https://mastercardfdn.org/en/what-we-do/our-programs/mastercard-foundation-scholars-program/",
  },
  {
    id: "turkiye-burslari",
    name: "Türkiye Scholarships (Türkiye Bursları)",
    provider: "Government of Türkiye (YTB)",
    region: "Asia",
    destination: "Türkiye",
    levels: ["Undergraduate", "Master's", "PhD"],
    funding: "Full",
    deadline: "2027-02-20",
    opens: "2027-01-10",
    deadlineKind: "expected",
    deadlineNote:
      "Standing window is 10 Jan – 20 Feb (it ran exactly then in 2026). Confirm the 2027 dates on the official site.",
    summary:
      "Fully funded government scholarship that also places you at a Turkish university, with a one-year Turkish language course included.",
    covers: [
      "Tuition",
      "Monthly stipend",
      "Accommodation",
      "Health insurance",
      "Return flight and Turkish language course",
    ],
    eligibility: [
      "Open to most nationalities, including Nigerians",
      "Age and grade limits by level (see the official call)",
      "Not already enrolled at the same level in Türkiye",
    ],
    howToApply: [
      "Apply on tbbs.turkiyeburslari.gov.tr during the window",
      "Choose up to 12 university and programme preferences",
      "Shortlisted applicants are interviewed",
    ],
    fields: "Any subject",
    openToNigerians: true,
    officialUrl: "https://turkiyeburslari.gov.tr/",
  },
  {
    id: "gks-graduate",
    name: "Global Korea Scholarship (Graduate)",
    provider: "Government of Korea (NIIED)",
    region: "Asia",
    destination: "South Korea",
    levels: ["Master's", "PhD"],
    funding: "Full",
    deadline: "2027-02-25",
    opens: "2027-02-12",
    deadlineKind: "expected",
    deadlineNote:
      "2027 graduate call not out yet. The 2026 embassy track ran 12–25 Feb. The undergraduate round closed 30 Sep 2026.",
    summary:
      "Korean government master's and PhD scholarships, including a year of Korean language training before the degree.",
    covers: [
      "Tuition",
      "Monthly living allowance",
      "Round-trip airfare",
      "Korean language course and insurance",
    ],
    eligibility: [
      "Citizen of a GKS partner country",
      "Bachelor's (for master's) or master's (for PhD) degree",
      "Grade and age limits apply (see the official guidelines)",
    ],
    howToApply: [
      "Choose the Embassy or University track",
      "Submit documents to the Korean Embassy or the university",
      "Selection happens in rounds, with results by mid-year",
    ],
    fields: "Any subject offered by participating universities",
    openToNigerians: true,
    officialUrl: "https://www.studyinkorea.go.kr/",
  },
  {
    id: "mext",
    name: "Japanese Government (MEXT) Scholarship",
    provider: "Government of Japan, via the Embassy of Japan in Nigeria",
    region: "Asia",
    destination: "Japan",
    levels: ["Undergraduate", "Master's", "PhD"],
    funding: "Full",
    deadline: null,
    deadlineKind: "closed",
    deadlineNote: "The 2027 Embassy-recommendation call opened in May 2026 and has closed.",
    nextRound: "The Embassy usually calls for applications around April–May each year.",
    summary:
      "Fully funded study in Japan for research students, undergraduates and technical-college students, through Embassy screening.",
    covers: [
      "Tuition and entrance fees",
      "Monthly allowance",
      "Round-trip airfare",
    ],
    eligibility: [
      "Nigerian citizen applying through the Embassy in Abuja",
      "Age and academic limits by category",
      "Willing to learn Japanese",
    ],
    howToApply: [
      "Watch the Embassy of Japan in Nigeria's announcements",
      "Submit the paper application to the Embassy in Abuja",
      "Sit the written tests and interview",
    ],
    fields: "Any subject",
    openToNigerians: true,
    officialUrl: "https://www.ng.emb-japan.go.jp/itpr_en/edu.html",
  },
  {
    id: "fulbright-ffsp-nigeria",
    name: "Fulbright Foreign Student Program (Nigeria)",
    provider: "U.S. Mission Nigeria",
    region: "North America",
    destination: "United States",
    levels: ["PhD"],
    funding: "Full",
    deadline: null,
    deadlineKind: "closed",
    deadlineNote: "The last Nigeria call closed in mid-2026.",
    nextRound: "The U.S. Mission usually announces the next call in the first half of the year.",
    summary:
      "Non-degree research stays at U.S. universities for Nigerian doctoral students, aimed at building capacity in Nigerian universities.",
    covers: [
      "Round-trip travel",
      "Monthly living stipend",
      "Health benefits",
    ],
    eligibility: [
      "Nigerian citizen",
      "At least two years into a PhD at a Nigerian university or research institute",
      "TOEFL score report",
    ],
    howToApply: [
      "Watch the U.S. Mission Nigeria announcements for the next call",
      "Apply online as a visiting researcher (non-degree)",
      "Only shortlisted candidates are contacted",
    ],
    fields: "Any discipline",
    openToNigerians: true,
    officialUrl: "https://foreign.fulbrightonline.org/",
  },
];

export const scholarships: Scholarship[] = [...batch1, ...batch2, ...batch3].map((s) => ({
  ...s,
  ...(REQUIREMENTS[s.id]
    ? {
        requirements: REQUIREMENTS[s.id].items.map((r) => r.text),
        requirementDetails: REQUIREMENTS[s.id].items.map((r) => r.details ?? []),
        requirementsChecked: REQUIREMENTS[s.id].checked,
      }
    : {}),
  rules: ELIGIBILITY_RULES[s.id] ?? {},
  countries: countriesFor(s.destination),
}));

export const getScholarship = (id: string) => scholarships.find((s) => s.id === id);
