// Every scholarship needs a field-of-study tag, or the Field filter would hide or misplace it.
import { test } from "node:test";
import assert from "node:assert/strict";

import { scholarships } from "../src/data/scholarships.ts";
import { SUBJECT_TAGS, matchesSubject, subjectTagsFor } from "../src/data/subjects.ts";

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
  assert.equal(matchesSubject(subjectTagsFor("chevening"), "arts"), true);
  assert.equal(matchesSubject(subjectTagsFor("science-leuven"), "arts"), false);
  assert.equal(matchesSubject(subjectTagsFor("erasmus-mundus-digicrea"), "arts"), true);
});

test("search matches field-of-study labels, e.g. 'arts' finds DIGICREA", async () => {
  const { subjectSearchText } = await import("../src/data/subjects.ts");
  assert.match(subjectSearchText(subjectTagsFor("erasmus-mundus-digicrea")).toLowerCase(), /arts/);
  // "Any subject" entries don't get every label, or "arts" would match everything.
  assert.equal(subjectSearchText(subjectTagsFor("chevening")), "");
});

test("requirements only exist for real scholarship ids and are never empty", async () => {
  const { REQUIREMENTS } = await import("../src/data/requirements.ts");
  const ids = new Set(scholarships.map((s) => s.id));
  for (const [id, r] of Object.entries(REQUIREMENTS)) {
    assert.ok(ids.has(id), `requirements.ts has unknown id "${id}"`);
    assert.ok(r.items.length > 0, `${id} has an empty requirements list`);
    assert.match(r.checked, /^\d{4}-\d{2}-\d{2}$/, `${id} needs a checked date`);
    for (const it of r.items) {
      // An item with an empty details list would show an empty dropdown.
      assert.ok(it.details === undefined || it.details.length > 0, `${id}: "${it.text}" has an empty details list`);
    }
  }
});
