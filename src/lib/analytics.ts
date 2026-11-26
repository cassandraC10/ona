/**
 * Tiny wrapper around Umami. Does nothing until NEXT_PUBLIC_UMAMI_WEBSITE_ID
 * is set and the script has loaded, so it is always safe to call.
 */
type UmamiData = Record<string, string | number | boolean>;

declare global {
  interface Window {
    umami?: { track: (event: string, data?: UmamiData) => void };
  }
}

export function track(event: string, data?: UmamiData) {
  if (typeof window === "undefined") return;
  try {
    window.umami?.track(event, data);
  } catch {
    // analytics must never break the page
  }
}
