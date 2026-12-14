"use client";

import { Check, Circle, FastForward, LoaderCircle } from "lucide-react";
import { useTaskProgress, type TaskStatus } from "@/lib/progress";

const OPTIONS: { value: TaskStatus; label: string; short: string; icon: typeof Circle }[] = [
  { value: "todo", label: "Todo", short: "Todo", icon: Circle },
  { value: "in_progress", label: "In Progress", short: "Doing", icon: LoaderCircle },
  { value: "done", label: "Done", short: "Done", icon: Check },
  { value: "skipped", label: "Known", short: "Known", icon: FastForward },
];

const ACTIVE: Record<TaskStatus, string> = {
  todo: "bg-neutral-200 text-neutral-800",
  in_progress: "bg-amber-400 text-amber-950",
  done: "bg-emerald-700 text-white",
  skipped: "bg-slate-600 text-white",
};

export default function StatusToggle({ taskId }: { taskId: string }) {
  const { map, setStatus } = useTaskProgress();
  const status = map[taskId] ?? "todo";

  return (
    <div
      role="group"
      aria-label="Task status"
      className="inline-flex shrink-0 overflow-hidden rounded-full border border-neutral-300 bg-white shadow-sm"
    >
      {OPTIONS.map(({ value, label, short, icon: Icon }) => (
        <button
          key={value}
          type="button"
          aria-pressed={status === value}
          title={value === "skipped" ? "Known — skip (already mastered)" : label}
          onClick={() => setStatus(taskId, value)}
          className={`inline-flex min-h-11 items-center gap-1 px-2.5 text-[11px] font-semibold whitespace-nowrap transition focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none sm:min-h-0 sm:px-3 sm:py-1.5 sm:text-xs ${
            status === value ? ACTIVE[value] : "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800"
          }`}
        >
          <Icon className="size-3.5" aria-hidden />
          <span className="hidden sm:inline">{label}</span>
          <span className="sm:hidden">{short}</span>
        </button>
      ))}
    </div>
  );
}
