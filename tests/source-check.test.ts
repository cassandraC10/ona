import { test } from "node:test";
import assert from "node:assert/strict";

import { classify, diffDates, extractDates, flagFor, htmlToText, UNREACHABLE_AFTER } from "../src/lib/source-check.ts";

const now = new Date("2026-11-26T12:00:00Z");

test("reads dates in the common written formats", () => {
  const html = `<p>Applications close on <b>6 October 2026</b>.</p>
    <p>Deadline: October 15, 2026 at noon. Interviews 3rd of March 2027.</p>
    <time datetime="2027-01-15">15 Jan 2027</time> and 1 Sept. 2027`;
  assert.deepEqual(extractDates(html, now), ["2026-10-06", "2026-10-15", "2027-01-15", "2027-03-03", "2027-09-01"]);
});

test("ignores scripts, impossible dates, numeric dates and years far from now", () => {
  const html = `<script>var d = "1 January 2027";</script>
    <p>31 February 2027, 06/10/2026, © 1998 and 12 May 2019, 4 July 2031</p>`;
  assert.deepEqual(extractDates(html, now), []);
});

test("htmlToText drops tags and styles", () => {
  assert.equal(htmlToText("<style>p{}</style><p>Hi&nbsp;there</p>").trim(), "Hi there");
});

test("diffDates lists added and removed dates", () => {
  assert.deepEqual(diffDates(["2026-10-06"], ["2026-10-06", "2027-10-05"]), { added: ["2027-10-05"], removed: [] });
});

test("404 and 410 are dead; blocked and server errors only count as failures", () => {
  assert.equal(classify(404), "dead");
  assert.equal(classify(410), "dead");
  assert.equal(classify(200), "ok");
  assert.equal(classify(403), "failed");
  assert.equal(classify(503), "failed");
  assert.equal(classify(null, "getaddrinfo ENOTFOUND example.invalid"), "dead");
  assert.equal(classify(null, "timeout"), "failed");
});

test("first look sets a baseline and flags nothing", () => {
  assert.equal(flagFor({ kind: "ok", dates: ["2026-10-06"] }, null, 0, "2026-10-06"), null);
});

test("unchanged dates flag nothing; changed dates flag with details", () => {
  assert.equal(flagFor({ kind: "ok", dates: ["2026-10-06"] }, ["2026-10-06"], 0, "2026-10-06"), null);
  const flag = flagFor({ kind: "ok", dates: ["2027-10-05"] }, ["2026-10-06"], 0, "2026-10-06");
  assert.equal(flag?.kind, "dates-changed");
  assert.match(flag!.detail, /New dates on the page: 5 Oct 2027/);
  assert.match(flag!.detail, /No longer on the page: 6 Oct 2026/);
  assert.match(flag!.detail, /Our deadline \(6 Oct 2026\) isn't on the page now/);
});

test("dead links flag at once; unreachable pages only after repeated failures", () => {
  assert.equal(flagFor({ kind: "dead", status: 404 }, null, 0, null)?.kind, "dead-link");
  assert.equal(flagFor({ kind: "failed", reason: "403" }, null, UNREACHABLE_AFTER - 1, null), null);
  assert.equal(flagFor({ kind: "failed", reason: "403" }, null, UNREACHABLE_AFTER, null)?.kind, "unreachable");
});
