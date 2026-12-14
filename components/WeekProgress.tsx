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
  return (
    <div>
      <div className="flex items-baseline justify-between text-xs">
        <span className="font-medium text-neutral-600">
          {counts.done}/{taskIds.length} done
          {counts.in_progress > 0 && (
            <span className="text-amber-600"> · {counts.in_progress} in progress</span>
          )}
        </span>
        <span className="font-semibold text-emerald-700">
          {taskIds.length === 0 ? 0 : Math.round((counts.done / taskIds.length) * 100)}%
        </span>
      </div>
      <ProgressBar done={counts.done} total={taskIds.length} className="mt-1.5" label={label} />
    </div>
  );
}
