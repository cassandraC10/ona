/**
 * "Requirements": the documents you need to submit, per scholarship.
 *
 * Only what the official page (the entry's officialUrl) names outright,
 * checked 26 Nov 2026. Scholarships whose page doesn't list documents, or
 * couldn't be reached, have no entry and show no Requirements section.
 * Never fill a gap with "usual" documents.
 */
export const REQUIREMENTS: Record<string, string[]> = {
  chevening: ["Photo ID", "Undergraduate degree certificate or diploma", "Reference letters"],
  "commonwealth-masters": [
    "Valid passport or national ID card",
    "Full transcripts for all your higher education (certified translations if not in English)",
    "Two signed references (PDF)",
    "Development Impact statement (four parts)",
    "Detailed plan of study",
    "Personal statement",
  ],
  "commonwealth-shared": [
    "Valid passport or national ID card",
    "Full transcripts for all your higher education (certified translations if not in English)",
    "Two signed references (PDF)",
  ],
  "commonwealth-phd": [
    "Valid passport or national ID card",
    "Full transcripts for all your higher education (certified translations if not in English)",
    "Two signed references (PDF)",
    "Supporting statement from your proposed UK supervisor (PDF, signed)",
  ],
  "eth-esop": [
    "Your documents for the Master's admission",
    "Pre-proposal for your Master's thesis, written by you",
    "CV with a phone number you can be reached on",
    "Two reference letters from full professors (only if your programme doesn't already ask for references)",
  ],
  "epfl-excellence": ["No separate documents: applicants from outside EPFL are considered from their Master's admission file"],
  "leiden-lexs": ["LExS motivation letter (PDF, max 500 words)"],
  "mandela-rhodes": [
    "Three letters of recommendation, in English",
    "Certificates of completion for your degrees",
    "Academic transcripts",
    "Scans of your ID and passport",
    "Two short essays, one on your personal journey",
  ],
  "knight-hennessy": ["Résumé", "Transcripts and test scores", "Recommendation letters", "Short answers and essay"],
  "schwarzman-scholars": [
    "CV (max 2 pages)",
    "Leadership essay (750 words)",
    "Statement of purpose (500 words)",
    "Official transcripts for each degree",
    "Three letters of recommendation",
    "Video introduction (max 1 minute)",
    "English test scores (unless you studied in English or it's waived)",
  ],
  "radboud-scholarship": ["Two reference letters", "CV"],
  "erasmus-mundus-digicrea": [
    "Proof of identity and nationality",
    "CV",
    "Video presentation",
    "Diploma(s)",
    "High school and higher education transcripts",
    "Letters of recommendation",
    "Artistic or professional portfolio",
    "Proof of language level",
    "Sworn statement",
  ],
  "yenching-academy": [
    "Personal statement (max 750 words)",
    "Statement of research interest (max 1,500 words)",
    "CV",
    "Official transcripts",
    "Diplomas or certificates of enrolment",
    "Two academic recommendation letters (Chinese or English)",
    "English test scores",
  ],
  "jj-wbgsp": ["Letter of admission to an eligible programme (uploaded before you submit)"],
  "tu-delft-van-effen": [
    "Scholarship application form",
    "One reference letter (combine two into one PDF)",
    "English language certificate (unless exempt)",
  ],
};
