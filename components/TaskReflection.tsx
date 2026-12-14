"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { useTaskProgress } from "@/lib/progress";

const PROMPTS: Record<
  string,
  { attemptLabel: string; verifiedLabel: string; attemptPh: string; verifiedPh: string }
> = {
  dsa: {
    attemptLabel: "What I attempted before using AI",
    verifiedLabel: "How I verified the solution",
    attemptPh: "My first approach (pattern + invariant in my own words): …",
    verifiedPh: "Verified by: ran tests / stated complexity / edge cases checked …",
  },
  ielts: {
    attemptLabel: "What I produced before checking",
    verifiedLabel: "Feedback or descriptors I checked against",
    attemptPh: "My timed draft/plan produced unaided: …",
    verifiedPh: "Checked against: band descriptors / Write & Improve / recording review …",
  },
  lab: {
    attemptLabel: "What I built/tried before using AI",
    verifiedLabel: "How I verified (ran / measured / asserted)",
    attemptPh: "I built/tried first: …",
    verifiedPh: "Verified by: ran notebook / metric value / assert output …",
  },
  software: {
    attemptLabel: "What I implemented before using AI",
    verifiedLabel: "How I verified (tests / run)",
    attemptPh: "My first implementation approach: …",
    verifiedPh: "Verified by: test suite / manual run / error paths …",
  },
  review: {
    attemptLabel: "What I recalled before re-checking",
    verifiedLabel: "Evidence I checked it against",
    attemptPh: "Recalled unaided: …",
    verifiedPh: "Checked by: demo / metrics / clean-checkout run …",
  },
  gate: {
    attemptLabel: "What I recalled before re-checking",
    verifiedLabel: "Evidence I checked it against",
    attemptPh: "Recalled unaided: …",
    verifiedPh: "Checked by: demo / metrics / clean-checkout run …",
  },
};

const DEFAULT_PROMPT = {
  attemptLabel: "What I attempted before using AI",
  verifiedLabel: "How I verified the result",
  attemptPh: "I attempted before AI: …",
  verifiedPh: "Verified by: ran / tested / measured …",
};

/**
 * AI-native protocol reflection. Captured on In Progress (attempt BEFORE AI
 * is consulted) and completed on Done/Known — both fields are required to
 * save a Done reflection. Stored in task_progress.note JSON (local + Supabase).
 */
export default function TaskReflection({
  taskId,
  taskType,
}: {
  taskId: string;
  taskType: string;
}) {
  const { map, notes, saveNote } = useTaskProgress();
  const [attempt, setAttempt] = useState("");
  const [verified, setVerified] = useState("");
  const [saved, setSaved] = useState(false);
  const status = map[taskId] ?? "todo";

  useEffect(() => {
    const n = notes[taskId];
    if (n) {
      setAttempt((prev) => (n.attempt && prev !== n.attempt ? n.attempt : prev));
      setVerified((prev) => (n.verified && prev !== n.verified ? n.verified : prev));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notes, taskId]);

  if (taskType === "rest") return null;
  if (status !== "in_progress" && status !== "done" && status !== "skipped") return null;

  const p = PROMPTS[taskType] ?? DEFAULT_PROMPT;
  const isFinal = status === "done" || status === "skipped";
  const canSave = isFinal
    ? attempt.trim().length > 0 && verified.trim().length > 0
    : attempt.trim().length > 0;

  return (
    <div className="mt-3 rounded-xl border border-dashed border-emerald-700/30 bg-emerald-50/50 p-3">
      <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-emerald-800 uppercase">
        <Sparkles className="size-3.5" aria-hidden />
        {status === "in_progress"
          ? "AI protocol — log your attempt before using AI"
          : "AI protocol — 20-second reflection"}
      </p>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        <input
          type="text"
          value={attempt}
          onChange={(e) => setAttempt(e.target.value)}
          placeholder={p.attemptPh}
          aria-label={p.attemptLabel}
          maxLength={500}
          className="min-h-11 rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-xs focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/30 focus:outline-none lg:min-h-0"
        />
        <input
          type="text"
          value={verified}
          onChange={(e) => setVerified(e.target.value)}
          placeholder={p.verifiedPh}
          aria-label={p.verifiedLabel}
          maxLength={500}
          disabled={status === "in_progress"}
          className="min-h-11 rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-xs focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/30 focus:outline-none disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-400 lg:min-h-0"
        />
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={!canSave}
          onClick={() => {
            saveNote(taskId, {
              attempt: attempt.trim(),
              verified: verified.trim(),
              known: status === "skipped",
            });
            setSaved(true);
            window.setTimeout(() => setSaved(false), 2000);
          }}
          className="inline-flex min-h-9 items-center rounded-full bg-emerald-700 px-3.5 text-xs font-semibold text-white transition hover:bg-emerald-800 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
        >
          Save reflection
        </button>
        {saved && (
          <span role="status" className="text-xs font-medium text-emerald-700">
            Saved ✓
          </span>
        )}
        {isFinal && !canSave && (
          <span className="text-xs text-amber-800">
            Attempt + verification are required — blank means AI-first, which the
            protocol forbids for core tasks. Set status back to In Progress if you
            genuinely have not attempted yet.
          </span>
        )}
        {!isFinal && (
          <span className="text-xs text-neutral-600">
            Attempt 20–30 min AI-off first, then log it here before any AI help.
          </span>
        )}
      </div>
    </div>
  );
}
