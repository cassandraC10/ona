import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { and, eq, inArray } from "drizzle-orm";

import { db } from "@/db/client";
import { telegramChats, telegramSent, telegramSubscriptions } from "@/db/schema";
import type { Scholarship } from "@/data/scholarships";
import { getScholarships } from "@/lib/scholarships";
import { SITE_URL } from "@/lib/site";
import {
  HELP,
  MAX_SUBSCRIPTIONS,
  closingSoon,
  digestMessage,
  dueReminders,
  esc,
  filterLabel,
  findScholarships,
  isMondayInLagos,
  matchesFilter,
  parseCommand,
  parseFilter,
  reminderMessage,
  type TelegramFilter,
} from "@/lib/telegram/bot";
import { todayKey } from "@/lib/status";

const token = () => process.env.TELEGRAM_BOT_TOKEN;
export const telegramEnabled = () => Boolean(token() && db);

/**
 * The webhook's secret header value, derived from the bot token so there's
 * no extra env var. scripts/telegram-webhook.ts computes the same value.
 */
export function webhookSecret(botToken: string): string {
  return createHmac("sha256", botToken).update("ona-telegram-webhook").digest("hex");
}

export function isValidSecret(header: string | null): boolean {
  const t = token();
  if (!t || !header) return false;
  const expected = Buffer.from(webhookSecret(t));
  const given = Buffer.from(header);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/** A reply Telegram sends for us when we return it as the webhook response. */
export type WebhookReply = {
  method: "sendMessage";
  chat_id: number;
  text: string;
  parse_mode: "HTML";
  link_preview_options: { is_disabled: true };
};
const reply = (chatId: number, text: string): WebhookReply => ({
  method: "sendMessage",
  chat_id: chatId,
  text,
  parse_mode: "HTML",
  link_preview_options: { is_disabled: true },
});

type Update = { message?: { chat?: { id?: number; type?: string }; text?: string } };

export async function handleUpdate(update: Update): Promise<WebhookReply | null> {
  const chatId = update.message?.chat?.id;
  const text = update.message?.text;
  if (!db || typeof chatId !== "number" || typeof text !== "string") return null;

  const command = parseCommand(text);
  if (!command) return reply(chatId, HELP);
  const all = await getScholarships();

  switch (command.cmd) {
    case "start": {
      await db.insert(telegramChats).values({ chatId }).onConflictDoNothing();
      // Deep link from a scholarship page: t.me/<bot>?start=<scholarship id>
      const s = command.arg ? all.find((x) => x.id === command.arg) : undefined;
      if (s) return reply(chatId, await subscribe(chatId, { scholarship: s }));
      return reply(chatId, `Welcome to Ọ̀nà 👋\n\n${HELP}`);
    }
    case "subscribe": {
      await db.insert(telegramChats).values({ chatId }).onConflictDoNothing();
      if (!command.arg) return reply(chatId, HELP);
      const found = findScholarships(command.arg, all);
      if (found.length === 1) return reply(chatId, await subscribe(chatId, { scholarship: found[0] }));
      const filter = parseFilter(command.arg);
      if (filter) return reply(chatId, await subscribe(chatId, { filter }));
      if (found.length > 1) {
        const options = found.map((s) => `• ${esc(s.name)}: <code>/subscribe ${s.id}</code>`).join("\n");
        return reply(chatId, `Which one?\n${options}`);
      }
      return reply(chatId, `I couldn't find "${esc(command.arg)}".\n\n${HELP}`);
    }
    case "list": {
      const subs = await listSubscriptions(chatId);
      if (subs.length === 0) return reply(chatId, `You're not following anything yet.\n\n${HELP}`);
      const lines = subs.map((s, i) => `${i + 1}. ${esc(s.label)}`).join("\n");
      return reply(chatId, `<b>You follow</b>\n${lines}\n\nStop one with /stop and its number.`);
    }
    case "stop": {
      if (!command.arg) {
        // Stop everything and forget this chat (and its history).
        await db.delete(telegramChats).where(eq(telegramChats.chatId, chatId));
        return reply(chatId, "Done. You won't get any more messages. Send /start any time to come back.");
      }
      const n = Number.parseInt(command.arg, 10);
      const subs = await listSubscriptions(chatId);
      const sub = Number.isInteger(n) ? subs[n - 1] : undefined;
      if (!sub) return reply(chatId, "Send /list to see the numbers, then /stop and a number, e.g. /stop 2.");
      await db.delete(telegramSubscriptions).where(eq(telegramSubscriptions.id, sub.id));
      return reply(chatId, `Stopped: ${esc(sub.label)}.`);
    }
    default:
      return reply(chatId, HELP);
  }
}

async function listSubscriptions(chatId: number) {
  return db!
    .select()
    .from(telegramSubscriptions)
    .where(eq(telegramSubscriptions.chatId, chatId))
    .orderBy(telegramSubscriptions.id);
}

async function subscribe(
  chatId: number,
  what: { scholarship: Scholarship } | { filter: TelegramFilter },
): Promise<string> {
  const subs = await listSubscriptions(chatId);
  if (subs.length >= MAX_SUBSCRIPTIONS) {
    return `You follow ${MAX_SUBSCRIPTIONS} things already. Use /list and /stop to make room.`;
  }
  const label = "scholarship" in what ? what.scholarship.name : filterLabel(what.filter);
  await db!
    .insert(telegramSubscriptions)
    .values({
      chatId,
      label,
      ...("scholarship" in what ? { scholarshipId: what.scholarship.id } : { filter: what.filter }),
    })
    .onConflictDoNothing();
  const extra =
    "scholarship" in what && what.scholarship.deadlineKind === "closed"
      ? "\n\nIt's closed right now. I'll remind you once a new deadline is confirmed."
      : "";
  return `✅ Following <b>${esc(label)}</b>. I'll message you 30, 7 and 1 days before deadlines, plus a list every Monday.${extra}\n\n/list to see everything you follow.`;
}

// ───────── Sending (reminders and digest) ─────────

/** Send one message. "blocked" means the person blocked the bot or deleted the chat. */
async function send(chatId: number, html: string): Promise<"ok" | "blocked" | "failed"> {
  try {
    const res = await fetch(`https://api.telegram.org/bot${token()}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: html, parse_mode: "HTML", link_preview_options: { is_disabled: true } }),
      signal: AbortSignal.timeout(5_000),
    });
    if (res.ok) return "ok";
    if (res.status === 403) return "blocked";
    // A 400 is usually our mistake (formatting); only "chat not found" means the chat is gone.
    const body = (await res.json().catch(() => ({}))) as { description?: string };
    if (res.status === 400 && /chat not found/i.test(body.description ?? "")) return "blocked";
    console.error(`[ona] telegram send failed: ${res.status} ${body.description ?? ""}`);
    return "failed";
  } catch {
    return "failed";
  }
}

/**
 * Send today's reminders (30, 7 and 1 days before) and, on Mondays, the digest.
 * Safe to run several times a day: each message is recorded in telegram_sent
 * before it goes out, so nothing is sent twice. Stops at `stopAt` (ms) to
 * stay inside the function time limit; the next run picks up the rest.
 */
export async function runTelegramReminders(stopAt: number): Promise<{ sent: number; skipped: number; left: number }> {
  if (!telegramEnabled()) return { sent: 0, skipped: 0, left: 0 };
  const now = new Date();
  const all = await getScholarships();
  const subs = await db!.select().from(telegramSubscriptions);
  const byChat = new Map<number, typeof subs>();
  for (const s of subs) byChat.set(s.chatId, [...(byChat.get(s.chatId) ?? []), s]);

  const follows = (chatSubs: typeof subs, s: Scholarship) =>
    chatSubs.some((x) => x.scholarshipId === s.id || (x.filter && matchesFilter(s, x.filter)));

  // Everything that should go out today, per chat.
  const due = dueReminders(all, now);
  const soon = isMondayInLagos(now) ? closingSoon(all, now) : [];
  const queue: { chatId: number; key: string; html: string }[] = [];
  for (const [chatId, chatSubs] of byChat) {
    for (const { s, days } of due) {
      if (follows(chatSubs, s)) {
        queue.push({ chatId, key: `${s.id}:${s.deadline}:${days}`, html: reminderMessage(s, days, SITE_URL) });
      }
    }
    const digest = soon.filter((s) => follows(chatSubs, s));
    if (digest.length) {
      queue.push({ chatId, key: `digest:${todayKey(now)}`, html: digestMessage(digest, SITE_URL, now) });
    }
  }

  let sent = 0;
  let skipped = 0;
  const blocked = new Set<number>();
  // Telegram allows about 30 messages a second; send in small parallel batches.
  for (let i = 0; i < queue.length; i += 20) {
    if (Date.now() > stopAt) return { sent, skipped, left: queue.length - i };
    const batch = queue.slice(i, i + 20).filter((m) => !blocked.has(m.chatId));
    await Promise.all(
      batch.map(async (m) => {
        // Claim the message first; if it was already sent (by an earlier run), skip it.
        const claimed = await db!
          .insert(telegramSent)
          .values({ chatId: m.chatId, key: m.key })
          .onConflictDoNothing()
          .returning({ key: telegramSent.key });
        if (claimed.length === 0) return void skipped++;
        const result = await send(m.chatId, m.html);
        if (result === "ok") return void sent++;
        // Not delivered: release the claim so a later run can retry, or forget a blocked chat.
        await db!.delete(telegramSent).where(and(eq(telegramSent.chatId, m.chatId), eq(telegramSent.key, m.key)));
        if (result === "blocked") blocked.add(m.chatId);
      }),
    );
  }
  if (blocked.size) await db!.delete(telegramChats).where(inArray(telegramChats.chatId, [...blocked]));
  return { sent, skipped, left: 0 };
}
