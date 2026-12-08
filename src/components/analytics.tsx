import Script from "next/script";

import { umamiWebsiteId } from "@/lib/umami-id";

/**
 * Umami Cloud (free Hobby plan). Set NEXT_PUBLIC_UMAMI_WEBSITE_ID in Netlify
 * → Site configuration → Environment variables, then redeploy.
 */
export function Analytics() {
  const id = umamiWebsiteId(process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID);
  if (!id) return null;
  return <Script src="https://cloud.umami.is/script.js" data-website-id={id} strategy="afterInteractive" />;
}
