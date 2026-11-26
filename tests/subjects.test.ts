// Every scholarship needs a field-of-study tag, or the Field filter would hide or misplace it.
import { test } from "node:test";
import assert from "node:assert/strict";

import { scholarships } from "../src/data/scholarships.ts";
import { SUBJECT_TAGS, matchesSubject } from "../src/data/subjects.ts";

test("every scholarship has a field-of-study tag", () => {
  const missing = scholarships.filter((s) => !(s.id in SUBJECT_TAGS)).map((s) => s.id);
  assert.deepEqual(missing, []);
});

test("no tags for scholarships that don't exist", () => {
  const ids = new Set(scholarships.map((s) => s.id));
  assert.deepEqual(Object.keys(SUBJECT_TAGS).filter((id) => !ids.has(id)), []);
});

test("ids are unique", () => {
  const ids = scholarships.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("'any subject' scholarships show under every field", () => {
  assert.equal(matchesSubject("chevening", "arts"), true);
  assert.equal(matchesSubject("science-leuven", "arts"), false);
  assert.equal(matchesSubject("erasmus-mundus-digicrea", "arts"), true);
});
