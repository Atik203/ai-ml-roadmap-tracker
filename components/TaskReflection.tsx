"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { useTaskProgress } from "@/lib/progress";

/**
 * AI-native protocol reflection (shown once a task is Done/Known):
 * what you attempted before using AI, and how you verified the result.
 * Stored in the task_progress.note JSON (local + Supabase when logged in).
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
      setAttempt(n.attempt ?? "");
      setVerified(n.verified ?? "");
    }
  }, [notes, taskId]);

  if (taskType === "rest") return null;
  if (status !== "done" && status !== "skipped") return null;

  return (
    <div className="mt-3 rounded-xl border border-dashed border-emerald-700/30 bg-emerald-50/50 p-3">
      <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-emerald-800 uppercase">
        <Sparkles className="size-3.5" aria-hidden /> AI protocol — 20-second reflection
      </p>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        <input
          type="text"
          value={attempt}
          onChange={(e) => setAttempt(e.target.value)}
          placeholder="I attempted before AI: … (blank if AI-first)"
          aria-label="What I attempted before using AI"
          className="min-h-11 rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-xs focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/30 focus:outline-none sm:min-h-0"
        />
        <input
          type="text"
          value={verified}
          onChange={(e) => setVerified(e.target.value)}
          placeholder="Verified by: ran / tested / measured …"
          aria-label="How I verified the result"
          className="min-h-11 rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-xs focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/30 focus:outline-none sm:min-h-0"
        />
      </div>
      <div className="mt-2 flex items-center gap-3">
        <button
          type="button"
          onClick={() => {
            saveNote(taskId, {
              attempt: attempt.trim(),
              verified: verified.trim(),
              known: status === "skipped",
            });
            setSaved(true);
            window.setTimeout(() => setSaved(false), 2000);
          }}
          className="inline-flex min-h-9 items-center rounded-full bg-emerald-700 px-3.5 text-xs font-semibold text-white transition hover:bg-emerald-600 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none"
        >
          Save reflection
        </button>
        {saved && <span className="text-xs font-medium text-emerald-700">Saved ✓</span>}
      </div>
    </div>
  );
}
