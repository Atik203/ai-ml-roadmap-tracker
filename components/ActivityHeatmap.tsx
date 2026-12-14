"use client";

import { useMemo } from "react";
import { Flame } from "lucide-react";
import type { ActivityLog } from "@/lib/activity";
import { currentStreak, longestStreak } from "@/lib/activity";
import { addDaysStr, formatShortDate, ymdToLocalDate } from "@/lib/dates";
import { useClientToday } from "@/lib/today";

const WEEKS = 13;
const CELLS = WEEKS * 7;

function levelClass(count: number): string {
  if (count <= 0) return "bg-surface-2";
  if (count === 1) return "bg-emerald-500/25";
  if (count === 2) return "bg-emerald-500/45";
  if (count <= 4) return "bg-emerald-500/70";
  return "bg-emerald-500";
}

/**
 * 13-week activity grid built only from real logged completions
 * (roadmap-activity-v1, seeded from existing task timestamps on first load).
 */
export default function ActivityHeatmap({ activity }: { activity: ActivityLog }) {
  const today = useClientToday();
  const stats = useMemo(() => {
    if (!today) return { streak: 0, best: 0, active30: 0, total: 0 };
    const streak = currentStreak(activity, today);
    const best = longestStreak(activity);
    let active30 = 0;
    for (let i = 0; i < 30; i += 1) {
      if ((activity[addDaysStr(today, -i)] ?? 0) > 0) active30 += 1;
    }
    const total = Object.values(activity).reduce((n, v) => n + (typeof v === "number" ? v : 0), 0);
    return { streak, best, active30, total };
  }, [activity, today]);

  const cells = useMemo(() => {
    if (!today) return [];
    const todayDate = ymdToLocalDate(today);
    const dow = todayDate ? todayDate.getDay() : 0; // 0 = Sunday
    const start = addDaysStr(today, -(dow + (WEEKS - 1) * 7));
    return Array.from({ length: CELLS }, (_, i) => {
      const date = addDaysStr(start, i);
      return { date, count: activity[date] ?? 0, future: date > today, today: date === today };
    });
  }, [activity, today]);

  return (
    <section className="rounded-3xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(16,24,20,0.05)] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold tracking-[0.18em] text-accent uppercase">Consistency</p>
          <h3 className="font-display mt-1 text-xl font-semibold text-ink">Study activity</h3>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-accent-soft px-3 py-1.5 ring-1 ring-accent-line">
          <Flame className="size-4 text-accent" aria-hidden />
          <span className="text-sm font-bold text-ink tabular-nums">{stats.streak}</span>
          <span className="text-xs font-medium text-ink-3">day streak</span>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1">
          <div
            className="grid grid-flow-col grid-rows-7 gap-1"
            role="img"
            aria-label={`Activity heat map for the last ${WEEKS} weeks: ${stats.active30} active days in the last 30 days, longest streak ${stats.best} days.`}
          >
            {cells.map((c) => (
              <span
                key={c.date}
                title={c.future ? "" : `${formatShortDate(c.date)} — ${c.count} completed`}
                aria-hidden="true"
                className={`aspect-square w-full rounded-[4px] ${
                  c.future ? "opacity-0" : levelClass(c.count)
                } ${c.today ? "ring-1 ring-accent ring-offset-1 ring-offset-surface" : ""}`}
              />
            ))}
          </div>
          <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] text-ink-4">
            <span>{WEEKS} weeks ago</span>
            <span className="flex items-center gap-1.5" aria-hidden="true">
              Less
              <span className="size-2.5 rounded-[3px] bg-surface-2" />
              <span className="size-2.5 rounded-[3px] bg-emerald-500/25" />
              <span className="size-2.5 rounded-[3px] bg-emerald-500/45" />
              <span className="size-2.5 rounded-[3px] bg-emerald-500/70" />
              <span className="size-2.5 rounded-[3px] bg-emerald-500" />
              More
            </span>
            <span>Today</span>
          </div>
        </div>
        <dl className="grid shrink-0 grid-cols-3 gap-3 sm:w-40 sm:grid-cols-1">
          <div className="rounded-2xl bg-surface-2 px-3 py-2.5">
            <dt className="text-[10px] font-semibold tracking-wide text-ink-4 uppercase">Best streak</dt>
            <dd className="font-display text-lg font-semibold text-ink tabular-nums">{stats.best}d</dd>
          </div>
          <div className="rounded-2xl bg-surface-2 px-3 py-2.5">
            <dt className="text-[10px] font-semibold tracking-wide text-ink-4 uppercase">Active · 30d</dt>
            <dd className="font-display text-lg font-semibold text-ink tabular-nums">
              {stats.active30}<span className="text-xs font-medium text-ink-4"> /30</span>
            </dd>
          </div>
          <div className="rounded-2xl bg-surface-2 px-3 py-2.5">
            <dt className="text-[10px] font-semibold tracking-wide text-ink-4 uppercase">Logged</dt>
            <dd className="font-display text-lg font-semibold text-ink tabular-nums">{stats.total}</dd>
          </div>
        </dl>
      </div>

      {stats.total === 0 && (
        <p className="mt-3 text-xs leading-relaxed text-ink-4">
          No completions logged yet — mark a task Done or Known and the grid lights up.
          A day counts once you finish at least one task.
        </p>
      )}
    </section>
  );
}
