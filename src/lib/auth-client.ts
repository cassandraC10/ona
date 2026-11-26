"use client";

import { createAuthClient } from "better-auth/react";

/** Browser side of sign-in. Talks to /api/auth on the same site. */
export const authClient = createAuthClient();
