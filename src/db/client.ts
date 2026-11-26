import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema.ts";

/**
 * Database client. Uses Neon's HTTP driver, which suits Netlify's serverless
 * functions (no long-lived connection to keep open).
 *
 * Returns null when DATABASE_URL isn't set, so callers can fall back to the
 * TS seed files in local development.
 */
const url = process.env.DATABASE_URL;

export const db = url ? drizzle(neon(url), { schema }) : null;
