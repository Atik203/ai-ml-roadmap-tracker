import type { Metadata } from "next";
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
  title: "AI/ML Roadmap Tracker",
  description:
    "32-week AI/ML Engineer roadmap: day-by-day tasks, labs, DSA, IELTS and book chapter map.",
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
        <div className="flex min-h-screen">
          <DesktopSidebar groups={groups} futureMonths={futureMonths} />
          <div className="min-w-0 flex-1">
            <MobileHeader groups={groups} futureMonths={futureMonths} />
            {children}
            <footer className="mx-auto w-full max-w-6xl px-4 pb-10 text-xs text-neutral-500 sm:px-6 lg:px-8">
              AI/ML Roadmap Tracker · {groups.length} month{groups.length === 1 ? "" : "s"} live ·
              progress syncs to Supabase after GitHub login.
            </footer>
          </div>
        </div>
      </body>
    </html>
  );
}
