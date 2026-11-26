import {
  bigint,
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import type { EligibilityRules } from "../data/eligibility-rules.ts";
import type { TelegramFilter } from "../lib/telegram/bot.ts";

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
    /** Specifics per requirement, same order as `requirements`; [] where the page gives none */
    requirementDetails: jsonb("requirement_details").$type<string[][]>(),
    /** Date the official page was read for the requirements */
    requirementsChecked: date("requirements_checked"),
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

// ───────── Telegram bot ─────────

/** A Telegram chat that has started the bot. Deleting it removes its subscriptions. */
export const telegramChats = pgTable("telegram_chats", {
  chatId: bigint("chat_id", { mode: "number" }).primaryKey(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** One scholarship, or a filter such as { level: "Master's", countries: ["United Kingdom"] }. */
export const telegramSubscriptions = pgTable(
  "telegram_subscriptions",
  {
    id: serial("id").primaryKey(),
    chatId: bigint("chat_id", { mode: "number" })
      .notNull()
      .references(() => telegramChats.chatId, { onDelete: "cascade" }),
    scholarshipId: text("scholarship_id").references(() => scholarships.id, { onDelete: "cascade" }),
    filter: jsonb("filter").$type<TelegramFilter>(),
    /** What the person sees in /list, e.g. "Chevening Scholarships" or "UK master's" */
    label: text("label").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("telegram_subscriptions_chat_label").on(t.chatId, t.label)],
);

/** Every reminder or digest already sent, so nothing goes out twice. */
export const telegramSent = pgTable(
  "telegram_sent",
  {
    chatId: bigint("chat_id", { mode: "number" })
      .notNull()
      .references(() => telegramChats.chatId, { onDelete: "cascade" }),
    /** e.g. "chevening:2027-10-06:7" or "digest:2026-11-30" */
    key: text("key").notNull(),
    sentAt: timestamp("sent_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.chatId, t.key] })],
);

// ───────── Sign-in (Better Auth's tables; field names must match its schema) ─────────

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (t) => [index("session_user_id_idx").on(t.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("account_user_id_idx").on(t.userId)],
);

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Sign-in rate limits live in the database: serverless functions forget anything in memory. */
export const rateLimit = pgTable("rate_limit", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  lastRequest: bigint("last_request", { mode: "number" }).notNull(),
});

/** Ọ̀nà's own profile data, separate from the sign-in tables. Deleted with the user. */
export const profiles = pgTable("profiles", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  /** Country of citizenship (a nationality option from the matcher) */
  country: text("country"),
  /** The level they want to study next */
  level: text("level"),
  /** A field of study value from subjects.ts, or "any" */
  field: text("field"),
  targetCountries: text("target_countries").array().notNull().default([]),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

/** A signed-in person's saved scholarships ("My list"). Deleted with the user. */
export const savedScholarships = pgTable(
  "saved_scholarships",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    scholarshipId: text("scholarship_id")
      .notNull()
      .references(() => scholarships.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.scholarshipId] })],
);

// ───────── Daily source check (flags only; never changes a scholarship) ─────────

/** The last check of each official page. */
export const sourceChecks = pgTable("source_checks", {
  scholarshipId: text("scholarship_id")
    .primaryKey()
    .references(() => scholarships.id, { onDelete: "cascade" }),
  checkedAt: timestamp("checked_at", { withTimezone: true }).notNull(),
  httpStatus: integer("http_status"),
  /** Dates found on the page last time (null until a page has been read) */
  dates: text("dates").array(),
  /** Failed checks in a row (blocked, timeout, server error) */
  failCount: integer("fail_count").notNull().default(0),
});

/** Something for Skye to review in /admin. */
export const sourceFlags = pgTable(
  "source_flags",
  {
    id: serial("id").primaryKey(),
    scholarshipId: text("scholarship_id")
      .notNull()
      .references(() => scholarships.id, { onDelete: "cascade" }),
    /** "dates-changed" | "dead-link" | "unreachable" */
    kind: text("kind").notNull(),
    detail: text("detail").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    dismissedAt: timestamp("dismissed_at", { withTimezone: true }),
  },
  (t) => [index("source_flags_open_idx").on(t.dismissedAt)],
);

export type ScholarshipRow = typeof scholarships.$inferSelect;
export type NewScholarshipRow = typeof scholarships.$inferInsert;
export type ReminderSignupRow = typeof reminderSignups.$inferSelect;
