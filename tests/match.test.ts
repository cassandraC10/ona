import { test } from "node:test";
import assert from "node:assert/strict";

import { scholarships } from "../src/data/scholarships.ts";
import { assess, matchScholarships, type MatchAnswers, type MatchResult } from "../src/lib/match.ts";
import { getStatus } from "../src/lib/status.ts";

const now = new Date("2026-11-26T12:00:00Z");
const get = (id: string) => scholarships.find((s) => s.id === id)!;

const base: MatchAnswers = {
  nationality: "Nigeria",
  currentLevel: "bachelors",
  degreeClass: "second-upper",
  field: "any",
  workYears: 0,
  targetLevel: "Master's",
  targetCountries: [],
};
const run = (over: Partial<MatchAnswers>) => matchScholarships(scholarships, { ...base, ...over }, now);
const ids = (r: MatchResult, group: keyof MatchResult) => r[group].map((m) => m.s.id);
const ruledOutIds = (r: MatchResult) => r.ruledOut.map((m) => m.s.id);

test("every scholarship lands in exactly one group", () => {
  const r = run({});
  const all = [...r.open, ...r.planAhead, ...r.outsideCountries, ...r.ruledOut].map((m) => m.s.id);
  assert.equal(all.length, scholarships.length);
  assert.equal(new Set(all).size, scholarships.length);
});

test("closed scholarships that fit go to Plan ahead, never to the open list", () => {
  const r = run({});
  for (const m of r.open) assert.notEqual(getStatus(m.s, now), "closed", m.s.id);
  for (const m of r.planAhead) assert.equal(getStatus(m.s, now), "closed", m.s.id);
  assert.ok(r.planAhead.length > 0);
});

test("Plan ahead only lists closed scholarships that have a next round (Sussex has none)", () => {
  const r = run({});
  for (const m of r.planAhead) assert.ok(m.s.nextRound, m.s.id);
  const sussex = r.ruledOut.find((x) => x.s.id === "sussex-chancellors");
  assert.deepEqual(sussex?.reasons, ["Closed, and no next round has been announced"]);
});

test("level: a PhD-only scholarship is ruled out for a master's", () => {
  const { reasons } = assess(get("commonwealth-phd"), base);
  assert.ok(reasons.some((x) => x.includes("PhD")));
});

test("class of degree: Second Class Lower is ruled out where the data asks for 2:1, quoting the line", () => {
  const { reasons } = assess(get("commonwealth-masters"), { ...base, degreeClass: "second-lower" });
  assert.deepEqual(reasons, ["At least an upper second-class (2:1) first degree"]);
  assert.deepEqual(assess(get("commonwealth-masters"), base).reasons, []);
});

test("class of degree: First Class only where the data says so", () => {
  assert.equal(assess(get("wur-africa-scholarship"), base).reasons.length, 1);
  assert.equal(assess(get("wur-africa-scholarship"), { ...base, degreeClass: "first" }).reasons.length, 0);
});

test("class of degree: 'Still studying' is a Check note, not a disqualifier", () => {
  const { reasons, checks } = assess(get("commonwealth-masters"), { ...base, degreeClass: "studying" });
  assert.deepEqual(reasons, []);
  assert.ok(checks.some((c) => c.includes("Second Class Upper")));
});

test("class of degree is ignored for undergraduate study", () => {
  const s = { ...get("commonwealth-masters"), levels: ["Undergraduate" as const] };
  const a = { ...base, targetLevel: "Undergraduate" as const, degreeClass: undefined };
  assert.deepEqual(assess(s, a).reasons, []);
});

test("work experience: a hard minimum rules out, 'usually' only adds a Check", () => {
  assert.deepEqual(assess(get("chevening"), base).reasons, ["At least two years' (2,800 hours) work experience"]);
  assert.deepEqual(assess(get("chevening"), { ...base, workYears: 2 }).reasons, []);
  const epos = assess(get("daad-epos"), base);
  assert.deepEqual(epos.reasons, []);
  assert.ok(epos.checks.includes("Usually at least two years' professional experience"));
});

test("already holding a master's rules out 'no master's yet' scholarships", () => {
  assert.deepEqual(assess(get("ubc-mastercard"), { ...base, currentLevel: "masters" }).reasons, [
    "Completed a bachelor's, no master's yet",
  ]);
  assert.deepEqual(assess(get("ubc-mastercard"), base).reasons, []);
});

test("nationality: Nigerian programmes rule out other nationalities", () => {
  const ghana = { ...base, nationality: "Ghana" };
  assert.deepEqual(assess(get("ptdf-overseas"), ghana).reasons, ["Nigerian citizen"]);
});

test("nationality: Nigeria-route listings never rule anyone out, and point to their embassy", () => {
  for (const [id, via] of [
    ["mext", "Japanese embassy"],
    ["fulbright-ffsp-nigeria", "US embassy"],
    ["taiwan-moe-scholarship", "Taiwanese embassy"],
    ["humphrey-fellowship", "US embassy"],
  ]) {
    for (const nationality of ["Ghana", "Other"]) {
      const { reasons, checks } = assess(get(id), { ...base, nationality, workYears: 10, targetLevel: get(id).levels[0] });
      assert.deepEqual(reasons, [], `${id} / ${nationality}`);
      assert.ok(checks.some((c) => c.includes("Nigeria route") && c.includes(via)), `${id} / ${nationality}`);
    }
  }
});

test("nationality: 'African country' scholarships take other Africans, not 'Other'", () => {
  assert.deepEqual(assess(get("mandela-rhodes"), { ...base, nationality: "Kenya" }).reasons, []);
  assert.deepEqual(assess(get("mandela-rhodes"), { ...base, nationality: "Other" }).reasons, [
    "Citizen of an African country",
  ]);
});

test("nationality: only some African countries means other Africans get a Check", () => {
  const ghana = assess(get("australia-awards-africa"), { ...base, nationality: "Ghana" });
  assert.deepEqual(ghana.reasons, []);
  assert.equal(ghana.checks.length, 1);
  assert.deepEqual(assess(get("australia-awards-africa"), base).checks, []);
});

test("nationality: non-EU/EEA awards are fine for Africans and a Check for 'Other'", () => {
  assert.deepEqual(assess(get("leiden-lexs"), { ...base, nationality: "Kenya" }).checks, ["Roughly top 10% academically"]);
  const other = assess(get("leiden-lexs"), { ...base, nationality: "Other" });
  assert.deepEqual(other.reasons, []);
  assert.ok(other.checks.includes("Non-EEA nationality"));
});

test("nationality: with no rule, Nigerians match and others get a Check, never a disqualifier", () => {
  assert.deepEqual(assess(get("stipendium-hungaricum"), base).checks, []);
  const ghana = assess(get("stipendium-hungaricum"), { ...base, nationality: "Ghana" });
  assert.deepEqual(ghana.reasons, []);
  assert.ok(ghana.checks[0].includes("confirmed this one for Nigerians"));
});

test("women-only and grade lines are Check notes", () => {
  const aauw = assess(get("aauw-international"), base);
  assert.deepEqual(aauw.reasons, []);
  assert.ok(aauw.checks.includes("Woman, not a US citizen or permanent resident"));
  assert.ok(assess(get("eth-esop"), base).checks.includes("Top 10% of your bachelor's programme"));
});

test("field: a field-specific award is ruled out for another field; 'any subject' ones never are", () => {
  assert.equal(assess(get("erasmus-mundus-digicrea"), { ...base, field: "health" }).reasons.length, 1);
  assert.equal(assess(get("erasmus-mundus-digicrea"), { ...base, field: "arts" }).reasons.length, 0);
  assert.equal(assess(get("clarendon"), { ...base, field: "health" }).reasons.length, 0);
});

test("countries: a hard filter, with the rest counted under 'outside your countries'", () => {
  const r = run({ targetCountries: ["Germany"], workYears: 5 });
  const shown = [...r.open, ...r.planAhead];
  for (const m of shown) {
    const c = m.s.countries ?? [];
    assert.ok(c.includes("Germany") || c.includes("anywhere"), m.s.id);
  }
  assert.ok(ids(r, "outsideCountries").includes("clarendon"));
  assert.ok([...ids(r, "open"), ...ids(r, "planAhead")].includes("jj-wbgsp"), "worldwide awards match any country");
});

test("a scholarship ruled out for a real reason isn't counted as 'outside your countries'", () => {
  const r = run({ targetCountries: ["Germany"], degreeClass: "third" });
  assert.ok(ruledOutIds(r).includes("commonwealth-masters"));
  assert.ok(!ids(r, "outsideCountries").includes("commonwealth-masters"));
});

test("reason lines come from the scholarship's own fields", () => {
  for (const m of [...run({}).open, ...run({}).planAhead]) {
    assert.ok(m.reason.includes(m.s.destination), m.s.id);
    assert.ok(m.reason.startsWith(m.s.funding === "Full" ? "Fully funded" : "Partly funded"), m.s.id);
  }
  const closed = run({}).planAhead.find((m) => m.s.nextRound);
  if (closed) assert.ok(closed.reason.includes(closed.s.nextRound!));
});

test("ranking: best score first; within a field, awards made for it beat 'any subject' ones", () => {
  const open = run({ field: "eng" }).open;
  for (let i = 1; i < open.length; i++) assert.ok(open[i - 1].score >= open[i].score);
  const made = open.find((m) => !m.reason.includes("any subject"))!;
  const any = open.find((m) => m.reason.includes("any subject") && m.s.funding === made.s.funding)!;
  assert.ok(made && any);
  assert.ok(made.score > any.score);
});
