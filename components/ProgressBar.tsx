export default function ProgressBar({
  done,
  total,
  known = 0,
  className = "",
  barClassName = "bg-emerald-500",
  label = "Progress",
}: {
  done: number;
  total: number;
  known?: number;
  className?: string;
  barClassName?: string;
  label?: string;
}) {
  const covered = Math.min(total, done + known);
  const pct = total === 0 ? 0 : Math.min(100, Math.round((covered / total) * 100));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`h-1.5 overflow-hidden rounded-full bg-line ${className}`}
    >
      <div
        className={`h-full rounded-full transition-[width] duration-500 ${barClassName}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
