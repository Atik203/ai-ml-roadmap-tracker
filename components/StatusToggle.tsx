"use client";

import { Check, Circle, LoaderCircle } from "lucide-react";
import { useTaskProgress, type TaskStatus } from "@/lib/progress";

const OPTIONS: { value: TaskStatus; label: string; icon: typeof Circle }[] = [
  { value: "todo", label: "Todo", icon: Circle },
  { value: "in_progress", label: "In Progress", icon: LoaderCircle },
  { value: "done", label: "Done", icon: Check },
];

const ACTIVE: Record<TaskStatus, string> = {
  todo: "bg-neutral-200 text-neutral-800",
  in_progress: "bg-amber-400 text-amber-950",
  done: "bg-emerald-700 text-white",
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
      {OPTIONS.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          aria-pressed={status === value}
          onClick={() => setStatus(taskId, value)}
          className={`flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap transition focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none sm:px-3 sm:text-xs ${
            status === value ? ACTIVE[value] : "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800"
          }`}
        >
          <Icon className="size-3.5" aria-hidden />
          <span className="hidden sm:inline">{label}</span>
          <span className="sm:hidden">{label === "In Progress" ? "Doing" : label}</span>
        </button>
      ))}
    </div>
  );
}
