import type { Metadata, Viewport } from "next";
import { Archivo, Fraunces } from "next/font/google";
import "./globals.css";
import { DesktopSidebar, MobileHeader } from "@/components/Sidebar";
import { MONTH_NAMES, getAvailableWeeks } from "@/lib/content";

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  weight: ["400", "500", "600", "700", "800"],
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://ai-ml-roadmap-tracker.vercel.app"),
  title: {
    default: "AI/ML Roadmap Tracker",
    template: "%s · AI/ML Roadmap Tracker",
  },
  description:
    "32-week AI/ML Engineer roadmap: day-by-day tasks, labs, DSA, IELTS and book chapter map.",
  openGraph: {
    title: "AI/ML Roadmap Tracker",
    description:
      "32-week AI/ML Engineer roadmap: day-by-day tasks with exact book pages, labs, DSA and IELTS.",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "AI/ML Roadmap Tracker",
    description:
      "32-week AI/ML Engineer roadmap: day-by-day tasks with exact book pages, labs, DSA and IELTS.",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b130f",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const allWeeks = getAvailableWeeks();
  const groups = [...new Set(allWeeks.map((w) => w.month))]
    .sort((a, b) => a - b)
    .map((month) => ({
      month,
      label: MONTH_NAMES[month] ?? `Month ${month}`,
      weeks: allWeeks
        .filter((w) => w.month === month)
        .map((w) => ({
          week: w.week,
          theme: w.theme,
          taskIds: w.tasks.map((t) => t.id),
        })),
    }));
  const availableMonths = new Set(groups.map((g) => g.month));
  const futureMonths = [1, 2, 3, 4, 5, 6, 7, 8]
    .filter((m) => !availableMonths.has(m))
    .map((m) => ({ month: m, label: MONTH_NAMES[m] ?? `Month ${m}` }));

  return (
    <html lang="en" className={`${archivo.variable} ${fraunces.variable}`}>
      <body className="font-sans text-neutral-900 antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[70] focus:rounded-full focus:bg-emerald-700 focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to content
        </a>
        <div className="flex min-h-screen">
          <DesktopSidebar groups={groups} futureMonths={futureMonths} />
          <div className="min-w-0 flex-1">
            <MobileHeader groups={groups} futureMonths={futureMonths} />
            {children}
            <footer className="mx-auto w-full max-w-6xl px-4 pb-10 text-xs text-neutral-600 sm:px-6 lg:px-8">
              AI/ML Roadmap Tracker · {groups.length} month{groups.length === 1 ? "" : "s"} live ·
              progress syncs to Supabase after GitHub login.
            </footer>
          </div>
        </div>
      </body>
    </html>
  );
}
