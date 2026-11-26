// Netlify scheduled function: every hour, asks the site to check a small
// batch of official scholarship pages (about 8), so each run stays well
// inside the function time limit and every page is checked once a day.
// It only flags changes for review in /admin; it never publishes anything.

export default async function sourceCheck() {
  const site = process.env.URL;
  const secret = process.env.CRON_SECRET;
  if (!site || !secret) {
    console.log("source-check: URL or CRON_SECRET not set, skipping");
    return;
  }
  const res = await fetch(`${site}/api/cron/source-check`, {
    method: "POST",
    headers: { authorization: `Bearer ${secret}` },
  });
  console.log("source-check:", res.status, await res.text());
}

export const config = { schedule: "20 * * * *" };
