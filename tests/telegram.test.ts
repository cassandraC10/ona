import { test } from "node:test";
import assert from "node:assert/strict";

import { scholarships, type Scholarship } from "../src/data/scholarships.ts";
import {
  closingSoon,
  dueReminders,
  esc,
  filterLabel,
  findScholarships,
  isMondayInLagos,
  matchesFilter,
  parseCommand,
  parseFilter,
  reminderMessage,
} from "../src/lib/telegram/bot.ts";

const now = new Date("2026-11-26T08:00:00Z"); // Thursday, 9 am in Lagos
const base = scholarships.find((s) => s.id === "chevening")!;
const make = (over: Partial<Scholarship>): Scholarship => ({ ...base, id: "x", ...over });

test("commands: name, @bot suffix and argument", () => {
  assert.deepEqual(parseCommand("/start chevening"), { cmd: "start", arg: "chevening" });
  assert.deepEqual(parseCommand("/subscribe@ona_scholarships_bot UK masters"), { cmd: "subscribe", arg: "UK masters" });
  assert.deepEqual(parseCommand("/LIST"), { cmd: "list", arg: "" });
  assert.equal(parseCommand("hello"), null);
});

test("filters: level and countries from everyday words", () => {
  assert.deepEqual(parseFilter("UK master's"), { level: "Master's", countries: ["United Kingdom"] });
  assert.deepEqual(parseFilter("phd in germany"), { level: "PhD", countries: ["Germany"] });
  assert.deepEqual(parseFilter("USA undergraduate"), { level: "Undergraduate", countries: ["United States"] });
  assert.deepEqual(parseFilter("masters"), { level: "Master's" });
  assert.equal(parseFilter("chevening"), null);
  assert.ok(parseFilter("Europe")!.countries!.includes("Netherlands"));
});

test("filter labels read naturally", () => {
  assert.equal(filterLabel({ level: "Master's", countries: ["United Kingdom"] }), "UK master's");
  assert.equal(filterLabel({ level: "PhD" }), "PhD");
  assert.equal(filterLabel(parseFilter("europe masters")!), "Europe master's");
});

test("matchesFilter uses levels and destination countries ('anywhere' always matches)", () => {
  const uk = scholarships.find((s) => s.id === "chevening")!;
  assert.ok(matchesFilter(uk, { level: "Master's", countries: ["United Kingdom"] }));
  assert.ok(!matchesFilter(uk, { countries: ["Germany"] }));
  assert.ok(!matchesFilter(uk, { level: "PhD" }));
  const worldwide = scholarships.find((s) => s.countries?.includes("anywhere"))!;
  assert.ok(matchesFilter(worldwide, { countries: ["Japan"] }));
});

test("findScholarships: exact id first, then name search", () => {
  assert.deepEqual(findScholarships("chevening", scholarships).map((s) => s.id), ["chevening"]);
  assert.ok(findScholarships("commonwealth", scholarships).length > 1);
  assert.deepEqual(findScholarships("   ", scholarships), []);
});

test("reminders go out exactly 30, 7 and 1 days before a confirmed deadline", () => {
  const all = [
    make({ id: "d30", deadlineKind: "fixed", deadline: "2026-12-26" }),
    make({ id: "d7", deadlineKind: "fixed", deadline: "2026-12-03" }),
    make({ id: "d1", deadlineKind: "fixed", deadline: "2026-11-27" }),
    make({ id: "d5", deadlineKind: "fixed", deadline: "2026-12-01" }),
    make({ id: "expected7", deadlineKind: "expected", deadline: "2026-12-03" }),
    make({ id: "closed", deadlineKind: "closed", deadline: "2026-11-27" }),
  ];
  assert.deepEqual(
    dueReminders(all, now).map((r) => [r.s.id, r.days]),
    [
      ["d30", 30],
      ["d7", 7],
      ["d1", 1],
    ],
  );
});

test("the digest lists confirmed deadlines in the next 30 days, soonest first, never 'expected' ones", () => {
  const list = closingSoon(scholarships, now);
  for (let i = 1; i < list.length; i++) assert.ok(list[i - 1].deadline! <= list[i].deadline!);
  for (const s of list) assert.notEqual(s.deadlineKind, "expected");
});

test("Monday is judged in Lagos time", () => {
  assert.equal(isMondayInLagos(new Date("2026-11-30T06:00:00Z")), true);
  assert.equal(isMondayInLagos(new Date("2026-11-29T23:30:00Z")), true); // 00:30 Monday in Lagos
  assert.equal(isMondayInLagos(now), false);
});

test("messages escape HTML from our data", () => {
  assert.equal(esc("A & B <c>"), "A &amp; B &lt;c&gt;");
  const msg = reminderMessage(make({ name: "R&D <Award>", deadlineKind: "fixed", deadline: "2026-12-03" }), 7, "https://x.test");
  assert.ok(msg.includes("R&amp;D &lt;Award&gt;"));
  assert.ok(msg.includes("closes in 7 days"));
});

test("every scholarship id works as a Telegram deep-link payload (A-Z, a-z, 0-9, _ and -, up to 64)", () => {
  for (const s of scholarships) assert.match(s.id, /^[A-Za-z0-9_-]{1,64}$/, s.id);
});
