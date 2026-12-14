"use client";

import Link from "next/link";
import { ArrowRight, CalendarClock, Moon } from "lucide-react";
import { countByStatus, useTaskProgress } from "@/lib/progress";
import { useSettings } from "@/lib/settings";
import ProgressBar from "./ProgressBar";

type SlimWeek = {
  week: number;
  theme: string;
  tasks: { id: string; day: number; plannedMinutes: number }[];
};

function dayLabel(week: number, cycleDay: number) {
  if (cycleDay === 6) return "Review";
  if (cycleDay === 7) return "Rest";
  if (week % 4 === 0 && cycleDay === 5) return "Month gate";
  return "Focus day";
}

export default function TodayCard({ weeks }: { weeks: SlimWeek[] }) {
  const { settings } = useSettings();
  const { map } = useTaskProgress();

  if (!settings.startDate) {
    return (
      <section className="animate-rise mt-6 flex flex-wrap items-center gap-4 rounded-3xl border border-dashed border-emerald-700/40 bg-emerald-50/60 p-5 sm:p-6">
        <CalendarClock className="size-8 text-emerald-700" aria-hidden />
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-lg font-semibold">Set your start date</h2>
          <p className="text-sm text-neutral-600">
            The dashboard will show exactly which week and day you’re on — and today’s
            task list — once your Month 1 start date is set.
          </p>
        </div>
        <Link
          href="/settings"
          className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none"
        >
          Set start date <ArrowRight className="size-4" aria-hidden />
        </Link>
      </section>
    );
  }

  const start = new Date(`${settings.startDate}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const elapsed = Math.floor((today.getTime() - start.getTime()) / 86_400_000);

  if (elapsed < 0) {
    return (
      <section className="animate-rise mt-6 rounded-3xl border border-neutral-200 bg-white p-5 sm:p-6">
        <p className="text-[11px] font-bold tracking-[0.18em] text-emerald-700 uppercase">
          Starts {settings.startDate}
        </p>
        <h2 className="font-display mt-1 text-xl font-semibold">
          Month 1 begins in {-elapsed} day{-elapsed === 1 ? "" : "s"}
        </h2>
        <Link href="/week/1" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:underline">
          Preview Week 1 <ArrowRight className="size-4" aria-hidden />
        </Link>
      </section>
    );
  }

  const weekIdx = Math.floor(elapsed / 7);
  if (weekIdx >= weeks.length) {
    return (
      <section className="animate-rise mt-6 rounded-3xl bg-[#0b130f] p-5 text-white sm:p-6">
        <p className="text-[11px] font-bold tracking-[0.18em] text-emerald-300 uppercase">
          Available roadmap complete
        </p>
        <h2 className="font-display mt-1 text-xl font-semibold">
          You’ve finished the live months — the next month deepens next, one at a time.
        </h2>
      </section>
    );
  }

  const cycleDay = (elapsed % 7) + 1;
  const week = weeks[weekIdx];
  const dayTasks = week.tasks.filter((t) => t.day === cycleDay);
  const counts = countByStatus(map, dayTasks.map((t) => t.id));
  const mins = dayTasks.reduce((n, t) => n + t.plannedMinutes, 0);
  const isRest = cycleDay === 7;

  return (
    <section className="animate-rise mt-6 overflow-hidden rounded-3xl border border-neutral-200/90 bg-white shadow-[0_1px_2px_rgba(16,24,20,0.05)]">
      <div className="flex flex-wrap items-center gap-5 p-5 sm:p-6">
        <div className="text-center">
          <p className="text-[10px] font-bold tracking-[0.18em] text-neutral-500 uppercase">Today</p>
          <p className="font-display mt-0.5 text-3xl leading-none font-semibold">
            W{week.week}·D{cycleDay}
          </p>
        </div>
        <div className="min-w-48 flex-1">
          <h2 className="font-display text-lg font-semibold">
            {dayLabel(week.week, cycleDay)}
            {!isRest && <span className="text-neutral-500"> — {week.theme}</span>}
          </h2>
          {isRest ? (
            <p className="mt-1 flex items-center gap-1.5 text-sm text-neutral-600">
              <Moon className="size-4 text-neutral-400" aria-hidden /> Rest day. No planned study — the cycle resumes tomorrow.
            </p>
          ) : (
            <>
              <p className="mt-1 text-sm text-neutral-600">
                {dayTasks.length} tasks · {mins}m planned · {counts.done} done
                {counts.in_progress > 0 && <span className="text-amber-600"> · {counts.in_progress} in progress</span>}
              </p>
              <ProgressBar done={counts.done} total={dayTasks.length} className="mt-2 max-w-sm" />
            </>
          )}
        </div>
        {!isRest && (
          <Link
            href={`/week/${week.week}#day-${cycleDay}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none"
          >
            Open today <ArrowRight className="size-4" aria-hidden />
          </Link>
        )}
      </div>
    </section>
  );
}
