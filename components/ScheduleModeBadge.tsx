"use client";

import Link from "next/link";
import { LayoutGrid } from "lucide-react";
import { useScheduleMode } from "@/lib/use-schedule-mode";

/** Compact week-header chip showing the active study-day layout. */
export default function ScheduleModeBadge() {
  const { mode } = useScheduleMode();
  return (
    <Link
      href="/settings#study-layout"
      title="Change study-day layout in Settings"
      className="no-print inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line-2 bg-surface px-3 text-xs font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
    >
      <LayoutGrid className="size-3.5 text-accent" aria-hidden />
      {mode === "block" ? "Block week · 3 subjects/day" : "Balanced week · all tracks daily"}
    </Link>
  );
}
