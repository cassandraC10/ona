/**
 * "Requirements": the documents you need to submit, per scholarship.
 *
 * Only what the official page (the entry's officialUrl) names outright.
 * `details` are the specifics the same page gives for that document: format,
 * length, who writes or signs it, how it's submitted, and any deadline that
 * differs from the main one. No details means the page gives none, and the
 * item shows as a plain line. Never fill a gap with "usual" documents or details.
 *
 * Scholarships whose page doesn't list documents, or couldn't be reached,
 * have no entry and show no Requirements section.
 */
export interface RequirementItem {
  text: string;
  details?: string[];
}
export interface Requirements {
  /** Date the official page was read for these requirements */
  checked: string;
  items: RequirementItem[];
}

const CHECKED = "2026-11-26";
const item = (text: string, ...details: string[]): RequirementItem => (details.length ? { text, details } : { text });

// Shared wording for the three Commonwealth (CSC) awards, all from cscuk.fcdo.gov.uk.
const cscPassport = item(
  "Valid passport or national ID card",
  "Must show your photograph, date of birth and country of citizenship",
  "Uploaded with the application; a missing document makes the application ineligible",
);
const cscTranscripts = (...extra: string[]) =>
  item(
    "Full transcripts for all your higher education (certified translations if not in English)",
    "Every page: transcripts that are missing or incomplete make the application ineligible",
    ...extra,
    "Uploaded through the online application system only",
  );
const cscReferences = (deadline: string) =>
  item(
    "Two signed references (PDF)",
    "Written by each referee in their own words",
    "Signed, on institutional letterhead or as an email clearly showing the sender's details",
    `Uploaded as PDFs ${deadline}; no other way, and none after it`,
  );

export const REQUIREMENTS: Record<string, Requirements> = {
  chevening: {
    checked: CHECKED,
    items: [
      item("Photo ID", "Upload to the online application system at least seven working days before your interview"),
      item(
        "Undergraduate degree certificate or diploma",
        "Upload to the online application system at least seven working days before your interview",
      ),
      item("Reference letters", "Upload to the online application system at least seven working days before your interview"),
    ],
  },
  "commonwealth-masters": {
    checked: CHECKED,
    items: [
      cscPassport,
      cscTranscripts(),
      cscReferences("by the application deadline"),
      item("Development Impact statement (four parts)", "Written in the application form"),
      item("Detailed plan of study", "Written in the application form; awards are chosen on this plan"),
      item("Personal statement", "Written in the application form: how your personal background encourages impact at home"),
    ],
  },
  "commonwealth-shared": {
    checked: CHECKED,
    items: [cscPassport, cscTranscripts(), cscReferences("to CSC Central by 16:00 GMT on 8 December 2026")],
  },
  "commonwealth-phd": {
    checked: CHECKED,
    items: [
      cscPassport,
      cscTranscripts("If up-to-date transcripts aren't available, include an explanation"),
      cscReferences("by the application deadline"),
      item(
        "Supporting statement from your proposed UK supervisor (PDF, signed)",
        "From a proposed supervisor at one of the UK universities named on your application",
        "Written in their own words, on institutional letterhead",
        "Uploaded by the application deadline",
      ),
    ],
  },
  "eth-esop": {
    checked: CHECKED,
    items: [
      item(
        "Your documents for the Master's admission",
        "Submitted through eApply, the online Master application",
        "Apply in the first application window (1–30 November, 11:59 pm CET)",
      ),
      item(
        "Pre-proposal for your Master's thesis, written by you",
        "Use established scientific citation practice",
        "Uploaded with your admission documents",
      ),
      item("CV with a phone number you can be reached on", "Keep that number reachable: a phone or video interview may take place in February"),
      item(
        "Two reference letters from full professors (only if your programme doesn't already ask for references)",
        "Your professors upload them after an email invitation from the system",
        "Due within two weeks of that invitation",
      ),
    ],
  },
  "epfl-excellence": {
    checked: CHECKED,
    items: [
      item(
        "No separate documents: applicants from outside EPFL are considered from their Master's admission file",
        "In the online Master application, tick the box to be considered for an excellence fellowship",
        "Only applications paid for and validated by 15 December count for the fellowship; later ones are reviewed for admission only",
        "Reference letters are uploaded one week after that deadline; your confirmation email gives the exact date",
      ),
    ],
  },
  "leiden-lexs": {
    checked: CHECKED,
    items: [
      item(
        "LExS motivation letter (PDF, max 500 words)",
        "Explain why you'd like to be considered for the award",
        "Upload it in your online application: Apply screen, then Scholarships, then choose LExS",
        "Applying to more than one programme? Send a LExS application and letter within each one",
        "Due by the LExS deadline",
      ),
    ],
  },
  "mandela-rhodes": {
    checked: CHECKED,
    items: [
      item(
        "Three letters of recommendation, in English",
        "From three people with relevant experience of you and insight into your character",
        "Your recommenders submit them on the application platform; you can't submit your application until they do",
      ),
      item("Certificates of completion for your degrees"),
      item("Academic transcripts"),
      item("Scans of your ID and passport"),
      item(
        "Two short essays, one on your personal journey",
        "The other answers a specific question about the foundation's principles",
      ),
    ],
  },
  "knight-hennessy": {
    checked: CHECKED,
    items: [item("Résumé"), item("Transcripts and test scores"), item("Recommendation letters"), item("Short answers and essay")],
  },
  "schwarzman-scholars": {
    checked: CHECKED,
    items: [
      item("CV (max 2 pages)"),
      item("Leadership essay (750 words)"),
      item("Statement of purpose (500 words)"),
      item("Official transcripts for each degree", "Scan and upload the official transcript from each degree-granting institution you attended"),
      item(
        "Three letters of recommendation",
        "From people who know you well and can speak to your intellectual abilities",
        "Using specific examples from their direct experience working with you",
      ),
      item("Video introduction (max 1 minute)", "A short introduction of yourself, in any style or setting"),
      item(
        "English test scores (unless you studied in English or it's waived)",
        "Accepted: TOEFL, IELTS, Cambridge English Advanced (C1) or Proficiency (C2), and the Duolingo English Test",
        "Official scores, submitted with the application",
      ),
    ],
  },
  "radboud-scholarship": {
    checked: CHECKED,
    items: [
      item(
        "Two reference letters",
        "Preferably two academic references",
        "Upload in OSIRIS when you apply for the scholarship; you can re-use the ones from your Master's application",
        "Your application must be complete by 14 February 2027, 23:59 CET",
      ),
      item("CV", "Upload in OSIRIS; you can re-use the one from your Master's application"),
    ],
  },
  "erasmus-mundus-digicrea": {
    checked: CHECKED,
    items: [
      item("Proof of identity and nationality", "One PDF, 5 MB max"),
      item("CV", "Europass format", "Add copies of relevant certifications, training certificates and awards", "One PDF, 5 MB max"),
      item(
        "Video presentation",
        "2 minutes max; don't speed up the audio",
        "Replaces a cover letter: share it as a link inside a PDF that also gives your name, date of birth, nationality and country of residence",
        "The link must keep working until the end of selection (mid-April)",
      ),
      item(
        "Diploma(s)",
        "A certified copy of your higher-education diploma(s), with a certified English translation if not in English",
        "A copy of your high-school diploma, translated if not in English",
        "One PDF, 5 MB max",
      ),
      item(
        "High school and higher education transcripts",
        "High school: the full transcript and results, or only the final year's",
        "University: the detailed transcript for every year; final-year Bachelor's students add this semester's results",
        "Translated into English if not in English; one PDF each, 5 MB max",
      ),
      item(
        "Letters of recommendation",
        "At least two, in English, signed by the writer, with each referee's email and phone number",
        "Preferably on official letterhead with a stamp or logo",
        "From university teachers, professionals, experts or artists",
      ),
      item(
        "Artistic or professional portfolio",
        "3 to 5 works, numbered, each no more than 5 years old",
        "For each work: title, short description, public link and your role",
      ),
      item(
        "Proof of language level",
        "A certified English test at B2 minimum (C1 recommended)",
        "Or proof your degree was taught 100% in English: a university letter, a mention on the diploma or an official document",
        "Native speakers from official English-speaking countries upload a blank document",
      ),
      item(
        "Sworn statement",
        "Bachelor's students only: confirms you'll have 180 ECTS before the programme starts",
        "Give your exact study dates and expected graduation date",
      ),
    ],
  },
  "yenching-academy": {
    checked: CHECKED,
    items: [
      item("Personal statement (max 750 words)", "In English, through the online application portal"),
      item("Statement of research interest (max 1,500 words)", "Citations don't count towards the limit; in English"),
      item("CV"),
      item("Official transcripts"),
      item("Diplomas or certificates of enrolment"),
      item(
        "Two academic recommendation letters (Chinese or English)",
        "Only from full or associate professors (or equivalent titles)",
        "From professors in your intended field of study",
      ),
      item(
        "English test scores",
        "Sent directly by the testing organisation to Yenching Academy of Peking University (TOEFL code C488)",
        "Tests taken after 1 September 2025",
      ),
    ],
  },
  "jj-wbgsp": {
    checked: CHECKED,
    items: [
      item(
        "Letter of admission to an eligible programme (uploaded before you submit)",
        "Your admission must be in place on or before the scholarship deadline",
        "Window 1: 18 January to 26 February 2027. Window 2: 29 March to 21 May 2027",
      ),
    ],
  },
  "tu-delft-van-effen": {
    checked: CHECKED,
    items: [
      item("Scholarship application form", "The form is on TU Delft's scholarships page", "Due by 1 December 2026, 23:59 CET"),
      item("One reference letter (combine two into one PDF)"),
      item("English language certificate (unless exempt)", "Upload it before the scholarship deadline"),
    ],
  },
};
