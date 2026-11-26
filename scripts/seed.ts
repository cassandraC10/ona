/**
 * Seed the scholarships table from the TS files in src/data/.
 *
 *   npm run db:seed            adds scholarships that aren't in the database yet
 *   npm run db:seed -- --force also OVERWRITES existing rows with the TS version
 *                              (this would undo edits made in the admin screen)
 */
import { sql } from "drizzle-orm";
import { scholarships as seed } from "../src/data/scholarships.ts";
import { toRow } from "../src/db/mappers.ts";
import { scholarships } from "../src/db/schema.ts";

process.loadEnvFile?.(".env.local");
const { db } = await import("../src/db/client.ts");
if (!db) {
  console.error("DATABASE_URL is not set (put it in .env.local).");
  process.exit(1);
}

const force = process.argv.includes("--force");
const rows = seed.map(toRow);

const before = await db.$count(scholarships);
const insert = db.insert(scholarships).values(rows);
const written = force
  ? await insert
      .onConflictDoUpdate({
        target: scholarships.id,
        set: Object.fromEntries(
          Object.keys(rows[0])
            .filter((k) => k !== "id")
            .map((k) => {
              const col = scholarships[k as keyof typeof scholarships.$inferInsert];
              return [k, sql.raw(`excluded."${col.name}"`)];
            }),
        ),
      })
      .returning({ id: scholarships.id })
  : await insert.onConflictDoNothing({ target: scholarships.id }).returning({ id: scholarships.id });
const after = await db.$count(scholarships);

console.log(
  force
    ? `Wrote ${written.length} scholarships (new and overwritten). Table now has ${after}.`
    : `Added ${written.length} new scholarships; ${seed.length - written.length} were already there and left alone. Table now has ${after} (was ${before}).`,
);
