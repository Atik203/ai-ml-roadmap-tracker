"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarClock } from "lucide-react";
import {
  gradeReview,
  loadReviews,
  previewReview,
  REVIEW_EVENT,
  REVIEW_INTERVALS,
  type ReviewEntry,
  type ReviewGrade,
} from "@/lib/progress";
import { dayDiffISO, formatShortDate } from "@/lib/dates";
import { toast } from "sonner";
import { useClientToday } from "@/lib/today";
import { useStudyLayout } from "@/lib/use-schedule-mode";
import { layoutIndex } from "@/lib/schedule";

const GRADES: { grade: ReviewGrade; label: string; hint: string }[] = [
  { grade: "again", label: "Again", hint: "Reset to 1 day" },
  { grade: "hard", label: "Hard", hint: "Repeat this interval" },
  { grade: "good", label: "Good", hint: "Step up the ladder" },
  { grade: "easy", label: "Easy", hint: "Skip a step" },
];

function weekDayFromId(taskId: string): { week: number; day: number } | null {
  const m = taskId.match(/^m\d+-w(\d+)-d(\d+)-/);
  if (!m) return null;
  return { week: Number(m[1]), day: Number(m[2]) };
}

export default function DsaReviewQueue({
  labels,
  locations,
}: {
  labels?: Record<string, string>;
  locations?: Record<string, { week: number; day: number; blockDays: number[] }>;
}) {
  const [reviews, setReviews] = useState<Record<string, ReviewEntry>>({});
  const [flash, setFlash] = useState<string | null>(null);
  const { mode, focusDays } = useStudyLayout();

  useEffect(() => {
    const refresh = () => setReviews(loadReviews());
    refresh();
    window.addEventListener(REVIEW_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(REVIEW_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const today = useClientToday() ?? "";
  const labelFor = (e: { taskId: string; label: string }) =>
    e.label && e.label !== e.taskId ? e.label : labels?.[e.taskId] ?? e.label;
  const entries = Object.entries(reviews)
    .map(([taskId, e]) => ({ taskId, ...e }))
    .sort((a, b) => a.due.localeCompare(b.due));
  const due = today ? entries.filter((e) => e.due <= today) : [];
  const upcoming = today ? entries.filter((e) => e.due > today) : entries;

  const grade = (taskId: string, g: ReviewGrade, label: string) => {
    const updated = gradeReview(taskId, g);
    if (!updated) return;
    const days = REVIEW_INTERVALS[updated.step ?? 3];
    const cleanLabel = label.split(":").pop()?.trim() ?? label;
    setFlash(`“${cleanLabel}” graded ${g} — next re-solve in ${days} day${days === 1 ? "" : "s"}.`);
    toast.success(`Graded ${g}`, { description: `${cleanLabel} · next re-solve in ${days} day${days === 1 ? "" : "s"}.` });
    window.setTimeout(() => setFlash(null), 3500);
  };

  return (
    <section aria-label="DSA spaced reviews" className="mt-6 rounded-3xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(16,24,20,0.05)] sm:p-6">
      <div className="flex flex-wrap items-center gap-2.5">
        <CalendarClock className="size-5 text-accent" aria-hidden />
        <h2 className="font-display text-xl font-semibold text-ink">DSA spaced reviews</h2>
        {due.length > 0 && <span className="chip chip-danger">{due.length} due</span>}
      </div>
      <p role="status" aria-live="polite" className={flash ? "mt-2 text-xs font-medium text-accent" : "sr-only"}>
        {flash ?? ""}
      </p>

      {entries.length === 0 ? (
        <p className="mt-2 text-sm leading-relaxed text-ink-3">
          Mark any DSA task Done and a +14-day re-solve lands here automatically.
          When a re-solve is due, grade your recall — Again, Hard, Good or Easy sets
          the next interval (1 → 3 → 7 → 14 → 30 → 60 → 90 days). Interview recall is
          spaced retrieval, not one-and-done.
        </p>
      ) : (
        <>
          {due.length > 0 && (
            <ul className="mt-3 space-y-2">
              {due.map((e) => {
                const loc = locations?.[e.taskId];
                const wd = loc
                  ? {
                      week: loc.week,
                      day:
                        mode === "block"
                          ? (loc.blockDays[layoutIndex(focusDays)] ?? loc.day)
                          : loc.day,
                    }
                  : weekDayFromId(e.taskId);
                const overdue = Math.max(0, dayDiffISO(e.due, today));
                const label = labelFor(e);
                const step = e.step ?? 3;
                return (
                  <li key={e.taskId} className="rounded-2xl border border-accent-line bg-accent-soft px-4 py-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-48 flex-1">
                        <p className="text-sm font-medium text-ink">Re-solve: {label}</p>
                        <p className="mt-0.5 text-xs text-ink-3">
                          {overdue > 0 ? `Due ${formatShortDate(e.due)} (${overdue} day${overdue === 1 ? "" : "s"} ago)` : "Due today"}
                          {" · "}
                          {REVIEW_INTERVALS[step]}-day interval{e.reps ? ` · ${e.reps} review${e.reps === 1 ? "" : "s"} logged` : ""}
                          {" · "}AI-off first, then grade your recall
                        </p>
                      </div>
                      {wd && (
                        <Link
                          href={`/week/${wd.week}#task-${e.taskId}`}
                          aria-label={`Open ${label} in Week ${wd.week}, Day ${wd.day}`}
                          className="inline-flex min-h-11 items-center gap-1 rounded-full bg-surface px-3 text-xs font-semibold text-accent ring-1 ring-accent-line transition hover:ring-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
                        >
                          Open task <ArrowRight className="size-3.5" aria-hidden />
                        </Link>
                      )}
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5" role="group" aria-label={`Grade recall for ${label}`}>
                      {GRADES.map(({ grade: g, label: gLabel, hint }) => {
                        const preview = previewReview({ step }, g, today);
                        return (
                          <button
                            key={g}
                            type="button"
                            title={`${hint} — next in ${preview.intervalDays} day${preview.intervalDays === 1 ? "" : "s"}`}
                            onClick={() => grade(e.taskId, g, label)}
                            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line-2 bg-surface px-3 text-xs font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none sm:min-h-9"
                          >
                            {gLabel}
                            <span className="font-normal text-ink-4 tabular-nums">+{preview.intervalDays}d</span>
                          </button>
                        );
                      })}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          {upcoming.length > 0 && (
            <p className="mt-3 text-xs leading-relaxed text-ink-4">
              Upcoming:{" "}
              {upcoming
                .slice(0, 4)
                .map((e) => `${labelFor(e).split(":").pop()?.trim() ?? labelFor(e)} (${formatShortDate(e.due)})`)
                .join(" · ")}
              {upcoming.length > 4 ? ` · +${upcoming.length - 4} more` : ""}
            </p>
          )}
        </>
      )}
    </section>
  );
}
