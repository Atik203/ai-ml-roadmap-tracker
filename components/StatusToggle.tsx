"use client";

import { useEffect, useId, useState } from "react";
import { Check, Circle, FastForward, LoaderCircle, X } from "lucide-react";
import { clearReview, scheduleReview, useTaskProgress, type TaskStatus } from "@/lib/progress";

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

export default function StatusToggle({
  taskId,
  title,
  taskType,
}: {
  taskId: string;
  title?: string;
  taskType?: string;
}) {
  const { map, notes, setStatus, saveNote } = useTaskProgress();
  const status = map[taskId] ?? "todo";
  const [knownOpen, setKnownOpen] = useState(false);
  const [evidence, setEvidence] = useState("");
  const evidenceId = useId();
  const shortTitle = title
    ? title.length > 64
      ? `${title.slice(0, 61)}…`
      : title
    : taskId;

  useEffect(() => {
    if (!knownOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setKnownOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [knownOpen]);

  const confirmKnown = () => {
    saveNote(taskId, {
      ...(notes[taskId] ?? {}),
      known: true,
      knownEvidence: evidence.trim(),
    });
    setStatus(taskId, "skipped");
    if (taskType === "dsa") clearReview(taskId);
    setKnownOpen(false);
  };

  return (
    <>
      <div
        role="group"
        aria-label={title ? `Task status for ${shortTitle}` : "Task status"}
        className="inline-flex shrink-0 overflow-hidden rounded-full border border-neutral-300 bg-white shadow-sm"
      >
        {OPTIONS.map(({ value, label, short, icon: Icon }) => (
          <button
            key={value}
            type="button"
            aria-pressed={status === value}
            aria-label={`Mark "${shortTitle}" as ${label}`}
            title={
              value === "skipped"
                ? "Known — skip only with evidence of prior mastery (dialog)"
                : label
            }
            onClick={() => {
              if (value === "skipped" && status !== "skipped") {
                setEvidence(notes[taskId]?.knownEvidence ?? "");
                setKnownOpen(true);
                return;
              }
              setStatus(taskId, value);
              if (taskType === "dsa") {
                if (value === "done") scheduleReview(taskId, title ?? taskId);
                if (value === "todo") clearReview(taskId);
              }
            }}
            className={`inline-flex min-h-11 items-center gap-1 px-2.5 text-[11px] font-semibold whitespace-nowrap transition focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-inset focus-visible:outline-none lg:min-h-0 lg:px-3 lg:py-1.5 lg:text-xs ${
              status === value ? ACTIVE[value] : "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800"
            }`}
          >
            <Icon className="size-3.5" aria-hidden />
            <span className="hidden sm:inline">{label}</span>
            <span className="sm:hidden">{short}</span>
          </button>
        ))}
      </div>

      {knownOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setKnownOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${evidenceId}-title`}
            className="w-full max-w-md rounded-3xl bg-white p-5 shadow-2xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <h3 id={`${evidenceId}-title`} className="text-base font-semibold text-neutral-900">
                Mark as Known — evidence required
              </h3>
              <button
                type="button"
                onClick={() => setKnownOpen(false)}
                aria-label="Cancel"
                className="grid size-9 shrink-0 place-items-center rounded-lg text-neutral-500 transition hover:bg-neutral-100 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
            <p className="mt-1 text-sm font-medium text-neutral-800">{shortTitle}</p>
            <p className="mt-2 text-sm leading-relaxed text-neutral-600">
              Known is for topics you can already prove (diagnostic, shipped code, a
              passing test). It is counted separately from Done. Point to the evidence —
              a repo file, test, or artifact — in at least a short phrase.
            </p>
            <label htmlFor={evidenceId} className="mt-4 block text-xs font-semibold text-neutral-700">
              Evidence of prior mastery
            </label>
            <textarea
              id={evidenceId}
              autoFocus
              value={evidence}
              onChange={(e) => setEvidence(e.target.value)}
              rows={3}
              maxLength={500}
              placeholder="e.g. week01 diagnostic passed; solution in repo labs/month-01 (solve_orders) + pytest green"
              className="mt-1.5 w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-sm focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/30 focus:outline-none"
            />
            <p className="mt-1 text-xs text-neutral-500 tabular-nums">
              {evidence.trim().length < 10
                ? `${Math.max(0, 10 - evidence.trim().length)} more character(s) needed`
                : "Evidence recorded with this task."}
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setKnownOpen(false)}
                className="inline-flex min-h-11 items-center rounded-full border border-neutral-300 px-4 text-sm font-semibold text-neutral-700 transition hover:border-emerald-600 hover:text-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmKnown}
                disabled={evidence.trim().length < 10}
                className="inline-flex min-h-11 items-center rounded-full bg-slate-700 px-4 text-sm font-semibold text-white transition hover:bg-slate-800 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
              >
                Confirm Known
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
