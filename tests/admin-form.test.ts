import { test } from "node:test";
import assert from "node:assert/strict";

import { parseScholarshipForm, type FormReader } from "../src/lib/admin/scholarship-form.ts";

function form(values: Record<string, string | string[]>): FormReader {
  return {
    get: (k) => {
      const v = values[k];
      return v === undefined ? null : Array.isArray(v) ? (v[0] ?? null) : v;
    },
    getAll: (k) => {
      const v = values[k];
      return v === undefined ? [] : Array.isArray(v) ? v : [v];
    },
  };
}

const good = {
  id: "test-award",
  name: "Test Award",
  provider: "Test University",
  region: "Europe",
  destination: "Germany",
  levels: ["Master's"],
  funding: "Full",
  deadline: "2027-01-15",
  deadlineKind: "fixed",
  deadlineNote: "Closes 15 Jan 2027.",
  summary: "A test award.",
  covers: "Tuition\nMonthly stipend\n",
  eligibility: "Citizen of an African country\nBachelor's degree",
  howToApply: "Apply online",
  fields: "Any subject",
  subjects: ["any"],
  countries: ["Germany"],
  openToNigerians: "on",
  officialUrl: "https://example.org/award",
  lastChecked: "2026-11-26",
  published: "on",
  rules: "",
};

test("a complete form becomes a row; one line per list item", () => {
  const r = parseScholarshipForm(form(good));
  assert.ok(r.ok);
  assert.deepEqual(r.row.covers, ["Tuition", "Monthly stipend"]);
  assert.equal(r.row.published, true);
  assert.equal(r.row.requirements, null);
  assert.deepEqual(r.row.rules, {});
});

test("missing and invalid fields are reported by name", () => {
  const r = parseScholarshipForm(form({ ...good, name: "", id: "Bad Id!", officialUrl: "example.org", levels: [] }));
  assert.ok(!r.ok);
  assert.ok(r.errors.name && r.errors.id && r.errors.officialUrl && r.errors.levels);
});

test("a fixed deadline needs a date; a closed one needs its next-round note", () => {
  assert.ok(!parseScholarshipForm(form({ ...good, deadline: "" })).ok);
  const closed = parseScholarshipForm(form({ ...good, deadlineKind: "closed" }));
  assert.ok(!closed.ok && closed.errors.nextRound);
});

test("matcher rules must quote this scholarship's own eligibility lines", () => {
  const ok = parseScholarshipForm(
    form({ ...good, rules: JSON.stringify({ nationality: { scope: "african", source: "Citizen of an African country" } }) }),
  );
  assert.ok(ok.ok);
  const invented = parseScholarshipForm(
    form({ ...good, rules: JSON.stringify({ workYears: { min: 2, source: "Two years of work experience" } }) }),
  );
  assert.ok(!invented.ok && invented.errors.rules.includes("Two years of work experience"));
  const broken = parseScholarshipForm(form({ ...good, rules: "{not json" }));
  assert.ok(!broken.ok && broken.errors.rules);
});

test("'Any subject' and 'Anywhere' win over specific ticks", () => {
  const r = parseScholarshipForm(form({ ...good, subjects: ["any", "eng"], countries: ["anywhere", "Germany"] }));
  assert.ok(r.ok);
  assert.deepEqual(r.row.subjects, ["any"]);
  assert.deepEqual(r.row.countries, ["anywhere"]);
});

test("requirements: '-' lines become details of the item above, and round-trip back to text", async () => {
  const { requirementsToText } = await import("../src/lib/admin/scholarship-form.ts");
  const text = "CV\n- Europass format\n-   One PDF, 5 MB max\nVideo presentation\nSworn statement\n- Bachelor's students only";
  const r = parseScholarshipForm(form({ ...good, requirements: text, requirementsChecked: "2026-11-26" }));
  assert.ok(r.ok);
  assert.deepEqual(r.row.requirements, ["CV", "Video presentation", "Sworn statement"]);
  assert.deepEqual(r.row.requirementDetails, [["Europass format", "One PDF, 5 MB max"], [], ["Bachelor's students only"]]);
  assert.equal(r.row.requirementsChecked, "2026-11-26");
  assert.equal(
    requirementsToText(r.row.requirements, r.row.requirementDetails),
    "CV\n- Europass format\n- One PDF, 5 MB max\nVideo presentation\nSworn statement\n- Bachelor's students only",
  );
});

test("requirements: a detail with nothing above it, or a missing checked date, is an error", () => {
  const orphan = parseScholarshipForm(form({ ...good, requirements: "- Europass format", requirementsChecked: "2026-11-26" }));
  assert.ok(!orphan.ok && orphan.errors.requirements);
  const noDate = parseScholarshipForm(form({ ...good, requirements: "CV" }));
  assert.ok(!noDate.ok && noDate.errors.requirementsChecked);
  const none = parseScholarshipForm(form({ ...good, requirements: "" }));
  assert.ok(none.ok && none.row.requirements === null && none.row.requirementsChecked === null);
});
