// The AI may only pick from our candidates and quote our facts.
import { test } from "node:test";
import assert from "node:assert/strict";

import { scholarships } from "../src/data/scholarships.ts";
import { AI_MAX_CANDIDATES, AI_MAX_PICKS, buildCandidates, outputSchema, validatePicks } from "../src/lib/ai-rank.ts";

const now = new Date("2026-11-26T12:00:00Z");
const candidates = buildCandidates(scholarships.slice(0, 6), now);
const [a, b] = candidates;

test("facts are copied from the scholarship's own fields", () => {
  const s = scholarships[0];
  const texts = candidates[0].facts.map((f) => f.text);
  assert.ok(texts.includes(s.summary));
  for (const e of s.eligibility) assert.ok(texts.includes(`Eligibility: ${e}`));
  for (const c of s.covers) assert.ok(texts.includes(`Covers: ${c}`));
});

test("fact ids are unique across all candidates", () => {
  const ids = candidates.flatMap((c) => c.facts.map((f) => f.id));
  assert.equal(new Set(ids).size, ids.length);
});

test("no more than AI_MAX_CANDIDATES candidates are sent", () => {
  assert.ok(buildCandidates(scholarships, now).length <= AI_MAX_CANDIDATES);
});

test("the schema only allows our candidate and fact ids", () => {
  const schema = outputSchema(candidates);
  const item = schema.properties.picks.items;
  assert.deepEqual(item.properties.id.enum, candidates.map((c) => c.id));
  assert.equal(item.properties.facts.items.enum.length, candidates.flatMap((c) => c.facts).length);
});

test("valid picks come back with our text, word for word", () => {
  const out = validatePicks({ picks: [{ id: a.id, facts: [a.facts[0].id] }] }, candidates);
  assert.deepEqual(out, [{ id: a.id, name: a.name, facts: [a.facts[0].text] }]);
});

test("unknown ids, other scholarships' facts, duplicates and empty picks are dropped", () => {
  const out = validatePicks(
    {
      picks: [
        { id: "made-up-scholarship", facts: [a.facts[0].id] },
        { id: a.id, facts: [b.facts[0].id] }, // b's fact on a: not allowed
        { id: b.id, facts: ["c99f99", b.facts[1].id] },
        { id: b.id, facts: [b.facts[2].id] }, // duplicate scholarship
      ],
    },
    candidates,
  );
  assert.deepEqual(out, [{ id: b.id, name: b.name, facts: [b.facts[1].text] }]);
});

test("at most AI_MAX_PICKS picks and two facts each", () => {
  const out = validatePicks(
    { picks: candidates.map((c) => ({ id: c.id, facts: c.facts.map((f) => f.id) })) },
    candidates,
  );
  assert.equal(out.length, Math.min(AI_MAX_PICKS, candidates.length));
  for (const p of out) assert.ok(p.facts.length <= 2);
});

test("garbage input gives no picks", () => {
  for (const raw of [null, "text", 42, {}, { picks: "x" }, { picks: [null, 1, "a"] }]) {
    assert.deepEqual(validatePicks(raw, candidates), []);
  }
});
