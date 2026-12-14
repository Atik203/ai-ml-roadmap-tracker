"use client";

import { countByStatus, useTaskProgress } from "@/lib/progress";

export function ProgressRing({
  done,
  total,
  size = 64,
  stroke = 6,
  showLabel = true,
}: {
  done: number;
  total: number;
  size?: number;
  stroke?: number;
  showLabel?: boolean;
}) {
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${pct}% done (${done} of ${total})`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          className="stroke-neutral-200"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (pct / 100) * c}
          className="stroke-emerald-600 transition-all duration-500"
        />
      </svg>
      {showLabel && (
        <span className="absolute inset-0 grid place-items-center text-[11px] font-bold text-neutral-700 tabular-nums">
          {pct}%
        </span>
      )}
    </div>
  );
}

export function WeekRing({ taskIds }: { taskIds: string[] }) {
  const { map } = useTaskProgress();
  const counts = countByStatus(map, taskIds);
  return (
    <div className="flex flex-col items-center gap-1.5">
      <ProgressRing done={counts.done} total={taskIds.length} size={84} stroke={7} />
      <span className="text-[11px] font-medium text-neutral-600 tabular-nums">
        {counts.done}/{taskIds.length} done
        {counts.skipped > 0 ? ` · ${counts.skipped} known` : ""}
      </span>
    </div>
  );
}

export function DayRing({ taskIds }: { taskIds: string[] }) {
  const { map } = useTaskProgress();
  const counts = countByStatus(map, taskIds);
  return <ProgressRing done={counts.done} total={taskIds.length} size={42} stroke={4} showLabel={false} />;
}
