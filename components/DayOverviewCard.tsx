"use client";

import { Moon } from "lucide-react";
import { countByStatus, useTaskProgress } from "@/lib/progress";
import ProgressBar from "./ProgressBar";

export default function DayOverviewCard({
  day,
  label,
  minutes,
  taskIds,
}: {
  day: number;
  label: string;
  minutes: number;
  taskIds: string[];
}) {
  const { map } = useTaskProgress();
  const counts = countByStatus(map, taskIds.filter((id) => id));
  const isRest = label === "Rest";

  return (
    <a
      href={`#day-${day}`}
      className="group rounded-2xl border border-neutral-200/90 bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,20,0.05)] transition hover:-translate-y-0.5 hover:border-emerald-600/50 hover:shadow focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none sm:p-4"
    >
      <span className="flex items-center justify-between">
        <span className="font-display text-lg leading-none font-semibold">Day {day}</span>
        {isRest && <Moon className="size-4 text-neutral-400" aria-hidden />}
      </span>
      <span className="mt-1 block truncate text-xs font-medium text-neutral-500">{label}</span>
      <span className="mt-2 block text-[11px] text-neutral-500 tabular-nums">
        {minutes}m · {taskIds.length} tasks
      </span>
      {!isRest && (
        <>
          <ProgressBar done={counts.done} total={taskIds.length} className="mt-2.5" label={`Day ${day} progress`} />
          <span className="mt-1.5 block text-[11px] font-medium text-neutral-500 tabular-nums">
            {counts.done}/{taskIds.length} done
          </span>
        </>
      )}
    </a>
  );
}
