import type { Metadata, Viewport } from "next";
import { Archivo, Fraunces } from "next/font/google";
import "./globals.css";
import { DesktopSidebar, MobileHeader } from "@/components/Sidebar";
import CommandPalette from "@/components/CommandPalette";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import AppToaster from "@/components/AppToaster";
import { THEME_INIT_SCRIPT } from "@/lib/theme-script";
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
  applicationName: "AI/ML Roadmap Tracker",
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
    siteName: "AI/ML Roadmap Tracker",
  },
  twitter: {
    card: "summary_large_image",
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
          // Count only required work in progress: rest days and optional flex
          // tasks never block 100% completion.
          taskIds: w.tasks
            .filter((t) => t.type !== "rest" && !t.optional)
            .map((t) => t.id),
        })),
    }));
  const availableMonths = new Set(groups.map((g) => g.month));
  const futureMonths = [1, 2, 3, 4, 5, 6, 7, 8]
    .filter((m) => !availableMonths.has(m))
    .map((m) => ({ month: m, label: MONTH_NAMES[m] ?? `Month ${m}` }));

  return (
    <html lang="en" suppressHydrationWarning className={`${archivo.variable} ${fraunces.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="font-sans text-ink antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[70] focus:rounded-full focus:bg-emerald-700 focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to content
        </a>
        <div id="app-shell" className="flex min-h-screen">
          <DesktopSidebar groups={groups} futureMonths={futureMonths} />
          <div className="min-w-0 flex-1">
            <MobileHeader groups={groups} futureMonths={futureMonths} />
            {children}
            <footer className="mx-auto w-full max-w-6xl px-4 pb-10 text-xs text-ink-4 sm:px-6 lg:px-8">
              AI/ML Roadmap Tracker · {groups.length} month{groups.length === 1 ? "" : "s"} live ·
              progress saves on this device and syncs to Supabase after GitHub login. ·
              <span className="mx-1">Press</span>
              <kbd className="rounded bg-surface-2 px-1 py-0.5 font-sans font-semibold text-ink-3">⌘K</kbd>
              <span className="mx-1">/</span>
              <kbd className="rounded bg-surface-2 px-1 py-0.5 font-sans font-semibold text-ink-3">Ctrl K</kbd>
              <span className="mx-1">to search.</span>
            </footer>
            <ServiceWorkerRegister />
          </div>
        </div>
        {/* Body siblings: the inert app shell must not disable dialogs or toasts. */}
        <CommandPalette />
        <AppToaster />
      </body>
    </html>
  );
}
