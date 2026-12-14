import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI/ML Roadmap Tracker",
  description:
    "32-week AI/ML Engineer roadmap: day-by-day tasks, labs, DSA, IELTS and book chapter map.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="bg-neutral-50 font-sans text-neutral-900 antialiased">{children}</body>
    </html>
  );
}
