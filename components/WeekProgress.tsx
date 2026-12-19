"use client";

import { countByStatus, useTaskProgress } from "@/lib/progress";
import ProgressBar from "./ProgressBar";

export default function WeekProgress({
  taskIds,
  label = "Weekly progress",
}: {
  taskIds: string[];
  label?: string;
}) {
  const { map } = useTaskProgress();
  const counts = countByStatus(map, taskIds);
  const covered = counts.done + counts.skipped;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="font-medium text-ink-3">
          {covered} of {taskIds.length} done
          {counts.skipped > 0 && <span className="text-ink-4"> · {counts.skipped} known</span>}
          {counts.in_progress > 0 && (
            <span className="text-status-progress"> · {counts.in_progress} in progress</span>
          )}
        </span>
        <span className="font-semibold text-accent tabular-nums">
          {taskIds.length === 0 ? 0 : Math.round((covered / taskIds.length) * 100)}%
        </span>
      </div>
      <ProgressBar
        done={counts.done}
        known={counts.skipped}
        total={taskIds.length}
        className="mt-1.5"
        label={label}
      />
    </div>
  );
}
