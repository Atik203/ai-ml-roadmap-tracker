import type { MetadataRoute } from "next";
import { getAvailableWeeks } from "@/lib/content";

const BASE = "https://ai-ml-roadmap-tracker.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const weeks: MetadataRoute.Sitemap = getAvailableWeeks().map((w) => ({
    url: `${BASE}/week/${w.week}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));
  return [
    { url: BASE, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE}/projects`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE}/settings`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    ...weeks,
  ];
}
