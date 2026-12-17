"use client";

import { useId, useRef, useState } from "react";
import { Check, Circle, FastForward, LoaderCircle, X } from "lucide-react";
import {
  clearReview,
  scheduleReview,
  useTaskProgress,
  type TaskStatus,
} from "@/lib/progress";
import Modal from "./Modal";
import { toast } from "sonner";

const OPTIONS: { value: TaskStatus; label: string; short: string; icon: typeof Circle }[] = [
  { value: "todo", label: "Todo", short: "Todo", icon: Circle },
  { value: "in_progress", label: "In Progress", short: "In Progress", icon: LoaderCircle },
  { value: "done", label: "Done", short: "Done", icon: Check },
  { value: "skipped", label: "Known", short: "Known", icon: FastForward },
];

const ACTIVE: Record<TaskStatus, string> = {
  todo: "bg-surface-3 text-ink",
  in_progress: "bg-amber-400 text-amber-950",
  done: "bg-emerald-700 text-white",
  skipped: "bg-slate-600 text-white",
};

type DialogKind = "known" | "done" | null;

export default function StatusToggle({
  taskId,
  title,
  taskType,
}: {
  taskId: string;
  title?: string;
  taskType?: string;
}) {
  const { map, notes, setStatus, setStatusWithNote } = useTaskProgress();
  const status = map[taskId] ?? "todo";
  const [dialog, setDialog] = useState<DialogKind>(null);
  const [evidence, setEvidence] = useState("");
  const [attempt, setAttempt] = useState("");
  const [verified, setVerified] = useState("");
  const baseId = useId();
  const knownTitleId = `${baseId}-known-title`;
  const knownDescId = `${baseId}-known-desc`;
  const knownHelpId = `${baseId}-known-help`;
  const doneTitleId = `${baseId}-done-title`;
  const doneDescId = `${baseId}-done-desc`;
  const knownInputRef = useRef<HTMLTextAreaElement>(null);
  const attemptRef = useRef<HTMLTextAreaElement>(null);
  const verifiedRef = useRef<HTMLTextAreaElement>(null);
  const buttonRefs = useRef<Partial<Record<TaskStatus, HTMLButtonElement | null>>>({});

  const shortTitle = title
    ? title.length > 64
      ? `${title.slice(0, 61)}…`
      : title
    : taskId;

  const focusCurrentStatus = () => {
    window.setTimeout(() => buttonRefs.current[status]?.focus(), 0);
  };

  const closeDialog = () => {
    setDialog(null);
    focusCurrentStatus();
  };

  const finishDone = () => {
    setStatus(taskId, "done");
    if (taskType === "dsa") scheduleReview(taskId, title ?? taskId);
  };

  const openKnown = () => {
    setEvidence(notes[taskId]?.knownEvidence ?? "");
    setDialog("known");
  };

  const openDoneGate = () => {
    setAttempt(notes[taskId]?.attempt ?? "");
    setVerified(notes[taskId]?.verified ?? "");
    setDialog("done");
  };

  const confirmKnown = () => {
    const clean = evidence.trim();
    if (clean.length < 10) return;
    const merged = { ...(notes[taskId] ?? {}), known: true, knownEvidence: clean };
    setStatusWithNote(taskId, "skipped", merged);
    if (taskType === "dsa") clearReview(taskId);
    toast.success("Marked Known", { description: "Evidence saved with this task." });
    setDialog(null);
    focusCurrentStatus();
  };

  const confirmDone = () => {
    const a = attempt.trim();
    const v = verified.trim();
    if (!a || !v) return;
    const merged = { ...(notes[taskId] ?? {}), attempt: a, verified: v, known: false };
    setStatusWithNote(taskId, "done", merged);
    if (taskType === "dsa") scheduleReview(taskId, title ?? taskId);
    toast.success("Marked Done", { description: "Attempt + verification saved." });
    setDialog(null);
    focusCurrentStatus();
  };

  const select = (value: TaskStatus) => {
    if (value === "skipped") {
      openKnown();
      return;
    }
    if (value === "done" && status !== "done") {
      // Task-level Done goes through the AI-native reflection gate. Project
      // checklist rows (no taskType) toggle directly.
      if (!taskType) {
        setStatus(taskId, "done");
        return;
      }
      const note = notes[taskId];
      if (note?.attempt?.trim() && note?.verified?.trim()) {
        finishDone();
        return;
      }
      openDoneGate();
      return;
    }
    setStatus(taskId, value);
    if (taskType === "dsa") {
      if (value === "done") scheduleReview(taskId, title ?? taskId);
      if (value === "todo") clearReview(taskId);
    }
  };

  const onGroupKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
      return;
    }
    e.preventDefault();
    const idx = OPTIONS.findIndex((o) => o.value === status);
    let nextIdx = idx;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") nextIdx = (idx + 1) % OPTIONS.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") nextIdx = (idx - 1 + OPTIONS.length) % OPTIONS.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = OPTIONS.length - 1;
    buttonRefs.current[OPTIONS[nextIdx].value]?.focus();
  };

  const doneInitialRef = !attempt.trim() ? attemptRef : verifiedRef;
  const knownTooShort = evidence.trim().length < 10;
  const doneIncomplete = !attempt.trim() || !verified.trim();

  return (
    <>
      <div
        role="group"
        aria-label={title ? `Task status for ${shortTitle}` : "Task status"}
        onKeyDown={onGroupKeyDown}
        className="inline-flex shrink-0 overflow-hidden rounded-full border border-line-2 bg-surface shadow-sm"
      >
        {OPTIONS.map(({ value, label, short, icon: Icon }) => (
          <button
            key={value}
            ref={(el) => {
              buttonRefs.current[value] = el;
            }}
            type="button"
            tabIndex={status === value ? 0 : -1}
            aria-pressed={status === value}
            aria-label={`Mark "${shortTitle}" as ${label}`}
            title={
              value === "skipped"
                ? "Known — skip only with evidence of prior mastery"
                : value === "done"
                  ? "Done — requires a logged attempt + verification"
                  : label
            }
            onClick={() => select(value)}
            className={`inline-flex min-h-11 items-center gap-1 px-2.5 text-[11px] font-semibold whitespace-nowrap transition focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none focus-visible:ring-inset lg:min-h-0 lg:px-3 lg:py-1.5 lg:text-xs ${
              status === value ? ACTIVE[value] : "text-ink-4 hover:bg-surface-2 hover:text-ink"
            }`}
          >
            <Icon className="size-3.5" aria-hidden />
            <span className="hidden sm:inline">{label}</span>
            <span className="sm:hidden">{short}</span>
          </button>
        ))}
      </div>

      {dialog === "known" && (
        <Modal
          labelledBy={knownTitleId}
          describedBy={knownDescId}
          onClose={closeDialog}
          initialFocusRef={knownInputRef}
        >
          <div className="flex items-start justify-between gap-3">
            <h3 id={knownTitleId} className="text-base font-semibold text-ink">
              {status === "skipped" ? "Edit Known evidence" : "Mark as Known — evidence required"}
            </h3>
            <button
              type="button"
              onClick={closeDialog}
              aria-label="Close dialog"
              className="grid size-11 shrink-0 place-items-center rounded-lg text-ink-4 transition hover:bg-surface-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
          <p className="mt-1 text-sm font-medium text-ink-2">{shortTitle}</p>
          <p id={knownDescId} className="mt-2 text-sm leading-relaxed text-ink-3">
            Known is for topics you can already prove (diagnostic, shipped code, a
            passing test). It is counted separately from Done. Point to the evidence —
            a repo file, test, or artifact — in at least a short phrase.
          </p>
          <label htmlFor={`${baseId}-evidence`} className="mt-4 block text-xs font-semibold text-ink-2">
            Evidence of prior mastery
          </label>
          <textarea
            id={`${baseId}-evidence`}
            ref={knownInputRef}
            value={evidence}
            onChange={(e) => setEvidence(e.target.value)}
            rows={3}
            maxLength={500}
            aria-describedby={knownHelpId}
            placeholder="e.g. week01 diagnostic passed; solution in repo labs/month-01 (solve_orders) + pytest green"
            className="mt-1.5 w-full rounded-xl border border-line-2 bg-surface px-3 py-2.5 text-sm text-ink focus:border-accent focus:ring-2 focus:ring-accent/30 focus:outline-none"
          />
          <p id={knownHelpId} aria-live="polite" className="mt-1 text-xs text-ink-4 tabular-nums">
            {knownTooShort
              ? `${Math.max(0, 10 - evidence.trim().length)} more character(s) needed`
              : "Evidence recorded with this task."}
          </p>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={closeDialog}
              className="inline-flex min-h-11 items-center rounded-full border border-line-2 px-4 text-sm font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={confirmKnown}
              disabled={knownTooShort}
              className="inline-flex min-h-11 items-center rounded-full bg-slate-700 px-4 text-sm font-semibold text-white transition hover:bg-slate-800 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
            >
              {status === "skipped" ? "Save evidence" : "Confirm Known"}
            </button>
          </div>
        </Modal>
      )}

      {dialog === "done" && (
        <Modal
          labelledBy={doneTitleId}
          describedBy={doneDescId}
          onClose={closeDialog}
          initialFocusRef={doneInitialRef}
        >
          <div className="flex items-start justify-between gap-3">
            <h3 id={doneTitleId} className="text-base font-semibold text-ink">
              Mark as Done — log attempt + verification
            </h3>
            <button
              type="button"
              onClick={closeDialog}
              aria-label="Close dialog"
              className="grid size-11 shrink-0 place-items-center rounded-lg text-ink-4 transition hover:bg-surface-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
          <p className="mt-1 text-sm font-medium text-ink-2">{shortTitle}</p>
          <p id={doneDescId} className="mt-2 text-sm leading-relaxed text-ink-3">
            The AI-native protocol records two things before Done counts: what you
            attempted AI-off, and how you verified the result. Both are saved with the
            task and sync to your account.
          </p>
          <label htmlFor={`${baseId}-attempt`} className="mt-4 block text-xs font-semibold text-ink-2">
            What I attempted before using AI
          </label>
          <textarea
            id={`${baseId}-attempt`}
            ref={attemptRef}
            value={attempt}
            onChange={(e) => setAttempt(e.target.value)}
            rows={2}
            maxLength={500}
            placeholder="My first approach / pattern / invariant in my own words…"
            className="mt-1.5 w-full rounded-xl border border-line-2 bg-surface px-3 py-2.5 text-sm text-ink focus:border-accent focus:ring-2 focus:ring-accent/30 focus:outline-none"
          />
          <label htmlFor={`${baseId}-verified`} className="mt-3 block text-xs font-semibold text-ink-2">
            How I verified it (ran / tested / measured)
          </label>
          <textarea
            id={`${baseId}-verified`}
            value={verified}
            onChange={(e) => setVerified(e.target.value)}
            rows={2}
            maxLength={500}
            ref={verifiedRef}
            placeholder="Verified by: ran tests / edge cases checked / metric value…"
            className="mt-1.5 w-full rounded-xl border border-line-2 bg-surface px-3 py-2.5 text-sm text-ink focus:border-accent focus:ring-2 focus:ring-accent/30 focus:outline-none"
          />
          {doneIncomplete && (
            <p className="mt-2 text-xs text-warn" role="status">
              Both fields are required. If you have not attempted it yet, cancel and set
              the task to In Progress first.
            </p>
          )}
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={closeDialog}
              className="inline-flex min-h-11 items-center rounded-full border border-line-2 px-4 text-sm font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={confirmDone}
              disabled={doneIncomplete}
              className="inline-flex min-h-11 items-center rounded-full bg-emerald-700 px-4 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
            >
              Save &amp; mark Done
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
