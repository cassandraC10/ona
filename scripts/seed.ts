/**
 * Seed the scholarships table from the TS files in src/data/.
 *
 *   npm run db:seed            adds scholarships that aren't in the database yet,
 *                              and fills in empty columns (requirements and their
 *                              details, rules, countries); never overwrites
 *   npm run db:seed -- --force also OVERWRITES existing rows with the TS version
 *                              (this would undo edits made in the admin screen)
 *   npm run db:seed -- --force --only <id>
 *                              overwrites just that one scholarship
 *
 * Run `npm run db:check` first to see what --force would change.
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
const onlyAt = process.argv.indexOf("--only");
const only = onlyAt > -1 ? process.argv[onlyAt + 1] : undefined;
const chosen = only ? seed.filter((s) => s.id === only) : seed;
if (only && chosen.length === 0) {
  console.error(`No scholarship with id "${only}" in src/data/.`);
  process.exit(1);
}
const rows = chosen.map(toRow);

const before = await db.$count(scholarships);
const insert = () => db.insert(scholarships).values(rows);
const written = force
  ? await insert()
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
  : await insert().onConflictDoNothing({ target: scholarships.id }).returning({ id: scholarships.id });

// Safe backfill for columns added after the first seed: only fills empty
// values, never changes anything already in the database.
const filled = force
  ? []
  : await insert()
      .onConflictDoUpdate({
        target: scholarships.id,
        set: {
          requirements: sql`coalesce(${scholarships.requirements}, excluded.requirements)`,
          rules: sql`coalesce(${scholarships.rules}, excluded.rules)`,
          countries: sql`coalesce(${scholarships.countries}, excluded.countries)`,
          requirementDetails: sql`coalesce(${scholarships.requirementDetails}, excluded.requirement_details)`,
          requirementsChecked: sql`coalesce(${scholarships.requirementsChecked}, excluded.requirements_checked)`,
        },
        setWhere: sql`(${scholarships.requirements} is null and excluded.requirements is not null)
          or ${scholarships.rules} is null or ${scholarships.countries} is null
          or ${scholarships.requirementDetails} is null`,
      })
      .returning({ id: scholarships.id });
const after = await db.$count(scholarships);

console.log(
  force
    ? `Wrote ${written.length} scholarship(s) (new or overwritten): ${written.map((w) => w.id).join(", ")}. Table now has ${after}.`
    : `Added ${written.length} new scholarships; ${chosen.length - written.length} were already there and left alone. ` +
        `Filled empty columns on ${filled.length}. Table now has ${after} (was ${before}).`,
);
