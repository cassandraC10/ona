/**
 * Study-destination countries for the matcher's "target countries" question,
 * and which of them each scholarship's `destination` covers.
 *
 * "anywhere" means the scholarship isn't tied to a country (partner
 * universities worldwide, any country abroad), so it matches every choice.
 * Every destination used in src/data/ must be listed below (a test checks).
 */

export const TARGET_COUNTRIES = [
  "United Kingdom",
  "Ireland",
  "Germany",
  "France",
  "Netherlands",
  "Belgium",
  "Sweden",
  "Switzerland",
  "Hungary",
  "Poland",
  "Portugal",
  "Türkiye",
  "United States",
  "Canada",
  "China",
  "Japan",
  "South Korea",
  "Taiwan",
  "Malaysia",
  "Thailand",
  "Australia",
  "South Africa",
  "Nigeria",
  "Kenya",
  "Cameroon",
  "Algeria",
  "Uganda",
] as const;

export type TargetCountry = (typeof TARGET_COUNTRIES)[number];
export const ANYWHERE = "anywhere";

const EU: TargetCountry[] = ["Ireland", "Germany", "France", "Netherlands", "Belgium", "Sweden", "Hungary", "Poland", "Portugal"];
const AFRICA: TargetCountry[] = ["South Africa", "Nigeria", "Kenya", "Cameroon", "Algeria", "Uganda"];

export const DESTINATION_COUNTRIES: Record<string, (TargetCountry | typeof ANYWHERE)[]> = {
  "United Kingdom": ["United Kingdom"],
  Germany: ["Germany"],
  "Multiple EU countries": EU,
  Hungary: ["Hungary"],
  France: ["France"],
  Sweden: ["Sweden"],
  "Africa, UK, North America": [...AFRICA, "United Kingdom", "United States", "Canada"],
  Türkiye: ["Türkiye"],
  "South Korea": ["South Korea"],
  Japan: ["Japan"],
  "United States": ["United States"],
  Switzerland: ["Switzerland"],
  Netherlands: ["Netherlands"],
  Ireland: ["Ireland"],
  "South Africa": ["South Africa"],
  "Nigeria, Cameroon, Kenya, Algeria": ["Nigeria", "Cameroon", "Kenya", "Algeria"],
  China: ["China"],
  Taiwan: ["Taiwan"],
  Canada: ["Canada"],
  "Partner universities worldwide": [ANYWHERE],
  "UK, US, Japan, Sweden, Australia, Uganda, Thailand": [
    "United Kingdom",
    "United States",
    "Japan",
    "Sweden",
    "Australia",
    "Uganda",
    "Thailand",
  ],
  "UK, Germany, France, Malaysia": ["United Kingdom", "Germany", "France", "Malaysia"],
  Nigeria: ["Nigeria"],
  Belgium: ["Belgium"],
  "France, Poland, Portugal": ["France", "Poland", "Portugal"],
  "Any country abroad": [ANYWHERE],
  Australia: ["Australia"],
};

/** Countries a destination covers; [] if it isn't mapped yet (a test catches that). */
export function countriesFor(destination: string): string[] {
  return DESTINATION_COUNTRIES[destination] ?? [];
}
