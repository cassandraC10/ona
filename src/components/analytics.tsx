import Script from "next/script";

/**
 * Umami Cloud (free Hobby plan). Set NEXT_PUBLIC_UMAMI_WEBSITE_ID in Netlify
 * → Site configuration → Environment variables, then redeploy.
 */
export function Analytics() {
  const id = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
  if (!id) return null;
  return (
    <Script
      src="https://cloud.umami.is/script.js"
      data-website-id={id}
      strategy="afterInteractive"
    />
  );
}
