"use client";

import { useEffect, useRef } from "react";
import { CheckCircle2 } from "lucide-react";
import { countByStatus, useTaskProgress } from "@/lib/progress";
import { useTodayPosition } from "@/lib/today";

export type DayNavItem = { day: number; label: string; minutes: number; taskIds: string[] };

/** Sticky day rail for the week page, highlighting today's day and complete days. */
export function WeekDayNav({
  week,
  days,
  onDaySelect,
}: {
  week: number;
  days: DayNavItem[];
  onDaySelect?: (day: number) => void;
}) {
  const pos = useTodayPosition();
  const { map } = useTaskProgress();
  const activeRef = useRef<HTMLAnchorElement | null>(null);

  // Keep today's pill visible in the horizontally scrolling rail on mobile.
  useEffect(() => {
    const el = activeRef.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ inline: "center", block: "nearest", behavior: reduce ? "auto" : "smooth" });
  }, [pos.week, pos.day]);

  return (
    <nav
      aria-label="Days of this week"
      className="no-print sticky top-[65px] z-30 -mx-4 mt-8 overflow-x-auto border-y border-line bg-page/90 px-4 py-2.5 backdrop-blur [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:top-0"
    >
      <div className="flex gap-2">
        {days.map(({ day, label, minutes, taskIds }) => {
          const isToday = pos.week === week && pos.day === day;
          const counts = countByStatus(map, taskIds);
          const complete = taskIds.length > 0 && counts.done + counts.skipped === taskIds.length;
          return (
            <a
              key={day}
              ref={isToday ? activeRef : undefined}
              href={`#day-${day}`}
              onClick={() => onDaySelect?.(day)}
              aria-current={isToday ? "location" : undefined}
              className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none ${
                isToday
                  ? "bg-emerald-700 text-white ring-1 ring-emerald-700"
                  : "bg-surface text-ink-2 ring-1 ring-line hover:text-accent hover:ring-accent"
              }`}
            >
              {label} · {minutes}m
              {complete && (
                <CheckCircle2
                  className={`size-3.5 ${isToday ? "text-white" : "text-accent"}`}
                  role="img"
                  aria-label="complete"
                />
              )}
              {isToday && (
                <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-xs font-bold tracking-wide uppercase">
                  Today
                </span>
              )}
            </a>
          );
        })}
      </div>
    </nav>
  );
}

/** "Today" chip shown next to the day heading when it is the learner's current day. */
export function DayTodayBadge({ week, day }: { week: number; day: number }) {
  const pos = useTodayPosition();
  if (!(pos.week === week && pos.day === day)) return null;
  return <span className="chip chip-emerald">Today</span>;
}
