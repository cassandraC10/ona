/**
 * The Umami website ID from NEXT_PUBLIC_UMAMI_WEBSITE_ID. The value should be
 * just the ID (a UUID), but if the whole Umami tracking snippet was pasted
 * instead, we pull the ID out of it. Null when there's no ID.
 */
export function umamiWebsiteId(raw: string | undefined): string | null {
  const match = raw?.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
  return match ? match[0].toLowerCase() : null;
}
