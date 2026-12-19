"use client";

import { useState } from "react";
import { Check, SquarePen } from "lucide-react";
import { useTaskProgress } from "@/lib/progress";
import DoneCaptureDialog from "./DoneCaptureDialog";

/**
 * Read-only view of the attempt + verification stored on a task note. This is
 * the only summary on the card; editing goes through DoneCaptureDialog so
 * there is a single capture surface. The `task-note-summary` class is not in
 * compact mode's hide list, so the summary and its edit button stay reachable.
 */
export default function TaskNoteSummary({
  taskId,
  title,
  taskType,
}: {
  taskId: string;
  title: string;
  taskType: string;
}) {
  const { map, notes } = useTaskProgress();
  const [editing, setEditing] = useState(false);
  const status = map[taskId] ?? "todo";
  const note = notes[taskId];
  const attemptLogged = !!note?.attempt?.trim();
  const verifiedLogged = !!note?.verified?.trim();
  const visible = status === "in_progress" || status === "done";

  if (!taskType || !visible) return null;

  return (
    <>
      <div className="task-note-summary mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-3">
        <p className="flex items-center gap-1">
          <span className={attemptLogged ? "text-accent" : "text-ink-4"}>
            Attempt logged {attemptLogged ? <Check className="inline size-3.5 align-[-2px]" aria-hidden /> : "—"}
          </span>
          <span aria-hidden>·</span>
          <span className={verifiedLogged ? "text-accent" : "text-ink-4"}>
            Verification logged {verifiedLogged ? <Check className="inline size-3.5 align-[-2px]" aria-hidden /> : "—"}
          </span>
        </p>
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="inline-flex min-h-11 items-center gap-1 rounded-full border border-line-2 px-3 font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
        >
          <SquarePen className="size-3.5" aria-hidden /> Edit attempt &amp; verification
        </button>
      </div>
      {editing && (
        <DoneCaptureDialog
          taskId={taskId}
          title={title}
          taskType={taskType}
          status={status}
          attempt={note?.attempt ?? ""}
          verified={note?.verified ?? ""}
          note={note ?? {}}
          mode="edit"
          onClose={() => setEditing(false)}
        />
      )}
    </>
  );
}
