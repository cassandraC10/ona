// Moving scholarships into the database must not change a single field.
import { test } from "node:test";
import assert from "node:assert/strict";

import { checkedOn, scholarships } from "../src/data/scholarships.ts";
import { expectedFromSeed, fromRow, toRow } from "../src/db/mappers.ts";
import type { ScholarshipRow } from "../src/db/schema.ts";

/** What Postgres hands back: the insert, plus the columns it fills in itself. */
function asStored(s: (typeof scholarships)[number]): ScholarshipRow {
  const row = toRow(s);
  return {
    ...row,
    deadline: row.deadline ?? null,
    opens: row.opens ?? null,
    nextRound: row.nextRound ?? null,
    requirements: row.requirements ?? null,
    published: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as ScholarshipRow;
}

test("every scholarship survives the trip into the database and back", () => {
  for (const s of scholarships) {
    assert.deepEqual(fromRow(asStored(s)), expectedFromSeed(s), s.id);
  }
});

test("last_checked falls back to VERIFIED_AT when an entry has no checked date", () => {
  const s = scholarships.find((x) => !x.checked);
  assert.ok(s, "expected at least one entry without its own checked date");
  assert.equal(toRow(s).lastChecked, checkedOn(s));
});

test("'any subject' entries are stored as ['any']", () => {
  assert.deepEqual(toRow(scholarships.find((s) => s.id === "chevening")!).subjects, ["any"]);
});
