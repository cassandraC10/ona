// The matcher may only use rules our own data states. Every rule must quote,
// word for word, an eligibility line of its scholarship.
import { test } from "node:test";
import assert from "node:assert/strict";

import { scholarships } from "../src/data/scholarships.ts";
import { ELIGIBILITY_RULES } from "../src/data/eligibility-rules.ts";
import { ANYWHERE, DESTINATION_COUNTRIES, TARGET_COUNTRIES } from "../src/data/countries.ts";

const byId = new Map(scholarships.map((s) => [s.id, s]));

test("rules only exist for real scholarship ids", () => {
  const unknown = Object.keys(ELIGIBILITY_RULES).filter((id) => !byId.has(id));
  assert.deepEqual(unknown, []);
});

test("every rule and check quotes one of its scholarship's eligibility lines exactly", () => {
  for (const [id, r] of Object.entries(ELIGIBILITY_RULES)) {
    const lines = byId.get(id)!.eligibility;
    const quoted = [
      r.nationality?.source,
      r.workYears?.source,
      r.degreeClass?.source,
      r.noPriorMasters?.source,
      r.womenOnly?.source,
      ...(r.checks ?? []),
    ].filter((q): q is string => q !== undefined);
    assert.ok(quoted.length > 0, `${id} has an empty rules entry`);
    for (const q of quoted) {
      assert.ok(lines.includes(q), `${id}: "${q}" is not one of its eligibility lines`);
    }
  }
});

test("work-experience minimums are whole numbers of years", () => {
  for (const [id, r] of Object.entries(ELIGIBILITY_RULES)) {
    if (r.workYears) assert.ok(Number.isInteger(r.workYears.min) && r.workYears.min > 0, id);
  }
});

test("every scholarship's destination maps to known countries", () => {
  const valid = new Set<string>([...TARGET_COUNTRIES, ANYWHERE]);
  for (const s of scholarships) {
    const mapped = DESTINATION_COUNTRIES[s.destination];
    assert.ok(mapped?.length, `${s.id}: destination "${s.destination}" isn't in countries.ts`);
    for (const c of mapped) assert.ok(valid.has(c), `${s.id}: unknown country "${c}"`);
    assert.deepEqual(s.countries, mapped, s.id);
  }
});

test("every target country is reachable by at least one scholarship", () => {
  const used = new Set(Object.values(DESTINATION_COUNTRIES).flat());
  assert.deepEqual(
    TARGET_COUNTRIES.filter((c) => !used.has(c)),
    [],
  );
});

test("global programmes listed by their Nigeria route never rule out other nationalities", () => {
  const route = ["mext", "fulbright-ffsp-nigeria", "taiwan-moe-scholarship", "humphrey-fellowship"];
  for (const id of route) {
    const n = ELIGIBILITY_RULES[id].nationality;
    assert.equal(n?.scope, "nigeria-route", id);
    assert.ok(n?.via, `${id} needs "via" (whose embassy runs other rounds)`);
  }
  // These are Nigerian programmes, so they stay Nigerian-only.
  for (const id of ["ptdf-overseas", "nnpc-snepco-university", "nlng-ugss"]) {
    assert.equal(ELIGIBILITY_RULES[id].nationality?.scope, "nigerian", id);
  }
  // "via" only makes sense on the Nigeria route.
  for (const [id, r] of Object.entries(ELIGIBILITY_RULES)) {
    if (r.nationality?.via) assert.equal(r.nationality.scope, "nigeria-route", id);
  }
});
