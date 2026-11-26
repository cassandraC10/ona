/**
 * npm run telegram:webhook
 *
 * Points @ona_scholarships_bot at the live site, protected by the secret
 * header, and sets the command menu. Run it once after TELEGRAM_BOT_TOKEN is
 * in .env.local and in Netlify (and the site has redeployed).
 */
import { createHmac } from "node:crypto";

process.loadEnvFile?.(".env.local");
const token = process.env.TELEGRAM_BOT_TOKEN;
if (!token) {
  console.error("TELEGRAM_BOT_TOKEN is not set in .env.local.");
  process.exit(1);
}
const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://ona-bot.netlify.app";
// Must match webhookSecret() in src/lib/telegram/server.ts.
const secret = createHmac("sha256", token).update("ona-telegram-webhook").digest("hex");

const call = async (method: string, body: unknown) => {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = (await res.json()) as { ok: boolean; description?: string };
  console.log(`${method}: ${json.ok ? "ok" : `FAILED (${json.description})`}`);
  return json.ok;
};

const ok =
  (await call("setWebhook", {
    url: `${site}/api/telegram/webhook`,
    secret_token: secret,
    allowed_updates: ["message"],
    drop_pending_updates: true,
  })) &&
  (await call("setMyCommands", {
    commands: [
      { command: "subscribe", description: "Follow a scholarship or a group, e.g. UK master's" },
      { command: "list", description: "What you follow" },
      { command: "stop", description: "Stop one item, or everything" },
      { command: "start", description: "Welcome and help" },
    ],
  }));
console.log(ok ? `\nDone. Webhook: ${site}/api/telegram/webhook` : "\nSomething failed; see above.");
process.exit(ok ? 0 : 1);
