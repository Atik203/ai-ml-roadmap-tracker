"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, LifeBuoy } from "lucide-react";
import type { DashTask, DashWeek } from "@/lib/dashboard-types";
import { useTaskProgress } from "@/lib/progress";
import { useTodayPosition } from "@/lib/today";
import { useStudyLayout } from "@/lib/use-schedule-mode";
import { scheduledDayOf } from "@/lib/schedule";

/**
 * Catch-up planner: when earlier days of the current week still have open
 * tasks, it lists them (minutes included), surfaces the open optional tasks
 * that should be dropped first and shows the week's minimum-viable fallback.
 */
export default function CatchUpCard({ weeks }: { weeks: DashWeek[] }) {
  const { map } = useTaskProgress();
  const pos = useTodayPosition();
  const { mode, focusDays } = useStudyLayout();
  const schedDay = (t: DashTask) => scheduledDayOf(t, mode, focusDays);

  if (!pos.started || pos.finished || !pos.week || !pos.day) return null;
  const currentWeek = pos.week;
  const currentDay = pos.day;
  const week = weeks.find((w) => w.week === currentWeek);
  if (!week) return null;

  const isOpen = (id: string) => {
    const s = map[id] ?? "todo";
    return s !== "done" && s !== "skipped";
  };
  const overdue = week.tasks
    .filter((t) => schedDay(t) < currentDay && isOpen(t.id))
    .sort((a, b) => schedDay(a) - schedDay(b) || a.order - b.order);
  const overdueMins = overdue.reduce((n, t) => n + t.plannedMinutes, 0);
  const dropCandidates = week.tasks
    .filter((t) => t.optional === true && isOpen(t.id))
    .sort((a, b) => schedDay(a) - schedDay(b) || a.order - b.order);
  const dropMins = dropCandidates.reduce((n, t) => n + t.plannedMinutes, 0);
  const todayOpen = week.tasks.filter((t) => schedDay(t) === currentDay && isOpen(t.id));
  const todayMins = todayOpen.reduce((n, t) => n + t.plannedMinutes, 0);

  if (overdue.length === 0) {
    return (
      <section
        aria-label="Catch-up planner"
        className="mt-4 flex flex-wrap items-center gap-3 rounded-3xl border border-line bg-surface px-5 py-4"
      >
        <CheckCircle2 className="size-5 shrink-0 text-accent" aria-hidden />
        <p className="min-w-48 flex-1 text-sm text-ink-2">
          <span className="font-semibold text-ink">On track this week.</span>{" "}
          Nothing overdue from earlier days
          {todayOpen.length > 0
            ? ` — today has ${todayOpen.length} open task${todayOpen.length === 1 ? "" : "s"} (${todayMins}m).`
            : " — today’s tasks are done."}
        </p>
        <Link
          href={`/week/${week.week}#day-${pos.day}`}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line-2 bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
        >
          Open today’s plan <ArrowRight className="size-4" aria-hidden />
        </Link>
      </section>
    );
  }

  return (
    <section
      aria-label="Catch-up planner"
      className="mt-4 rounded-3xl border border-warn/40 bg-surface p-5 shadow-[0_1px_2px_rgba(16,24,20,0.05)] sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <LifeBuoy className="mt-0.5 size-5 shrink-0 text-warn" aria-hidden />
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-warn uppercase">Catch-up plan</p>
            <h3 className="font-display mt-1 text-xl font-semibold text-ink">
              Behind this week? {overdue.length} open task{overdue.length === 1 ? "" : "s"} from earlier days ({overdueMins}m)
            </h3>
          </div>
        </div>
        <Link
          href={`/week/${week.week}#day-${pos.day}`}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-emerald-700 px-4 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
        >
          Open today’s plan <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div>
          <h4 className="text-xs font-bold tracking-wide text-ink-4 uppercase">
            Overdue from earlier days · Week {week.week}
          </h4>
          <ul className="mt-2 space-y-1.5">
            {overdue.slice(0, 6).map((t) => (
              <li key={t.id} className="flex flex-wrap items-center gap-2 rounded-xl bg-surface-2 px-3 py-2 text-sm">
                <span className="chip chip-neutral">D{schedDay(t)}</span>
                <Link
                  href={`/week/${week.week}#task-${t.id}`}
                  className="min-w-32 flex-1 leading-snug font-medium text-ink underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
                >
                  {t.title}
                </Link>
                {t.optional && <span className="chip chip-neutral">Optional</span>}
                <span className="text-xs text-ink-4 tabular-nums">{t.plannedMinutes}m</span>
              </li>
            ))}
          </ul>
          {overdue.length > 6 && (
            <p className="mt-1.5 text-xs text-ink-4">+{overdue.length - 6} more open on the week page.</p>
          )}
        </div>

        <div>
          <h4 className="text-xs font-bold tracking-wide text-ink-4 uppercase">
            Drop these first
          </h4>
          {dropCandidates.length > 0 ? (
            <>
              <p className="mt-2 text-sm leading-relaxed text-ink-3">
                Optional work still open this week ({dropMins}m total). Marking it Known or
                leaving it for the next deload frees that time for the overdue core tasks.
              </p>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {dropCandidates.map((t) => (
                  <li key={t.id}>
                    <Link
                      href={`/week/${week.week}#task-${t.id}`}
                      className="chip chip-neutral min-h-9 underline-offset-2 hover:underline"
                    >
                      D{schedDay(t)} · {t.title.length > 46 ? `${t.title.slice(0, 43)}…` : t.title} · {t.plannedMinutes}m
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="mt-2 text-sm leading-relaxed text-ink-3">
              No optional tasks are left open this week — use the minimum-viable fallback
              and protect sleep before adding hours.
            </p>
          )}
          {week.minimumViableWeek && (
            <blockquote className="mt-3 rounded-2xl border-l-4 border-warn/60 bg-surface-2 px-3.5 py-2.5 text-xs leading-relaxed text-ink-2">
              <span className="font-bold text-ink">Minimum viable week: </span>
              {week.minimumViableWeek}
            </blockquote>
          )}
        </div>
      </div>
    </section>
  );
}
