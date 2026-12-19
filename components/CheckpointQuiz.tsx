"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CheckCircle2, ListChecks, RotateCcw, Timer } from "lucide-react";
import { loadQuizResults, saveQuizResult, type QuizResult } from "@/lib/quiz";
import { shouldGuardQuizExit, type QuizMode } from "@/lib/quiz-guard";
import { EVENTS } from "@/lib/storage-keys";
import { toast } from "sonner";
import Modal from "./Modal";

export { shouldGuardQuizExit, type QuizMode } from "@/lib/quiz-guard";

const QUESTION_SECONDS = 90;

function QuestionStep({
  index,
  total,
  question,
  hints,
  onMark,
}: {
  index: number;
  total: number;
  question: string;
  hints: { taskId: string; title: string; items: string[] }[];
  onMark: (recalled: boolean) => void;
}) {
  const [left, setLeft] = useState(QUESTION_SECONDS);
  const [answer, setAnswer] = useState("");
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (left <= 0) return;
    const id = window.setTimeout(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [left]);

  const mmss = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-ink-4 tabular-nums">
          Question {index + 1} of {total}
        </p>
        <p
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tabular-nums ${
            left === 0 ? "bg-rose-500/10 text-danger" : left <= 15 ? "bg-warn/10 text-warn" : "bg-surface-2 text-ink-2"
          }`}
        >
          <Timer className="size-3.5" aria-hidden />
          <span aria-hidden="true">{mmss}</span>
          <span className="sr-only">
            {left === 0 ? "Time is up" : `${left} seconds left`}
          </span>
        </p>
      </div>
      <h3 className="font-display mt-3 text-lg leading-snug font-semibold text-ink">{question}</h3>
      <p role="status" aria-live="polite" className={left === 0 ? "mt-2 text-xs font-medium text-warn" : "sr-only"}>
        {left === 0 ? "Time is up for this question — write what you can, then mark recalled or needs review." : ""}
      </p>

      <label htmlFor={`quiz-answer-${index}`} className="mt-4 block text-xs font-semibold text-ink-2">
        Your answer (AI-off, from memory)
      </label>
      <textarea
        id={`quiz-answer-${index}`}
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        rows={4}
        placeholder="Write the answer in your own words before revealing anything…"
        className="mt-1.5 w-full rounded-xl border border-line-2 bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-ink-4 focus:border-accent focus:ring-2 focus:ring-accent/30 focus:outline-none"
      />

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-expanded={revealed}
          onClick={() => setRevealed((r) => !r)}
          className="inline-flex min-h-11 items-center rounded-full border border-line-2 bg-surface px-3.5 text-xs font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
        >
          {revealed ? "Hide checkpoints" : "Reveal task checkpoints"}
        </button>
        <span className="flex-1" />
        <button
          type="button"
          onClick={() => onMark(false)}
          className="inline-flex min-h-11 items-center rounded-full border border-warn/50 bg-surface px-3.5 text-xs font-semibold text-warn transition hover:bg-warn/10 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
        >
          Needs review
        </button>
        <button
          type="button"
          onClick={() => onMark(true)}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-emerald-700 px-3.5 text-xs font-semibold text-white transition hover:bg-emerald-800 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
        >
          <CheckCircle2 className="size-4" aria-hidden /> I recalled it
        </button>
      </div>

      {revealed && (
        <div className="mt-3 rounded-2xl border border-line bg-surface-2 p-3.5">
          <p className="text-xs font-semibold text-ink-2">
            Compare against this week’s task checkpoints:
          </p>
          {hints.length > 0 ? (
            <ul className="mt-2 space-y-2 text-xs leading-relaxed text-ink-3">
              {hints.map((h) => (
                <li key={h.taskId}>
                  <span className="font-semibold text-ink-2">{h.title}:</span> {h.items.join(" · ")}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-xs leading-relaxed text-ink-3">
              No task checkpoints were recorded for this week — compare with your notes and
              the “Done when” lines on each task.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Timed self-test built from the week's checkpointQuestions: 90 seconds and a
 * free-recall textarea per question, optional reveal of the week's task
 * checkpoints, then a recalled / needs-review result saved locally.
 */
export default function CheckpointQuiz({
  week,
  questions,
  taskCheckpoints,
}: {
  week: number;
  questions: string[];
  taskCheckpoints: { taskId: string; title: string; items: string[] }[];
}) {
  const [results, setResults] = useState<Record<string, QuizResult>>({});
  const [mode, setMode] = useState<QuizMode>("idle");
  const [idx, setIdx] = useState(0);
  const [recalled, setRecalled] = useState<number[]>([]);
  const [needs, setNeeds] = useState<number[]>([]);
  const [confirm, setConfirm] = useState<"exit" | "retake" | null>(null);
  const confirmTitleId = useId();
  const confirmDescId = useId();
  const keepWorkingRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const load = () => setResults(loadQuizResults());
    load();
    window.addEventListener(EVENTS.quiz, load);
    window.addEventListener("storage", load);
    return () => {
      window.removeEventListener(EVENTS.quiz, load);
      window.removeEventListener("storage", load);
    };
  }, []);

  if (!questions || questions.length === 0) return null;
  const last = results[String(week)];
  const answered = recalled.length + needs.length;

  const start = () => {
    setRecalled([]);
    setNeeds([]);
    setIdx(0);
    setMode("running");
  };

  // Discard only in-memory attempt state; the saved result (if any) is untouched.
  const discardAttempt = () => {
    setRecalled([]);
    setNeeds([]);
    setIdx(0);
    setMode("idle");
    setConfirm(null);
  };

  const retake = () => {
    start();
    setConfirm(null);
  };

  const onMark = (isRecalled: boolean) => {
    const nextRecalled = isRecalled ? [...recalled, idx] : recalled;
    const nextNeeds = isRecalled ? needs : [...needs, idx];
    setRecalled(nextRecalled);
    setNeeds(nextNeeds);
    if (idx + 1 >= questions.length) {
      saveQuizResult(week, { recalled: nextRecalled, needs: nextNeeds });
      setResults(loadQuizResults());
      toast.success("Checkpoint quiz saved", {
        id: `quiz-${week}`,
        description: `${nextRecalled.length}/${questions.length} recalled · ${nextNeeds.length} to revisit.`,
      });
      setMode("done");
    } else {
      setIdx(idx + 1);
    }
  };

  return (
    <section
      aria-labelledby={`quiz-title-${week}`}
      className="mt-12 rounded-3xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(16,24,20,0.05)] sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-accent uppercase">
            <ListChecks className="size-3.5" aria-hidden /> Checkpoint quiz · AI-off
          </p>
          <h2 id={`quiz-title-${week}`} className="font-display mt-1 text-xl font-semibold text-ink">
            Timed self-test — {questions.length} question{questions.length === 1 ? "" : "s"}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-ink-3">
            {QUESTION_SECONDS} seconds per question. Write your answer from memory first,
            then reveal the week’s task checkpoints and grade yourself honestly.
          </p>
        </div>
        {last && mode === "idle" && (
          <p className="rounded-full bg-surface-2 px-3 py-1.5 text-xs font-medium text-ink-3">
            Last attempt: {last.recalled.length}/{questions.length} recalled ·{" "}
            {new Date(last.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
          </p>
        )}
      </div>

      {mode === "idle" && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={last ? () => setConfirm("retake") : start}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-emerald-700 px-4 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
          >
            <Timer className="size-4" aria-hidden />{" "}
            {last ? "Retake (replaces saved result)" : "Start timed quiz"}
          </button>
          {last && last.needs.length > 0 && (
            <span className="text-xs text-ink-3">
              {last.needs.length} to revisit
            </span>
          )}
        </div>
      )}

      {mode === "running" && (
        <div className="mt-5 rounded-2xl border border-line bg-surface-2 p-4 sm:p-5">
          <QuestionStep
            key={idx}
            index={idx}
            total={questions.length}
            question={questions[idx]}
            hints={taskCheckpoints}
            onMark={onMark}
          />
          <div className="mt-4 border-t border-line pt-3">
            <button
              type="button"
              onClick={() => {
                if (shouldGuardQuizExit(mode, answered)) setConfirm("exit");
                else discardAttempt();
              }}
              className="inline-flex min-h-11 items-center text-xs font-medium text-ink-4 underline-offset-2 hover:text-ink-2 hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              Exit quiz (progress not saved)
            </button>
          </div>
        </div>
      )}

      {mode === "done" && (
        <div className="mt-5 rounded-2xl border border-accent-line bg-accent-soft p-4 sm:p-5">
          <p className="font-display text-2xl font-semibold text-ink">
            {recalled.length}/{questions.length} recalled
          </p>
          {needs.length > 0 ? (
            <>
              <p className="mt-1 text-sm text-ink-3">Revisit these before the next review day:</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink-2">
                {needs.map((i) => (
                  <li key={i}>{questions[i]}</li>
                ))}
              </ul>
            </>
          ) : (
            <p className="mt-1 text-sm text-ink-3">
              Every checkpoint recalled without notes — strong signal. Re-test next week to keep it.
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={last ? () => setConfirm("retake") : retake}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line-2 bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              <RotateCcw className="size-4" aria-hidden />{" "}
              {last ? "Retake (replaces saved result)" : "Retake"}
            </button>
            <button
              type="button"
              onClick={discardAttempt}
              className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold text-accent hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {confirm && (
        <Modal
          labelledBy={confirmTitleId}
          describedBy={confirmDescId}
          onClose={() => setConfirm(null)}
          initialFocusRef={keepWorkingRef}
        >
          <h3 id={confirmTitleId} className="text-base font-semibold text-ink">
            {confirm === "exit" ? "Discard this quiz attempt?" : "Replace saved result?"}
          </h3>
          <p id={confirmDescId} className="mt-2 text-sm leading-relaxed text-ink-3">
            {confirm === "exit"
              ? `Your ${answered} answered question${answered === 1 ? "" : "s"} will be lost. The last saved result stays unchanged.`
              : "The current result stays until you finish."}
          </p>
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <button
              ref={keepWorkingRef}
              type="button"
              onClick={() => setConfirm(null)}
              className="inline-flex min-h-11 items-center rounded-full border border-line-2 bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              Keep working
            </button>
            <button
              type="button"
              onClick={confirm === "exit" ? discardAttempt : retake}
              className="inline-flex min-h-11 items-center rounded-full bg-danger px-4 text-sm font-semibold text-white transition hover:bg-danger/90 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              {confirm === "exit" ? "Discard attempt" : "Retake quiz"}
            </button>
          </div>
        </Modal>
      )}
    </section>
  );
}
