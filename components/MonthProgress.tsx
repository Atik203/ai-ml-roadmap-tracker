"use client";

import { countByStatus, useTaskProgress } from "@/lib/progress";
import { ProgressRing } from "./ProgressRing";

/** Compact month aggregate for the dashboard's month chapter headers. */
export default function MonthProgress({
  taskIds,
  label,
}: {
  taskIds: string[];
  label: string;
}) {
  const { map } = useTaskProgress();
  const counts = countByStatus(map, taskIds);
  const covered = counts.done + counts.skipped;
  return (
    <div className="flex items-center gap-2.5">
      <ProgressRing
        done={counts.done}
        known={counts.skipped}
        total={taskIds.length}
        size={46}
        stroke={5}
        showLabel={false}
      />
      <div className="text-left">
        <p className="text-[11px] font-semibold text-ink-2 tabular-nums">
          {covered}/{taskIds.length} complete
        </p>
        <p className="text-[11px] text-ink-4">
          {counts.skipped > 0 ? `${counts.skipped} known` : label}
        </p>
      </div>
    </div>
  );
}
