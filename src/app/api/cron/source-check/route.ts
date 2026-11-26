import { isCronRequest, stopAtFromNow } from "@/lib/cron";
import { runSourceCheck } from "@/lib/source-check-server";

/** Called hourly by netlify/functions/source-check.mts. Flags only; never publishes. */
export async function POST(request: Request) {
  if (!isCronRequest(request)) return new Response(null, { status: 401 });
  const result = await runSourceCheck(stopAtFromNow());
  console.log("[ona] source check:", JSON.stringify(result));
  return Response.json(result);
}
