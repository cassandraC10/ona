import "server-only";

import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";

import { db } from "@/db/client";
import * as schema from "@/db/schema";
import { SITE_URL } from "@/lib/site";

/**
 * Sign-in is on only when the database and all three auth env vars are set.
 * Until then: no account button, /sign-in says it's not available yet, and
 * /api/auth answers 404.
 */
export const authEnabled = () =>
  Boolean(db && process.env.AUTH_SECRET && process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);

const baseURL = process.env.NODE_ENV === "development" ? "http://localhost:3000" : SITE_URL;

function createAuth() {
  return betterAuth({
    baseURL,
    secret: process.env.AUTH_SECRET,
    // The adapter needs a database; when there is none, authEnabled() is false and nothing calls auth.
    database: drizzleAdapter(db!, {
      provider: "pg",
      schema: {
        user: schema.user,
        session: schema.session,
        account: schema.account,
        verification: schema.verification,
        rateLimit: schema.rateLimit,
      },
    }),
    socialProviders: {
      google: {
        clientId: process.env.AUTH_GOOGLE_ID ?? "",
        clientSecret: process.env.AUTH_GOOGLE_SECRET ?? "",
        prompt: "select_account",
      },
    },
    user: { deleteUser: { enabled: true } },
    session: {
      // A short-lived signed cookie, so most page loads don't ask the database.
      cookieCache: { enabled: true, maxAge: 5 * 60 },
    },
    rateLimit: { enabled: true, storage: "database" },
    // nextCookies must be last: it lets server actions set the sign-in cookies.
    plugins: [nextCookies()],
  });
}

let instance: ReturnType<typeof createAuth> | undefined;

/** The auth instance, created on first use (only ever called when authEnabled() is true). */
export function getAuth() {
  instance ??= createAuth();
  return instance;
}
