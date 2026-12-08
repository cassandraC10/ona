import type { MetadataRoute } from "next";

import { checkedOn } from "@/data/scholarships";
import { getScholarships } from "@/lib/scholarships";
import { SITE_URL, scholarshipPath } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const scholarships = await getScholarships();
  return [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/match`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    ...scholarships.map((s) => ({
      url: `${SITE_URL}${scholarshipPath(s.id)}`,
      lastModified: checkedOn(s),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
