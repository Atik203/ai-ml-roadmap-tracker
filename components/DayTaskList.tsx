"use client";

import { useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { Task } from "@/lib/content";
import TaskCard from "./TaskCard";
import TaskShell from "./TaskShell";

const INITIAL_VISIBLE = 5;

/**
 * Day body shared by every day section. The first five tasks are always in the
 * layout; the rest stay mounted inside a `hidden` wrapper so no task is ever
 * removed from the DOM (print and deep links still see all of them). Today's
 * day starts expanded, other days start folded.
 */
export default function DayTaskList({
  week,
  day,
  tasks,
  isTodayDay,
  bookTitles,
}: {
  week: number;
  day: number;
  tasks: Task[];
  isTodayDay: boolean;
  bookTitles: Record<string, string>;
}) {
  const initial = tasks.slice(0, INITIAL_VISIBLE);
  const extra = tasks.slice(INITIAL_VISIBLE);
  const buttonRef = useRef<HTMLButtonElement | null>(null);

  // Derive the default from the current day/task count instead of syncing with
  // an effect: if today (or the task list) changes, the fold resets to the
  // sensible default without any task becoming unreachable.
  const resetKey = `${isTodayDay}:${tasks.length}`;
  const [override, setOverride] = useState<{ key: string; value: boolean } | null>(null);
  const expanded = override?.key === resetKey ? override.value : isTodayDay;

  const toggle = () => {
    setOverride({ key: resetKey, value: !expanded });
    // The button stays mounted, but focus it explicitly so Enter/Space and
    // repeated clicks never drop keyboard focus when the wrapper toggles.
    buttonRef.current?.focus();
  };

  const rendered = (list: Task[]) =>
    list.map((t) => (
      <TaskShell key={t.id} taskId={t.id}>
        <TaskCard task={t} bookTitle={t.bookRef ? bookTitles[t.bookRef.bookSlug] : undefined} />
      </TaskShell>
    ));

  return (
    <>
      <div className="mt-4 grid gap-3">{rendered(initial)}</div>
      {extra.length > 0 && (
        <>
          <div
            id={`day-${day}-extra-tasks`}
            data-day-extra
            data-week={week}
            hidden={!expanded}
            className="mt-3 grid gap-3"
          >
            {rendered(extra)}
          </div>
          <button
            ref={buttonRef}
            type="button"
            aria-expanded={expanded}
            aria-controls={`day-${day}-extra-tasks`}
            onClick={toggle}
            className="no-print mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line-2 bg-surface px-3.5 text-xs font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none sm:min-h-9"
          >
            <ChevronDown
              className={`size-3.5 transition-transform ${expanded ? "rotate-180" : ""}`}
              aria-hidden
            />
            {expanded ? "Show fewer tasks" : `Show ${extra.length} more tasks for Day ${day}`}
          </button>
        </>
      )}
    </>
  );
}
