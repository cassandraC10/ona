// Netlify scheduled function: asks the site to send today's reminders.
// Runs at 06:00, 07:00 and 08:00 UTC (7, 8 and 9 am in Lagos). The site
// records every message it sends, so later runs only pick up anything an
// earlier run didn't finish. Scheduled functions can't be called by URL.

export default async function reminders() {
  const site = process.env.URL;
  const secret = process.env.CRON_SECRET;
  if (!site || !secret) {
    console.log("reminders: URL or CRON_SECRET not set, skipping");
    return;
  }
  const res = await fetch(`${site}/api/cron/reminders`, {
    method: "POST",
    headers: { authorization: `Bearer ${secret}` },
  });
  console.log("reminders:", res.status, await res.text());
}

export const config = { schedule: "0 6,7,8 * * *" };
