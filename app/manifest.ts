import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AI/ML Roadmap Tracker — 32-week plan",
    short_name: "Roadmap",
    description:
      "Day-by-day AI/ML engineer roadmap: 32 weeks of timed tasks, exact book pages, labs, NeetCode 150 DSA, IELTS and progress tracking.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f6f4ee",
    theme_color: "#0b130f",
    categories: ["education", "productivity"],
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Portfolio projects", url: "/projects" },
      { name: "Settings & backup", url: "/settings" },
    ],
  };
}
