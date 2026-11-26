// Run with: npm test  (uses Node's built-in test runner, no extra packages)
import { test } from "node:test";
import assert from "node:assert/strict";

import { countdownText, daysUntil, getStatus, isAcceptingNow } from "../src/lib/status.ts";
import type { Scholarship } from "../src/data/scholarships.ts";

const base: Scholarship = {
  id: "t",
  name: "Test",
  provider: "P",
  region: "UK",
  destination: "UK",
  levels: ["Master's"],
  funding: "Full",
  deadline: "2026-11-30",
  deadlineKind: "fixed",
  deadlineNote: "",
  summary: "",
  covers: [],
  eligibility: [],
  howToApply: [],
  fields: "",
  openToNigerians: true,
  officialUrl: "https://example.org",
};

// 26 Nov 2026, 13:00 in Lagos
const now = new Date("2026-11-26T12:00:00Z");

test("counts calendar days in Lagos", () => {
  assert.equal(daysUntil("2026-11-30", now), 4);
  assert.equal(daysUntil("2026-11-26", now), 0);
  // 23:30 Lagos is still the 26th
  assert.equal(daysUntil("2026-11-27", new Date("2026-11-26T22:30:00Z")), 1);
  // 00:30 Lagos on the 27th
  assert.equal(daysUntil("2026-11-27", new Date("2026-11-26T23:30:00Z")), 0);
});

test("closing soon within 30 days", () => {
  assert.equal(getStatus(base, now), "closing");
  assert.equal(countdownText(base, now), "4 days left");
  assert.equal(countdownText({ ...base, deadline: "2026-11-26" }, now), "Closes today");
});

test("open beyond 30 days, closed after the date", () => {
  assert.equal(getStatus({ ...base, deadline: "2027-02-01" }, now), "open");
  assert.equal(getStatus({ ...base, deadline: "2026-11-25" }, now), "closed");
});

test("expected rounds are never shown as open", () => {
  const s = { ...base, deadlineKind: "expected" as const, deadline: "2027-01-15" };
  assert.equal(getStatus(s, now), "opening");
  assert.equal(isAcceptingNow(s, now), false);
});

test("future opening date wins", () => {
  const s = { ...base, deadline: "2027-02-24", opens: "2027-02-08" };
  assert.equal(getStatus(s, now), "opening");
});

test("varies without a date is not counted as accepting", () => {
  const s = { ...base, deadlineKind: "varies" as const, deadline: null };
  assert.equal(getStatus(s, now), "varies");
  assert.equal(isAcceptingNow(s, now), false);
});
