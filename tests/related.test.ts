import { test } from "node:test";
import assert from "node:assert/strict";

import { scholarships, type Scholarship } from "../src/data/scholarships.ts";
import { pickRelated } from "../src/lib/related.ts";
import { getStatus, urgency } from "../src/lib/status.ts";

const now = new Date("2026-11-26T12:00:00Z");
const base = scholarships[0];
const make = (id: string, over: Partial<Scholarship>): Scholarship => ({ ...base, id, ...over });

test("never picks closed scholarships, or the scholarship itself", () => {
  for (const s of scholarships) {
    const picked = pickRelated(s, scholarships, now);
    assert.ok(picked.length <= 3);
    for (const o of picked) {
      assert.notEqual(o.id, s.id);
      assert.notEqual(getStatus(o, now), "closed", `${o.id} is closed`);
    }
  }
});

test("prefers the same level, soonest-closing first, then falls back to anything open", () => {
  const me = make("me", { levels: ["PhD"] });
  const all = [
    me,
    make("masters-soon", { levels: ["Master's"], deadlineKind: "fixed", deadline: "2026-12-01" }),
    make("phd-later", { levels: ["PhD"], deadlineKind: "fixed", deadline: "2027-03-01" }),
    make("phd-sooner", { levels: ["PhD"], deadlineKind: "fixed", deadline: "2027-01-10" }),
    make("phd-closed", { levels: ["PhD"], deadlineKind: "closed", deadline: "2026-10-01" }),
  ];
  assert.deepEqual(
    pickRelated(me, all, now).map((s) => s.id),
    ["phd-sooner", "phd-later", "masters-soon"],
  );
});

test("results within each group are in urgency order", () => {
  const picked = pickRelated(scholarships[0], scholarships, now, 10);
  const levels = scholarships[0].levels;
  const same = picked.filter((o) => o.levels.some((l) => levels.includes(l)));
  for (let i = 1; i < same.length; i++) {
    assert.ok(urgency(same[i - 1], now) <= urgency(same[i], now));
  }
});
