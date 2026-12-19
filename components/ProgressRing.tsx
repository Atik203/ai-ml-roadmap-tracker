"use client";

import { countByStatus, useTaskProgress } from "@/lib/progress";

export function ProgressRing({
  done,
  total,
  known = 0,
  size = 64,
  stroke = 6,
  showLabel = true,
}: {
  done: number;
  total: number;
  known?: number;
  size?: number;
  stroke?: number;
  showLabel?: boolean;
}) {
  const covered = Math.min(total, done + known);
  const pct = total === 0 ? 0 : Math.round((covered / total) * 100);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${pct}% of required tasks done (${done} done, ${known} known of ${total})`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          className="stroke-line"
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
          className="stroke-[var(--accent)] transition-[stroke-dashoffset] duration-500"
        />
      </svg>
      {showLabel && (
        <span className="absolute inset-0 grid place-items-center text-xs font-bold text-ink-2 tabular-nums">
          {pct}%
        </span>
      )}
    </div>
  );
}

export function WeekRing({ taskIds }: { taskIds: string[] }) {
  const { map } = useTaskProgress();
  const counts = countByStatus(map, taskIds);
  const covered = counts.done + counts.skipped;
  return (
    <div className="flex flex-col items-center gap-1.5">
      <ProgressRing done={counts.done} known={counts.skipped} total={taskIds.length} size={84} stroke={7} />
      <span className="text-xs font-medium text-ink-3 tabular-nums">
        {covered} of {taskIds.length} done
        {counts.skipped > 0 ? ` · ${counts.skipped} known` : ""}
      </span>
    </div>
  );
}

export function DayRing({ taskIds }: { taskIds: string[] }) {
  const { map } = useTaskProgress();
  const counts = countByStatus(map, taskIds);
  return (
    <ProgressRing
      done={counts.done}
      known={counts.skipped}
      total={taskIds.length}
      size={42}
      stroke={4}
      showLabel={false}
    />
  );
}
