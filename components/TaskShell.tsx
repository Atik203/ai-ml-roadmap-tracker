"use client";

import type { ReactNode } from "react";
import { useTaskProgress } from "@/lib/progress";

/**
 * Lightweight wrapper around a server-rendered TaskCard. Adds the #task-<id>
 * anchor (command palette / Today links), exposes the task's status for the
 * "Hide completed" CSS filter and enables compact-mode selectors.
 */
export default function TaskShell({ taskId, children }: { taskId: string; children: ReactNode }) {
  const { map } = useTaskProgress();
  const status = map[taskId] ?? "todo";
  return (
    <div
      id={`task-${taskId}`}
      data-task-shell
      data-status={status}
      className="task-shell scroll-mt-32"
    >
      {children}
    </div>
  );
}
