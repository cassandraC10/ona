import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import type { EligibilityRules } from "../data/eligibility-rules.ts";

/**
 * Ọ̀nà database tables (Neon Postgres, managed with Drizzle).
 *
 * The TS files in src/data/ stay the seed source. These enums must match the
 * types in src/data/scholarships.ts; Postgres rejects anything else.
 */

export const regionEnum = pgEnum("region", [
  "UK",
  "Europe",
  "Africa",
  "Asia",
  "North America",
  "Oceania",
  "Multiple",
  "Nigeria",
]);
export const levelEnum = pgEnum("level", ["Undergraduate", "Master's", "PhD"]);
export const fundingEnum = pgEnum("funding", ["Full", "Partial"]);
export const deadlineKindEnum = pgEnum("deadline_kind", ["fixed", "varies", "expected", "closed"]);

export const scholarships = pgTable(
  "scholarships",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    provider: text("provider").notNull(),
    region: regionEnum("region").notNull(),
    destination: text("destination").notNull(),
    levels: levelEnum("levels").array().notNull(),
    funding: fundingEnum("funding").notNull(),
    /** Next relevant closing date, if known */
    deadline: date("deadline"),
    /** Date the window opens, if it is in the future */
    opens: date("opens"),
    deadlineKind: deadlineKindEnum("deadline_kind").notNull(),
    deadlineNote: text("deadline_note").notNull(),
    nextRound: text("next_round"),
    summary: text("summary").notNull(),
    covers: text("covers").array().notNull(),
    eligibility: text("eligibility").array().notNull(),
    howToApply: text("how_to_apply").array().notNull(),
    /** Documents to submit; null where the official page doesn't list them */
    requirements: text("requirements").array(),
    fields: text("fields").notNull(),
    /** Field-of-study tags (values from src/data/subjects.ts), or ["any"] */
    subjects: text("subjects").array().notNull(),
    openToNigerians: boolean("open_to_nigerians").notNull(),
    /** Matcher rules, each quoting an eligibility line; {} when none. Null = not filled yet. */
    rules: jsonb("rules").$type<EligibilityRules>(),
    /** Destination countries for the matcher, or ["anywhere"]. Null = not filled yet. */
    countries: text("countries").array(),
    officialUrl: text("official_url").notNull(),
    /** Date this entry was last checked against the official page */
    lastChecked: date("last_checked").notNull(),
    /** Drafts and flagged changes stay hidden until Skye publishes them */
    published: boolean("published").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index("scholarships_deadline_idx").on(t.deadline)],
);

/** Beta reminder sign-ups. Filled in step 5 from the Netlify Forms export. */
export const reminderSignups = pgTable(
  "reminder_signups",
  {
    id: serial("id").primaryKey(),
    email: text("email").notNull(),
    level: text("level"),
    /** As the form sent it: a scholarship id, or "weekly-digest" */
    scholarship: text("scholarship"),
    /** Where the sign-up came from, e.g. "home" or "scholarship-page" */
    source: text("source"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("reminder_signups_email_idx").on(t.email)],
);

/** One row per day (UTC): how many AI ranking calls were made, for the daily cap. */
export const aiUsage = pgTable("ai_usage", {
  day: date("day").primaryKey(),
  calls: integer("calls").notNull().default(0),
});

export type ScholarshipRow = typeof scholarships.$inferSelect;
export type NewScholarshipRow = typeof scholarships.$inferInsert;
export type ReminderSignupRow = typeof reminderSignups.$inferSelect;
