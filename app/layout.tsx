import type { Metadata } from "next";
import { Archivo, Fraunces } from "next/font/google";
import "./globals.css";
import { DesktopSidebar, MobileHeader } from "@/components/Sidebar";
import { getMonth1Weeks } from "@/lib/content";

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
  const weeks = getMonth1Weeks().map((w) => ({
    week: w.week,
    theme: w.theme,
    taskIds: w.tasks.map((t) => t.id),
  }));

  return (
    <html lang="en" className={`${archivo.variable} ${fraunces.variable}`}>
      <body className="font-sans text-neutral-900 antialiased">
        <div className="flex min-h-screen">
          <DesktopSidebar weeks={weeks} />
          <div className="min-w-0 flex-1">
            <MobileHeader weeks={weeks} />
            {children}
            <footer className="mx-auto w-full max-w-6xl px-4 pb-10 text-xs text-neutral-400 sm:px-6 lg:px-8">
              AI/ML Roadmap Tracker · Month 1 pilot · Months 2–8 deepened month by month ·
              progress syncs to Supabase after GitHub login.
            </footer>
          </div>
        </div>
      </body>
    </html>
  );
}
