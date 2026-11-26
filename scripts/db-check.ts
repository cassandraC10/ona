/**
 * npm run db:check: compare the database with the TS seed files and list
 * every scholarship that differs. Read-only; it changes nothing.
 * Run it before any `db:seed -- --force` to see what that would overwrite.
 */
import { isDeepStrictEqual } from "node:util";

import { scholarships as seed } from "../src/data/scholarships.ts";
import { expectedFromSeed, fromRow } from "../src/db/mappers.ts";
import { scholarships } from "../src/db/schema.ts";

process.loadEnvFile?.(".env.local");
const { db } = await import("../src/db/client.ts");
if (!db) {
  console.error("DATABASE_URL is not set (put it in .env.local).");
  process.exit(1);
}

const rows = new Map((await db.select().from(scholarships)).map((r) => [r.id, r]));
let differ = 0;
let missing = 0;
for (const s of seed) {
  const row = rows.get(s.id);
  rows.delete(s.id);
  if (!row) {
    console.log(`MISSING from database: ${s.id}`);
    missing++;
    continue;
  }
  const expected: Record<string, unknown> = { ...expectedFromSeed(s) };
  const actual: Record<string, unknown> = { ...fromRow(row) };
  const changed = Object.keys({ ...expected, ...actual }).filter(
    // Compare values, not text: Postgres stores jsonb keys in its own order.
    (k) => !isDeepStrictEqual(expected[k], actual[k]),
  );
  if (changed.length) {
    console.log(`DIFFERS: ${s.id} (${changed.join(", ")})`);
    differ++;
  }
}
for (const id of rows.keys()) console.log(`ONLY in database: ${id}`);
console.log(
  `${seed.length} in TS files: ${seed.length - differ - missing} match, ${differ} differ, ` +
    `${missing} missing. ${rows.size} only in the database.`,
);
