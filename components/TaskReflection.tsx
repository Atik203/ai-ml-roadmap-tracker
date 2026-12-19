"use client";

import { useEffect, useState } from "react";
import { ClipboardCopy, Sparkles } from "lucide-react";
import { useTaskProgress } from "@/lib/progress";
import { toast } from "sonner";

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

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to legacy path */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

export function buildTutorPrompt({
  title,
  details,
  attempt,
}: {
  title?: string;
  details?: string;
  attempt: string;
}): string {
  return [
    "You are my AI tutor for a task in my AI/ML engineer roadmap. Use the AI-as-tutor ladder: first give ONE hint or a critique of my attempt — no full solution unless I ask for it after revising. End by telling me what to verify (tests, metrics, edge cases).",
    "",
    `Task: ${title ?? "Roadmap task"}`,
    details ? `Task context: ${details}` : "",
    "",
    "My attempt so far (written AI-off):",
    attempt.trim() || "(not logged yet)",
  ]
    .filter((line, i) => line !== "" || i === 1)
    .join("\n");
}

/**
 * AI-native protocol reflection. Captured on In Progress (attempt BEFORE AI
 * is consulted) and completed on Done — both fields are required to save a
 * Done reflection. Stored in task_progress.note JSON (local + Supabase).
 */
export default function TaskReflection({
  taskId,
  taskType,
  title,
  details,
}: {
  taskId: string;
  taskType: string;
  title?: string;
  details?: string;
}) {
  const { map, notes, saveNote } = useTaskProgress();
  const [attempt, setAttempt] = useState("");
  const [verified, setVerified] = useState("");
  const [dirty, setDirty] = useState(false);
  const [saved, setSaved] = useState(false);
  const [copyMsg, setCopyMsg] = useState<string | null>(null);
  const status = map[taskId] ?? "todo";
  const note = notes[taskId];

  // Fill from stored notes when the learner is not actively editing.
  useEffect(() => {
    if (dirty) return;
    if (note) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate stored reflection after mount
      setAttempt(note.attempt ?? "");
      setVerified(note.verified ?? "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [note?.attempt, note?.verified, taskId, dirty]);

  if (taskType === "rest") return null;
  // Known tasks carry evidence in the Known dialog; Done/In Progress use reflection.
  if (status !== "in_progress" && status !== "done") return null;

  const p = PROMPTS[taskType] ?? DEFAULT_PROMPT;
  const isFinal = status === "done";
  const canSave = isFinal
    ? attempt.trim().length > 0 && verified.trim().length > 0
    : attempt.trim().length > 0;
  const promptAttempt = attempt.trim() || note?.attempt?.trim() || "";
  const canCopy = promptAttempt.length >= 10;

  return (
    <div className="task-reflection mt-3 rounded-xl border border-dashed border-accent/40 bg-accent-soft/60 p-3">
      <p className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-accent uppercase">
        <Sparkles className="size-3.5" aria-hidden />
        {status === "in_progress"
          ? "AI protocol — log your attempt before using AI"
          : "AI protocol — 20-second reflection"}
      </p>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        <textarea
          rows={2}
          value={attempt}
          onChange={(e) => {
            setAttempt(e.target.value);
            setDirty(true);
          }}
          placeholder={p.attemptPh}
          aria-label={p.attemptLabel}
          maxLength={500}
          className="min-h-11 resize-y rounded-lg border border-line-2 bg-surface px-2.5 py-2 text-xs text-ink placeholder:text-ink-4 focus:border-accent focus:ring-2 focus:ring-accent/30 focus:outline-none"
        />
        <textarea
          rows={2}
          value={verified}
          onChange={(e) => {
            setVerified(e.target.value);
            setDirty(true);
          }}
          placeholder={p.verifiedPh}
          aria-label={p.verifiedLabel}
          maxLength={500}
          disabled={status === "in_progress"}
          className="min-h-11 resize-y rounded-lg border border-line-2 bg-surface px-2.5 py-2 text-xs text-ink placeholder:text-ink-4 focus:border-accent focus:ring-2 focus:ring-accent/30 focus:outline-none disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-ink-4"
        />
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2 sm:gap-3">
        <button
          type="button"
          disabled={!canSave}
          onClick={() => {
            saveNote(taskId, {
              ...(notes[taskId] ?? {}),
              attempt: attempt.trim(),
              verified: verified.trim(),
              known: false,
            });
            setDirty(false);
            toast.success("Reflection saved");
            setSaved(true);
            window.setTimeout(() => setSaved(false), 2000);
          }}
          className="inline-flex min-h-9 items-center rounded-full bg-emerald-700 px-3.5 text-xs font-semibold text-white transition hover:bg-emerald-800 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
        >
          Save reflection
        </button>
        <button
          type="button"
          disabled={!canCopy}
          title={
            canCopy
              ? "Copy a ready-made AI-tutor prompt that starts from your own attempt"
              : "Write at least a few lines of your attempt first"
          }
          onClick={async () => {
            const ok = await copyToClipboard(
              buildTutorPrompt({ title, details, attempt: promptAttempt }),
            );
            setCopyMsg(ok ? "Tutor prompt copied ✓" : "Copy failed — select the text and copy manually");
            window.setTimeout(() => setCopyMsg(null), 2500);
          }}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line-2 bg-surface px-3 text-xs font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ClipboardCopy className="size-3.5" aria-hidden /> Copy AI-tutor prompt
        </button>
        {saved && (
          <span role="status" className="text-xs font-medium text-accent">
            Saved ✓
          </span>
        )}
        {copyMsg && (
          <span role="status" className="text-xs font-medium text-ink-3">
            {copyMsg}
          </span>
        )}
        {isFinal && !canSave && (
          <span className="text-xs text-ink-4">
            Add both fields above, then save — Done keeps your logged attempt + verification.
          </span>
        )}
        {!isFinal && (
          <span className="text-xs text-ink-3">
            Attempt 20–30 min AI-off first, then log it here before any AI help.
          </span>
        )}
      </div>
    </div>
  );
}
