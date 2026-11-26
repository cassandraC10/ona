import { toNextJsHandler } from "better-auth/next-js";

import { authEnabled, getAuth } from "@/lib/auth";

const off = () => new Response(null, { status: 404 });

export const GET = (request: Request) => (authEnabled() ? toNextJsHandler(getAuth()).GET(request) : off());
export const POST = (request: Request) => (authEnabled() ? toNextJsHandler(getAuth()).POST(request) : off());
