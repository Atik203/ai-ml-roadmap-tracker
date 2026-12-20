"use client";

import Link from "next/link";
import { ArrowRight, CalendarClock, CheckCircle2, Moon, Sparkles } from "lucide-react";
import { countByStatus, useTaskProgress } from "@/lib/progress";
import { useSettings } from "@/lib/settings";
import { useScheduleMode } from "@/lib/use-schedule-mode";
import { positionForDate } from "@/lib/today";
import {
  normalizeFocusDays,
  scheduleDayLabels,
  scheduledDayOf,
  scheduledOrderOf,
} from "@/lib/schedule";
import { dayDiffISO, formatPrettyDate, localDateStr } from "@/lib/dates";
import ProgressBar from "./ProgressBar";
import StatusToggle from "./StatusToggle";

export type SlimTask = {
  id: string;
  day: number;
  blockDay: number;
  blockOrder: number;
  blockDays?: number[];
  blockOrders?: number[];
  order: number;
  title: string;
  type: string;
  plannedMinutes: number;
  optional?: boolean;
  /** Compact "Book · Ch. N · pp. a–b" line for the home Today list. */
  bookLabel?: string | null;
};

export type SlimWeek = {
  week: number;
  theme: string;
  tasks: SlimTask[];
};

// Subject/category colours only — not status colours (those live in the status tokens).
const TYPE_CHIP: Record<string, { label: string; chip: string }> = {
  theory: { label: "Theory", chip: "chip-sky" },
  reading: { label: "Reading", chip: "chip-amber" },
  lab: { label: "Lab", chip: "chip-emerald" },
  math: { label: "Math", chip: "chip-violet" },
  software: { label: "Software", chip: "chip-orange" },
  "core-cs": { label: "Core CS", chip: "chip-teal" },
  dsa: { label: "DSA", chip: "chip-rose" },
  ielts: { label: "IELTS", chip: "chip-cyan" },
  review: { label: "Review", chip: "chip-neutral" },
  gate: { label: "Gate", chip: "chip-lime" },
  rest: { label: "Rest", chip: "chip-neutral" },
};

function dayLabel(week: number, cycleDay: number, tasks: SlimTask[], focusDays: number) {
  const { label } = scheduleDayLabels(
    week,
    cycleDay,
    tasks,
    false,
    normalizeFocusDays(focusDays),
  );
  return label === `Focus day ${cycleDay}` ? "Focus day" : label;
}

export default function TodayCard({ weeks }: { weeks: SlimWeek[] }) {
  const { settings, save, ready } = useSettings();
  const { mode } = useScheduleMode();
  const { map } = useTaskProgress();

  // Avoid flashing "Set your start date" for returning learners while
  // localStorage is still being read after hydration.
  if (!ready) {
    return (
      <section
        aria-label="Today"
        aria-busy="true"
        className="mt-6 rounded-3xl border border-line bg-surface p-5 sm:p-6"
      >
        <div className="animate-pulse" aria-hidden="true">
          <div className="h-3 w-20 rounded bg-line" />
          <div className="mt-3 h-8 w-36 rounded bg-surface-2" />
          <div className="mt-3 h-3 w-2/3 rounded bg-surface-2" />
        </div>
        <span className="sr-only" role="status">Loading today’s plan…</span>
      </section>
    );
  }

  if (!settings.startDate) {
    return (
      <section className="animate-rise mt-6 rounded-3xl border border-dashed border-accent/40 bg-accent-soft p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-4">
          <CalendarClock className="size-8 shrink-0 text-accent" aria-hidden />
          <div className="min-w-48 flex-1">
            <h2 className="font-display text-lg font-semibold text-ink">Set your start date</h2>
            <p className="mt-0.5 text-sm leading-relaxed text-ink-3">
              Today’s tasks, your current week and pace tracking follow your start date
              automatically. Starting today makes Day 1 of Week 1 today.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => save({ ...settings, startDate: localDateStr() })}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-emerald-700 px-4 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              <Sparkles className="size-4" aria-hidden /> Start today
            </button>
            <Link
              href="/settings"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line-2 bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              Pick a date <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const today = localDateStr();
  const shape = settings.weekShape;
  const focusDays = shape?.focusDays ?? 5;
  const pos = positionForDate(settings.startDate, today, shape, weeks.length);

  if (!pos.started) {
    const startsOn = pos.planStart ?? settings.startDate;
    const waitDays = dayDiffISO(today, startsOn);
    return (
      <section className="animate-rise mt-6 rounded-3xl border border-line bg-surface p-5 sm:p-6">
        <p className="text-xs font-bold tracking-[0.18em] text-accent uppercase">
          Starts {formatPrettyDate(startsOn)}
        </p>
        <h2 className="font-display mt-1 text-xl font-semibold text-ink">
          Your plan begins in {Math.max(0, waitDays)} day{waitDays === 1 ? "" : "s"}
        </h2>
        <Link
          href="/week/1"
          className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-accent hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
        >
          Preview Week 1 <ArrowRight className="size-4" aria-hidden />
        </Link>
      </section>
    );
  }

  if (pos.finished) {
    return (
      <section className="animate-rise mt-6 rounded-3xl bg-[#0b130f] p-5 text-white sm:p-6">
        <p className="text-xs font-bold tracking-[0.18em] text-emerald-300 uppercase">
          Plan done
        </p>
        <h2 className="font-display mt-1 text-xl font-semibold">
          You’ve reached the end of the 32-week plan.
        </h2>
        <p className="mt-1 text-sm text-white/70">
          Keep the momentum: revisit the Week 32 review and your 90-day plan.
        </p>
        <Link
          href="/week/32"
          className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-emerald-300 hover:text-emerald-200"
        >
          Open Week 32 <ArrowRight className="size-4" aria-hidden />
        </Link>
      </section>
    );
  }

  const cycleDay = pos.day ?? 1;
  const week = weeks[(pos.week ?? 1) - 1];
  const dayOf = (t: SlimTask) => scheduledDayOf(t, mode, focusDays);
  const orderOf = (t: SlimTask) => scheduledOrderOf(t, mode, focusDays);
  const dayTasks = week.tasks
    .filter((t) => dayOf(t) === cycleDay)
    .sort((a, b) => orderOf(a) - orderOf(b) || a.order - b.order);
  const allRest = dayTasks.length > 0 && dayTasks.every((t) => t.type === "rest");
  const requiredTasks = dayTasks.filter((t) => t.type !== "rest" && !t.optional);
  const counts = countByStatus(map, requiredTasks.map((t) => t.id));
  const covered = counts.done + counts.skipped;
  const mins = dayTasks.reduce((n, t) => n + t.plannedMinutes, 0);
  const optionalCount = dayTasks.filter((t) => t.optional).length;
  const isRest = allRest || (!dayTasks.some((t) => t.type !== "rest") && cycleDay > focusDays);

  return (
    <section
      aria-label="Today"
      className="animate-rise mt-6 overflow-hidden rounded-3xl border border-line bg-surface shadow-[0_1px_2px_rgba(16,24,20,0.05)]"
    >
      <div className="flex flex-wrap items-center gap-4 p-5 sm:gap-5 sm:p-6">
        <div className="text-center">
          <p className="text-xs font-bold tracking-[0.18em] text-ink-4 uppercase">Today</p>
          <p className="font-display mt-0.5 text-3xl leading-none font-semibold text-ink">
            W{week.week}·D{cycleDay}
          </p>
        </div>
        <div className="min-w-48 flex-1">
          <p className="text-xs font-medium text-ink-4">{formatPrettyDate(today)}</p>
          <h2 className="font-display text-lg font-semibold text-ink">
            {isRest ? "Rest" : dayLabel(week.week, cycleDay, dayTasks, focusDays)}
            {!isRest && <span className="font-sans text-base font-normal text-ink-3"> — {week.theme}</span>}
          </h2>
          {isRest ? (
            <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-3">
              <Moon className="size-4 text-ink-4" aria-hidden /> Rest day. No planned study — the cycle resumes tomorrow.
            </p>
          ) : (
            <>
              <p className="mt-1 text-sm text-ink-3">
                {dayTasks.length} task{dayTasks.length === 1 ? "" : "s"} · {mins}m planned ·{" "}
                {covered} of {requiredTasks.length} done
                {counts.skipped > 0 && <span> · {counts.skipped} known</span>}
                {counts.in_progress > 0 && (
                  <span className="text-status-progress"> · {counts.in_progress} in progress</span>
                )}
                {optionalCount > 0 && <span> · {optionalCount} optional</span>}
              </p>
              <ProgressBar
                done={counts.done}
                known={counts.skipped}
                total={requiredTasks.length}
                className="mt-2 max-w-sm"
              />
            </>
          )}
        </div>
        <Link
          href={`/week/${week.week}#day-${cycleDay}`}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-emerald-700 px-4 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
        >
          Open day plan <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>

      {!isRest && dayTasks.length > 0 && (
        <ul className="divide-y divide-line border-t border-line">
          {dayTasks.map((t) => {
            const meta = TYPE_CHIP[t.type] ?? TYPE_CHIP.review;
            const done = map[t.id] === "done";
            return (
              <li
                key={t.id}
                className="flex flex-wrap items-center gap-x-3 gap-y-2 px-5 py-3 sm:px-6"
              >
                <span className={`chip ${meta.chip} shrink-0`}>{meta.label}</span>
                <Link
                  href={`/week/${week.week}#task-${t.id}`}
                  className={`min-w-40 flex-1 text-sm leading-snug font-medium underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none ${
                    done ? "text-ink-4 line-through decoration-line-2" : "text-ink"
                  }`}
                >
                  <span>
                    {t.title}
                    {done && (
                      <>
                        <CheckCircle2 className="ml-1.5 inline size-3.5 text-accent" aria-hidden />
                        <span className="sr-only"> (done)</span>
                      </>
                    )}
                  </span>
                  {t.bookLabel && (
                    <span className="mt-0.5 block text-xs font-normal text-ink-4 no-underline">
                      {t.bookLabel}
                    </span>
                  )}
                </Link>
                <span className="shrink-0 text-xs text-ink-4 tabular-nums">{t.plannedMinutes}m</span>
                {t.optional && <span className="chip chip-neutral shrink-0">Optional</span>}
                <StatusToggle taskId={t.id} title={t.title} taskType={t.type} />
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
