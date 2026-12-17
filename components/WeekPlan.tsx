"use client";

import { useEffect } from "react";
import { Beaker, Lightbulb, PackageCheck } from "lucide-react";
import type { ScheduleMode, ScheduledWeek } from "@/lib/schedule";
import { useScheduleMode } from "@/lib/use-schedule-mode";
import DayOverviewCard from "./DayOverviewCard";
import TaskCard from "./TaskCard";
import TaskShell from "./TaskShell";
import { WeekDayNav, DayTodayBadge, type DayNavItem } from "./WeekDayNav";

/**
 * Day-plan surface for a week. Static pages pass both schedules; this island
 * picks the active device layout (default block, switches after mount when the
 * learner chose balanced) so week pages stay statically generated.
 */
export default function WeekPlan({
  week,
  schedules,
  keyModel,
  artifact,
  labSetup,
  labBaseline,
  labMetric,
}: {
  week: number;
  schedules: Record<ScheduleMode, ScheduledWeek>;
  keyModel?: string | null;
  artifact?: string | null;
  labSetup?: string | null;
  labBaseline?: string | null;
  labMetric?: string | null;
}) {
  const { mode, ready } = useScheduleMode();
  const schedule = schedules[mode] ?? schedules.block;

  // Static HTML defaults to the block layout; if this device prefers
  // balanced, the day sections move after hydration. Re-scroll instantly to
  // the hash target once the real layout is on screen, then once more after
  // the next frame because content-visibility:auto sections above the target
  // can expand once they become relevant.
  useEffect(() => {
    if (!ready) return;
    const hash = window.location.hash;
    if (!hash || hash.length < 2) return;
    let id = hash.slice(1);
    try {
      id = decodeURIComponent(id);
    } catch {
      /* keep raw hash */
    }
    const jump = () => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ block: "start", behavior: "instant" });
    };
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      jump();
      raf2 = window.requestAnimationFrame(jump);
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, [ready, mode]);

  const navDays: DayNavItem[] = schedule.days.map((d) => ({
    day: d.day,
    label: d.compactLabel,
    minutes: d.minutes,
    taskIds: d.tasks
      .filter((t) => t.type !== "rest" && !t.optional)
      .map((t) => t.id),
  }));

  return (
    <>
      {/* Week at a glance */}
      <div className="animate-rise mt-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-xl font-semibold text-ink">Week at a glance</h2>
          <p className="text-xs text-ink-4">
            Ring = required tasks complete · bar = planned time by task type
          </p>
        </div>
        <div
          className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4"
          style={{ animationDelay: "60ms" }}
        >
          {schedule.days.map((d) => (
            <DayOverviewCard
              key={d.day}
              week={week}
              day={d.day}
              label={d.label}
              minutes={d.minutes}
              tasks={d.tasks.map((t, index) => ({
                id: t.id,
                title: t.title,
                type: t.type,
                plannedMinutes: t.plannedMinutes,
                optional: t.optional === true,
                order: index + 1,
              }))}
            />
          ))}
        </div>
      </div>

      <div
        className="animate-rise mt-8 grid gap-3 md:grid-cols-2"
        style={{ animationDelay: "80ms" }}
      >
        {keyModel && (
          <div className="flex gap-3 rounded-2xl border border-line bg-surface p-4">
            <Lightbulb className="mt-0.5 size-5 shrink-0 text-warn" aria-hidden />
            <p className="text-sm leading-relaxed text-ink-2">
              <span className="font-semibold text-ink">Key model. </span>
              {keyModel}
            </p>
          </div>
        )}
        {artifact && (
          <div className="flex gap-3 rounded-2xl border border-accent-line bg-accent-soft p-4">
            <PackageCheck className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
            <p className="text-sm leading-relaxed text-ink-2">
              <span className="font-semibold text-ink">Week artifact. </span>
              {artifact}
            </p>
          </div>
        )}
        {labSetup && (
          <div className="flex gap-3 rounded-2xl border border-line bg-surface p-4 md:col-span-2">
            <Beaker className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
            <p className="text-sm leading-relaxed text-ink-2">
              <span className="font-semibold text-ink">Lab setup. </span>
              {labSetup}
              {labBaseline && (
                <>
                  {" "}
                  <span className="font-semibold text-ink">Baseline:</span> {labBaseline}
                </>
              )}
              {labMetric && (
                <>
                  {" "}
                  <span className="font-semibold text-ink">Metric:</span> {labMetric}
                </>
              )}
            </p>
          </div>
        )}
      </div>

      {/* Sticky day navigator with today highlight */}
      <WeekDayNav week={week} days={navDays} />

      {schedule.days.map((d) => (
        <section
          key={`${mode}-${d.day}`}
          id={`day-${d.day}`}
          className="day-section mt-10 scroll-mt-36"
        >
          <div className="flex gap-4 sm:gap-5">
            <div className="hidden flex-col items-center sm:flex" aria-hidden>
              <span
                className={`font-display grid size-11 shrink-0 place-items-center rounded-full text-lg font-semibold ${
                  d.label === "Rest" ? "bg-surface-3 text-ink-3" : "bg-[#0b130f] text-emerald-300"
                }`}
              >
                {d.day}
              </span>
              <span className="mt-2 w-px flex-1 bg-line" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="font-display flex flex-wrap items-center justify-between gap-2 text-xl font-semibold text-ink">
                <span className="flex flex-wrap items-center gap-2">
                  Day {d.day} <span className="text-ink-3">— {d.label}</span>
                  <DayTodayBadge week={week} day={d.day} />
                </span>
                <span className="font-sans text-sm font-normal text-ink-4 tabular-nums">
                  {d.minutes}m planned
                </span>
              </h2>
              <div className="mt-4 grid gap-3">
                {d.tasks.map((t) => (
                  <TaskShell key={t.id} taskId={t.id}>
                    <TaskCard task={t} />
                  </TaskShell>
                ))}
              </div>
            </div>
          </div>
        </section>
      ))}
    </>
  );
}
