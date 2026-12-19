"use client";

import Link from "next/link";
import { LayoutGrid } from "lucide-react";
import { useStudyLayout } from "@/lib/use-schedule-mode";
import { orderedFocusWeekdays, weekdayShort } from "@/lib/schedule";

/** Compact week-header chip showing the active study layout and week shape. */
export default function ScheduleModeBadge() {
  const { mode, focusDays, weekShape } = useStudyLayout();
  const focusLabel = orderedFocusWeekdays(weekShape).map(weekdayShort).join(" · ");
  return (
    <Link
      href="/settings#study-week"
      title="Change study-day layout and focus days in Settings"
      className="no-print inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line-2 bg-surface px-3 text-xs font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
    >
      <LayoutGrid className="size-3.5 text-accent" aria-hidden />
      {mode === "block" ? "Block week" : "Balanced week"} · {focusDays} focus days
      <span className="hidden font-normal text-ink-4 sm:inline">({focusLabel})</span>
    </Link>
  );
}
