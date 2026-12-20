"use client";

import { useEffect, useMemo } from "react";
import { Beaker, Lightbulb, PackageCheck } from "lucide-react";
import type { Task } from "@/lib/content";
import {
  slotWeekdayMap,
  weekdayShort,
  type FocusDays,
  type ScheduleMode,
} from "@/lib/schedule";
import { useStudyLayout } from "@/lib/use-schedule-mode";
import { useTodayPosition } from "@/lib/today";
import { useViewPrefs } from "@/lib/view-prefs";
import DayOverviewCard from "./DayOverviewCard";
import DayReading, { type WeekReadingBook, type WeekReadingChapter } from "./DayReading";
import DayTaskList from "./DayTaskList";
import { splitContiguousByWeight } from "@/lib/book-format";
import { WeekDayNav, DayTodayBadge, type DayNavItem } from "./WeekDayNav";

export type PlanDay = {
  day: number;
  label: string;
  compactLabel: string;
  minutes: number;
  taskIds: string[];
};

export type PlanSchedule = Record<ScheduleMode, PlanDay[]>;

/**
 * Day-plan surface for a week. Static pages pass every schedule combination
 * (3/4/5/6 focus days × block/balanced) as compact day lists; this island picks
 * the device's study layout so week pages stay statically generated.
 */
export default function WeekPlan({
  week,
  tasks,
  schedules,
  bookTitles,
  reading,
  keyModel,
  artifact,
  labSetup,
  labBaseline,
  labMetric,
}: {
  week: number;
  tasks: Task[];
  schedules: Record<FocusDays, PlanSchedule>;
  bookTitles: Record<string, string>;
  reading?: WeekReadingBook[];
  keyModel?: string | null;
  artifact?: string | null;
  labSetup?: string | null;
  labBaseline?: string | null;
  labMetric?: string | null;
}) {
  const { mode, focusDays, weekShape, ready } = useStudyLayout();
  const pos = useTodayPosition();
  const { prefs, update } = useViewPrefs();
  const isTodayWeek = prefs.todayOnly && pos.week === week;
  const schedule = schedules[focusDays]?.[mode] ?? schedules[5].block;
  const byId = useMemo(() => new Map(tasks.map((t) => [t.id, t])), [tasks]);
  const weekdayForSlot = useMemo(() => slotWeekdayMap(weekShape), [weekShape]);

  // Static HTML defaults to the block layout of a 5-day week; when the device
  // prefers another layout, the day sections move after hydration. Re-scroll
  // instantly to the hash target once the real layout is on screen, then once
  // more after the next frame because content-visibility sections above it can
  // expand once they become relevant.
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
  }, [ready, mode, focusDays]);

  const resolved = schedule.map((d) => ({
    ...d,
    weekday: weekdayForSlot[d.day] ?? d.day,
    tasks: d.taskIds.map((id) => byId.get(id)).filter((t): t is Task => Boolean(t)),
  }));

  // Spread this week's optional extra-reading chapters across the week's
  // study days (ordered by chapter, balanced by page count) so they appear
  // inside each day rather than only as a week-level list.
  const readingByDay = useMemo(() => {
    const out = new Map<number, WeekReadingBook[]>();
    const books = reading ?? [];
    const days = resolved.filter((d) => d.label !== "Rest").map((d) => d.day);
    if (books.length === 0 || days.length === 0) return out;
    type Entry = { book: WeekReadingBook; chapter: WeekReadingChapter };
    const entries: Entry[] = [];
    for (const book of books) {
      for (const chapter of book.chapters) entries.push({ book, chapter });
    }
    const chunks = splitContiguousByWeight(entries, (e) => e.chapter.pages ?? 1, days.length);
    chunks.forEach((chunk, i) => {
      if (chunk.length === 0) return;
      const grouped = new Map<string, WeekReadingBook>();
      for (const { book, chapter } of chunk) {
        const cur =
          grouped.get(book.slug) ??
          ({ slug: book.slug, title: book.title, author: book.author, chapters: [] } as WeekReadingBook);
        cur.chapters.push(chapter);
        grouped.set(book.slug, cur);
      }
      out.set(days[i], [...grouped.values()]);
    });
    return out;
  }, [reading, resolved]);

  const navDays: DayNavItem[] = resolved.map((d) => ({
    day: d.day,
    label: `${weekdayShort(d.weekday)} · ${d.compactLabel}`,
    minutes: d.minutes,
    taskIds: d.tasks.filter((t) => t.type !== "rest" && !t.optional).map((t) => t.id),
  }));

  return (
    <>
      {/* Week at a glance */}
      <div className="animate-rise mt-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-xl font-semibold text-ink">Week at a glance</h2>
          <p className="text-xs text-ink-4">
            Ring = required tasks done · bar = planned time by task type
          </p>
        </div>
        <div
          className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4"
          style={{ animationDelay: "60ms" }}
        >
          {resolved.map((d) => (
            <DayOverviewCard
              key={d.day}
              week={week}
              day={d.day}
              label={`${weekdayShort(d.weekday)} · ${d.label}`}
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
      <WeekDayNav
        week={week}
        days={navDays}
        onDaySelect={prefs.todayOnly ? () => update({ todayOnly: false }) : undefined}
      />

      {isTodayWeek && (
        <div className="no-print mt-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent-line bg-accent-soft px-4 py-2.5 text-sm text-ink-2">
          <span className="font-semibold text-ink">Showing only today — Day {pos.day}</span>
          <button
            type="button"
            onClick={() => update({ todayOnly: false })}
            className="inline-flex min-h-11 items-center rounded-full border border-accent bg-surface px-3.5 text-xs font-semibold text-accent transition hover:bg-accent-soft focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none sm:min-h-9"
          >
            Show full week
          </button>
        </div>
      )}

      {resolved.map((d) => {
        const isTodayDay = pos.week === week && pos.day === d.day;
        const collapsed = isTodayWeek && !isTodayDay;
        return (
          <section
            key={`${mode}-${focusDays}-${d.day}`}
            id={`day-${d.day}`}
            className="day-section mt-10 scroll-mt-36"
            data-day-collapsed={collapsed ? "true" : undefined}
            inert={collapsed || undefined}
            aria-hidden={collapsed || undefined}
          >
            {/* Keep the section (and every task inside it) mounted; only the
                body is hidden for non-today days so the DOM stays complete. */}
            <div hidden={collapsed} data-day-body>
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
                      Day {d.day} <span className="text-ink-3">· {weekdayShort(d.weekday)}</span>
                      <span className="text-ink-3">— {d.label}</span>
                      <DayTodayBadge week={week} day={d.day} />
                    </span>
                    <span className="font-sans text-sm font-normal text-ink-4 tabular-nums">
                      {d.minutes}m planned
                    </span>
                  </h2>
                  <DayReading books={readingByDay.get(d.day) ?? []} />
                  <DayTaskList
                    week={week}
                    day={d.day}
                    tasks={d.tasks}
                    isTodayDay={isTodayDay}
                    bookTitles={bookTitles}
                  />
                </div>
              </div>
            </div>
          </section>
        );
      })}
    </>
  );
}
