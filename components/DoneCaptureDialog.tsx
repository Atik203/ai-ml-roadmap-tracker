"use client";

import { useId, useRef, useState } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";
import {
  scheduleReview,
  useTaskProgress,
  type TaskNote,
  type TaskStatus,
} from "@/lib/progress";
import Modal from "./Modal";

/**
 * The single capture surface for "Attempt (before AI)" + "Verification".
 *
 * - `mode="done"`: the Done transition gate — both fields are required before
 *   the status is written to Done.
 * - `mode="edit"`: the current status is kept; only the note is rewritten.
 *
 * Both modes use one `setStatusWithNote` write and one `task-${taskId}` toast so
 * repeat actions replace each other instead of stacking.
 */
export default function DoneCaptureDialog({
  taskId,
  title,
  taskType,
  status,
  attempt,
  verified,
  note,
  mode,
  onClose,
  onSaved,
}: {
  taskId: string;
  title: string;
  taskType?: string;
  status: TaskStatus;
  attempt: string;
  verified: string;
  note: TaskNote;
  mode: "done" | "edit";
  onClose: () => void;
  onSaved?: () => void;
}) {
  const { setStatusWithNote } = useTaskProgress();
  const [attemptValue, setAttemptValue] = useState(attempt);
  const [verifiedValue, setVerifiedValue] = useState(verified);
  const baseId = useId();
  const titleId = `${baseId}-done-title`;
  const descId = `${baseId}-done-desc`;
  const attemptId = `${baseId}-attempt`;
  const verifiedId = `${baseId}-verified`;
  const attemptRef = useRef<HTMLTextAreaElement>(null);
  const verifiedRef = useRef<HTMLTextAreaElement>(null);

  const isDoneMode = mode === "done";
  // Done needs both fields; editing an in_progress/done note needs the attempt.
  const doneIncomplete = isDoneMode
    ? !attemptValue.trim() || !verifiedValue.trim()
    : !attemptValue.trim();
  const initialFocusRef = !attemptValue.trim()
    ? attemptRef
    : !verifiedValue.trim()
      ? verifiedRef
      : attemptRef;

  const save = () => {
    const a = attemptValue.trim();
    const v = verifiedValue.trim();
    if (doneIncomplete) return;

    const nextNote: TaskNote = { ...note, attempt: a, verified: v, known: false };
    setStatusWithNote(taskId, isDoneMode ? "done" : status, nextNote);
    if (isDoneMode && taskType === "dsa") scheduleReview(taskId, title);
    toast.success(isDoneMode ? "Marked Done" : "Attempt & verification saved", {
      id: `task-${taskId}`,
      description: isDoneMode
        ? "Attempt + verification saved."
        : "Updated on this task.",
    });
    onSaved?.();
    onClose();
  };

  return (
    <Modal
      labelledBy={titleId}
      describedBy={descId}
      onClose={onClose}
      initialFocusRef={initialFocusRef}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 id={titleId} className="text-base font-semibold text-ink">
          {isDoneMode
            ? "Mark as Done — log attempt + verification"
            : "Edit attempt & verification"}
        </h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="grid size-11 shrink-0 place-items-center rounded-lg text-ink-4 transition hover:bg-surface-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
      <p className="mt-1 text-sm font-medium text-ink-2">{title}</p>
      <p id={descId} className="mt-2 text-sm leading-relaxed text-ink-3">
        {isDoneMode
          ? "The AI-native protocol records two things before Done counts: what you attempted AI-off, and how you verified the result. Both are saved with the task and sync to your account."
          : "Update what you attempted before AI and how you verified it. Your status stays the same."}
      </p>
      <label htmlFor={attemptId} className="mt-4 block text-xs font-semibold text-ink-2">
        Attempt (before AI)
      </label>
      <textarea
        id={attemptId}
        ref={attemptRef}
        value={attemptValue}
        onChange={(e) => setAttemptValue(e.target.value)}
        rows={2}
        maxLength={500}
        placeholder="My first approach / pattern / invariant in my own words…"
        className="mt-1.5 w-full rounded-xl border border-line-2 bg-surface px-3 py-2.5 text-sm text-ink focus:border-accent focus:ring-2 focus:ring-accent/30 focus:outline-none"
      />
      <label htmlFor={verifiedId} className="mt-3 block text-xs font-semibold text-ink-2">
        Verification (ran / tested / measured)
      </label>
      <textarea
        id={verifiedId}
        ref={verifiedRef}
        value={verifiedValue}
        onChange={(e) => setVerifiedValue(e.target.value)}
        rows={2}
        maxLength={500}
        placeholder="Verified by: ran tests / edge cases checked / metric value…"
        className="mt-1.5 w-full rounded-xl border border-line-2 bg-surface px-3 py-2.5 text-sm text-ink focus:border-accent focus:ring-2 focus:ring-accent/30 focus:outline-none"
      />
      {doneIncomplete && (
        <p className="mt-2 text-xs text-warn" role="status">
          {isDoneMode
            ? "Both fields are required. If you have not attempted it yet, cancel and set the task to In Progress first."
            : "Log your attempt before AI to save this note."}
        </p>
      )}
      <div className="mt-4 flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex min-h-11 items-center rounded-full border border-line-2 px-4 text-sm font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={save}
          disabled={doneIncomplete}
          className="inline-flex min-h-11 items-center rounded-full bg-emerald-700 px-4 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isDoneMode ? "Save & mark Done" : "Save note"}
        </button>
      </div>
    </Modal>
  );
}
