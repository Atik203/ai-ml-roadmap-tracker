"use client";

import { useEffect, useState } from "react";

export type TaskStatus = "todo" | "in_progress" | "done";

const KEY = "roadmap-progress-v1";
const LABELS: Record<TaskStatus, string> = {
  todo: "Todo",
  in_progress: "In Progress",
  done: "Done",
};
const ACTIVE: Record<TaskStatus, string> = {
  todo: "bg-neutral-200 text-neutral-800",
  in_progress: "bg-amber-400 text-neutral-900",
  done: "bg-emerald-600 text-white",
};

function loadAll(): Record<string, TaskStatus> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Record<string, TaskStatus>;
  } catch {
    return {};
  }
}

export default function StatusToggle({ taskId }: { taskId: string }) {
  const [status, setStatus] = useState<TaskStatus>("todo");

  useEffect(() => {
    setStatus(loadAll()[taskId] ?? "todo");
  }, [taskId]);

  function change(next: TaskStatus) {
    setStatus(next);
    const all = loadAll();
    all[taskId] = next;
    localStorage.setItem(KEY, JSON.stringify(all));
  }

  return (
    <div className="inline-flex overflow-hidden rounded-full border border-neutral-300 text-xs font-medium">
      {(Object.keys(LABELS) as TaskStatus[]).map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => change(s)}
          aria-pressed={status === s}
          className={`px-3 py-1.5 transition ${
            status === s ? ACTIVE[s] : "bg-white text-neutral-600 hover:bg-neutral-100"
          }`}
        >
          {LABELS[s]}
        </button>
      ))}
    </div>
  );
}
