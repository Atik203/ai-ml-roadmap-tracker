import type { MetadataRoute } from "next";

const BASE = "https://ai-ml-roadmap-tracker.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/auth/", "/search-index"],
    },
    sitemap: `${BASE}/sitemap.xml`,
    host: BASE,
  };
}
