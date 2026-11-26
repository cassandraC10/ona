CREATE TYPE "public"."deadline_kind" AS ENUM('fixed', 'varies', 'expected', 'closed');--> statement-breakpoint
CREATE TYPE "public"."funding" AS ENUM('Full', 'Partial');--> statement-breakpoint
CREATE TYPE "public"."level" AS ENUM('Undergraduate', 'Master''s', 'PhD');--> statement-breakpoint
CREATE TYPE "public"."region" AS ENUM('UK', 'Europe', 'Africa', 'Asia', 'North America', 'Oceania', 'Multiple', 'Nigeria');--> statement-breakpoint
CREATE TABLE "reminder_signups" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"level" text,
	"scholarship" text,
	"source" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "scholarships" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"provider" text NOT NULL,
	"region" "region" NOT NULL,
	"destination" text NOT NULL,
	"levels" "level"[] NOT NULL,
	"funding" "funding" NOT NULL,
	"deadline" date,
	"opens" date,
	"deadline_kind" "deadline_kind" NOT NULL,
	"deadline_note" text NOT NULL,
	"next_round" text,
	"summary" text NOT NULL,
	"covers" text[] NOT NULL,
	"eligibility" text[] NOT NULL,
	"how_to_apply" text[] NOT NULL,
	"fields" text NOT NULL,
	"subjects" text[] NOT NULL,
	"open_to_nigerians" boolean NOT NULL,
	"official_url" text NOT NULL,
	"last_checked" date NOT NULL,
	"published" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "reminder_signups_email_idx" ON "reminder_signups" USING btree ("email");--> statement-breakpoint
CREATE INDEX "scholarships_deadline_idx" ON "scholarships" USING btree ("deadline");