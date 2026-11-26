import { isCronRequest, stopAtFromNow } from "@/lib/cron";
import { runTelegramReminders } from "@/lib/telegram/server";

/** Called by netlify/functions/reminders.mts each morning. */
export async function POST(request: Request) {
  if (!isCronRequest(request)) return new Response(null, { status: 401 });
  const telegram = await runTelegramReminders(stopAtFromNow());
  console.log("[ona] reminders:", JSON.stringify(telegram));
  return Response.json({ telegram });
}
