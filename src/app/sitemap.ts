import type { MetadataRoute } from "next";

import { checkedOn, scholarships } from "@/data/scholarships";
import { SITE_URL, scholarshipPath } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    ...scholarships.map((s) => ({
      url: `${SITE_URL}${scholarshipPath(s.id)}`,
      lastModified: checkedOn(s),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
