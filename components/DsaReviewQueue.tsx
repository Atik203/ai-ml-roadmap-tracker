"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarClock } from "lucide-react";
import { loadReviews, REVIEW_EVENT, type ReviewEntry } from "@/lib/progress";

function weekDayFromId(taskId: string): { week: number; day: number } | null {
  const m = taskId.match(/^m\d+-w(\d+)-d(\d+)-/);
  if (!m) return null;
  return { week: Number(m[1]), day: Number(m[2]) };
}

export default function DsaReviewQueue({ labels }: { labels?: Record<string, string> }) {
  const labelFor = (e: { taskId: string; label: string }) =>
    e.label && e.label !== e.taskId ? e.label : labels?.[e.taskId] ?? e.label;
  const [reviews, setReviews] = useState<Record<string, ReviewEntry>>({});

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

  const today = new Date().toISOString().slice(0, 10);
  const entries = Object.entries(reviews)
    .map(([taskId, e]) => ({ taskId, ...e }))
    .sort((a, b) => a.due.localeCompare(b.due));
  const due = entries.filter((e) => e.due <= today);
  const upcoming = entries.filter((e) => e.due > today);

  return (
    <section aria-label="DSA spaced reviews" className="mt-6 rounded-3xl border border-neutral-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,20,0.05)] sm:p-6">
      <div className="flex items-center gap-2.5">
        <CalendarClock className="size-5 text-emerald-700" aria-hidden />
        <h2 className="font-display text-xl font-semibold">DSA spaced reviews</h2>
        {due.length > 0 && (
          <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 ring-1 ring-rose-200">
            {due.length} due
          </span>
        )}
      </div>
      {entries.length === 0 ? (
        <p className="mt-2 text-sm leading-relaxed text-neutral-600">
          Mark any DSA task Done and a +14-day re-solve lands here automatically —
          interview recall is spaced retrieval, not one-and-done.
        </p>
      ) : (
        <>
          {due.length > 0 && (
            <ul className="mt-3 space-y-2">
              {due.map((e) => {
                const wd = weekDayFromId(e.taskId);
                return (
                  <li key={e.taskId} className="flex flex-wrap items-center gap-2 rounded-2xl bg-rose-50/70 px-4 py-3 ring-1 ring-rose-200">
                    <span className="min-w-0 flex-1 text-sm font-medium text-neutral-800">
                      Re-solve: {labelFor(e)}
                      <span className="block text-xs font-normal text-neutral-500">Due since {e.due} — AI-off first, then log the failure mode</span>
                    </span>
                    {wd && (
                      <Link
                        href={`/week/${wd.week}#day-${wd.day}`}
                        className="inline-flex min-h-11 items-center gap-1 rounded-full bg-white px-3 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200 transition hover:ring-emerald-600 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none"
                      >
                        Open <ArrowRight className="size-3.5" aria-hidden />
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          {upcoming.length > 0 && (
            <p className="mt-3 text-xs leading-relaxed text-neutral-500">
              Upcoming: {upcoming.slice(0, 3).map((e) => `${labelFor(e).split(":").pop()?.trim() ?? labelFor(e)} (${e.due})`).join(" · ")}
              {upcoming.length > 3 ? ` · +${upcoming.length - 3} more` : ""}
            </p>
          )}
        </>
      )}
    </section>
  );
}
