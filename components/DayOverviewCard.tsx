"use client";

import { ArrowUpRight, CheckCircle2, Moon } from "lucide-react";
import { countByStatus, useTaskProgress } from "@/lib/progress";
import { useTodayPosition } from "@/lib/today";
import { ProgressRing } from "./ProgressRing";

export type DayCardTask = {
  id: string;
  title: string;
  type: string;
  plannedMinutes: number;
  optional?: boolean;
  order: number;
};

// Subject/category colours only — not status colours (those live in the status tokens).
const TYPE_META: Record<string, { label: string; bar: string }> = {
  theory: { label: "Theory", bar: "bg-sky-500" },
  reading: { label: "Reading", bar: "bg-amber-500" },
  lab: { label: "Lab", bar: "bg-emerald-500" },
  math: { label: "Math", bar: "bg-violet-500" },
  software: { label: "Software", bar: "bg-orange-500" },
  "core-cs": { label: "Core CS", bar: "bg-teal-500" },
  dsa: { label: "DSA", bar: "bg-rose-500" },
  ielts: { label: "IELTS", bar: "bg-cyan-500" },
  review: { label: "Review", bar: "bg-neutral-400" },
  gate: { label: "Gate", bar: "bg-lime-500" },
  rest: { label: "Rest", bar: "bg-neutral-300" },
};

/**
 * The day card is the main "where am I / what is this day" surface. It shows
 * required-task completion as a ring, planned minutes split by task type, the
 * next open task, and a clear Today / Complete / Rest state. Today's card is
 * widened to give the next task room; whole-card tap jumps to the day section.
 */
export default function DayOverviewCard({
  week,
  day,
  label,
  minutes,
  tasks,
}: {
  week: number;
  day: number;
  label: string;
  minutes: number;
  tasks: DayCardTask[];
}) {
  const { map } = useTaskProgress();
  const pos = useTodayPosition();
  const ordered = [...tasks].sort((a, b) => a.order - b.order);
  const required = ordered.filter((t) => t.type !== "rest" && !t.optional);
  const counts = countByStatus(map, required.map((t) => t.id));
  const covered = counts.done + counts.skipped;
  const isToday = pos.week === week && pos.day === day;
  const isRest = label === "Rest" || (ordered.length > 0 && ordered.every((t) => t.type === "rest"));
  const isComplete = required.length > 0 && covered === required.length;
  const nextTask = required.find((t) => {
    const s = map[t.id] ?? "todo";
    return s !== "done" && s !== "skipped";
  });
  const remainingMins = required
    .filter((t) => {
      const s = map[t.id] ?? "todo";
      return s !== "done" && s !== "skipped";
    })
    .reduce((n, t) => n + t.plannedMinutes, 0);

  const requiredMinutes = required.reduce((n, t) => n + t.plannedMinutes, 0);
  const byType = new Map<string, number>();
  for (const t of required) byType.set(t.type, (byType.get(t.type) ?? 0) + t.plannedMinutes);
  const segments = [...byType.entries()]
    .map(([type, mins]) => ({
      type,
      minutes: mins,
      pct: requiredMinutes > 0 ? (mins / requiredMinutes) * 100 : 0,
      meta: TYPE_META[type] ?? { label: type, bar: "bg-neutral-300" },
    }))
    .filter((s) => s.pct > 0);
  const typeSummary = segments.map((s) => `${s.meta.label} ${s.minutes}m`).join(", ");

  return (
    <a
      href={`#day-${day}`}
      aria-current={isToday ? "true" : undefined}
      className={`group relative flex flex-col overflow-hidden rounded-2xl border p-4 transition hover:-translate-y-0.5 hover:border-accent hover:shadow-lg focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none ${
        isToday
          ? "col-span-2 border-accent bg-accent-soft ring-2 ring-accent/25 sm:col-span-1 xl:col-span-2"
          : isComplete
            ? "border-accent-line bg-surface ring-1 ring-accent-line/60"
            : "border-line bg-surface"
      }`}
    >
      {isToday && (
        <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-emerald-500" />
      )}

      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-bold tracking-[0.18em] text-ink-4 uppercase">Day {day}</p>
          <p className="font-display mt-0.5 truncate text-lg leading-tight font-semibold text-ink">
            {isRest ? "Rest" : label}
          </p>
        </div>
        {isToday ? (
          <span className="chip chip-emerald shrink-0">Today</span>
        ) : isComplete ? (
          <span
            className="grid size-7 shrink-0 place-items-center rounded-full bg-accent-soft text-accent ring-1 ring-accent-line"
            role="img"
            aria-label="Day done"
          >
            <CheckCircle2 className="size-4" aria-hidden />
          </span>
        ) : isRest ? (
          <Moon className="mt-1 size-4 shrink-0 text-ink-4" aria-hidden />
        ) : (
          <ArrowUpRight
            className="mt-1 size-4 shrink-0 text-ink-4 transition group-hover:text-accent"
            aria-hidden
          />
        )}
      </div>

      {isRest ? (
        <div className="mt-3 flex flex-1 flex-col justify-between gap-3">
          <p className="text-sm leading-relaxed text-ink-3">
            No planned study. Sleep, walk, or review lightly — recovery is part of the plan.
          </p>
          <p className="text-xs text-ink-4">Rest day</p>
        </div>
      ) : (
        <>
          <div className="mt-3 flex items-end justify-between gap-3">
            <div>
              <p className="font-display text-2xl leading-none font-semibold text-ink tabular-nums">
                {minutes}
                <span className="ml-1 font-sans text-xs font-medium text-ink-4">min</span>
              </p>
              <p className="day-secondary mt-1 text-xs text-ink-4 tabular-nums">
                {ordered.length} task{ordered.length === 1 ? "" : "s"} · {covered} of {required.length} done
                {counts.skipped > 0 && ` · ${counts.skipped} known`}
              </p>
            </div>
            <ProgressRing
              done={counts.done}
              known={counts.skipped}
              total={required.length}
              size={48}
              stroke={5}
              showLabel={false}
            />
          </div>

          <div
            className="day-secondary mt-3 flex h-1.5 gap-0.5 overflow-hidden rounded-full bg-surface-2"
            role="img"
            aria-label={`Planned required work by type: ${typeSummary || "none"}`}
          >
            {segments.map((s) => (
              <span
                key={s.type}
                className={`${s.meta.bar} h-full`}
                style={{ width: `${s.pct}%` }}
                title={`${s.meta.label} · ${s.minutes}m`}
              />
            ))}
          </div>

          <div className="mt-2.5 flex min-h-8 flex-1 items-start gap-1.5">
            {isComplete ? (
              <p className="text-xs leading-snug font-medium text-accent">
                Required work done
                {counts.skipped > 0 ? ` — ${counts.done} done, ${counts.skipped} known.` : "."}
              </p>
            ) : nextTask ? (
              <p className="line-clamp-2 text-xs leading-snug text-ink-3">
                <span className="font-semibold text-ink">{isToday ? "Next: " : "First: "}</span>
                {nextTask.title}
                {remainingMins > 0 && <span className="text-ink-4"> · {remainingMins}m left</span>}
              </p>
            ) : (
              <p className="text-xs text-ink-4">No required tasks.</p>
            )}
          </div>

          {isToday && (
            <span className="day-secondary mt-auto inline-flex items-center gap-1 pt-3 text-xs font-semibold text-accent">
              Open today’s plan
              <ArrowUpRight className="size-3.5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
            </span>
          )}
          {!isToday && (
            <span className="day-secondary mt-auto inline-flex items-center gap-1 pt-3 text-xs font-semibold text-ink-4 transition group-hover:text-accent">
              Open day plan
              <ArrowUpRight className="size-3.5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
            </span>
          )}
        </>
      )}

      <span className="sr-only">
        {isRest
          ? `Day ${day}: rest day.`
          : `Day ${day}, ${label}: ${minutes} minutes, ${ordered.length} tasks, ${covered} of ${required.length} required tasks done.${isToday ? " This is today." : ""}`}
      </span>
    </a>
  );
}
