import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Social preview images read these font files at request time.
  outputFileTracingIncludes: {
    "/opengraph-image": ["./assets/**"],
    "/scholarships/[id]/opengraph-image": ["./assets/**"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
