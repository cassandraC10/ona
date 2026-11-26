import { handleUpdate, isValidSecret, telegramEnabled } from "@/lib/telegram/server";

/**
 * Telegram sends every message for @ona_scholarships_bot here. Requests
 * without the secret header (set when the webhook is registered) are refused.
 * The reply goes back in the response body, so there's no second request.
 */
export async function POST(request: Request) {
  if (!telegramEnabled()) return new Response(null, { status: 404 });
  if (!isValidSecret(request.headers.get("x-telegram-bot-api-secret-token"))) {
    return new Response(null, { status: 401 });
  }
  try {
    const reply = await handleUpdate(await request.json());
    return reply ? Response.json(reply) : new Response(null, { status: 200 });
  } catch (error) {
    console.error("[ona] telegram webhook failed:", error);
    // 200 so Telegram doesn't keep retrying a message we can't handle.
    return new Response(null, { status: 200 });
  }
}
