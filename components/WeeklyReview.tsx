"use client";

import { useEffect, useId, useState } from "react";
import { NotebookPen, Save } from "lucide-react";
import { loadWeekReviews, saveWeekReview } from "@/lib/journal";
import { toast } from "sonner";

/**
 * Weekly retro journal (wins / blockers / one adjustment). Stored locally in
 * roadmap-week-reviews-v1 and included in JSON + Markdown exports.
 */
export default function WeeklyReview({ week }: { week: number }) {
  const [wins, setWins] = useState("");
  const [blockers, setBlockers] = useState("");
  const [next, setNext] = useState("");
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const baseId = useId();

  useEffect(() => {
    const load = () => {
      const entry = loadWeekReviews()[String(week)];
      setWins(entry?.wins ?? "");
      setBlockers(entry?.blockers ?? "");
      setNext(entry?.next ?? "");
      setSavedAt(entry?.updatedAt ?? null);
    };
    load();
    const onStorage = (e: StorageEvent) => {
      if (e.key && !e.key.startsWith("roadmap-week-reviews")) return;
      load();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [week]);

  const fieldCls =
    "mt-1.5 w-full rounded-xl border border-line-2 bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-ink-4 focus:border-accent focus:ring-2 focus:ring-accent/30 focus:outline-none";

  return (
    <section
      aria-labelledby={`${baseId}-title`}
      className="mt-12 rounded-3xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(16,24,20,0.05)] sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="flex items-center gap-2 text-[11px] font-bold tracking-[0.18em] text-accent uppercase">
            <NotebookPen className="size-3.5" aria-hidden /> Weekly review
          </p>
          <h2 id={`${baseId}-title`} className="font-display mt-1 text-xl font-semibold text-ink">
            Week {week} — 30-second retro
          </h2>
        </div>
        {savedAt && (
          <span className="text-xs text-ink-4">
            Last saved {new Date(savedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
          </span>
        )}
      </div>

      <form
        className="mt-4 grid gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          const entry = saveWeekReview(week, { wins, blockers, next });
          setSavedAt(entry.updatedAt);
          setFlash("Review saved ✓");
          toast.success("Weekly review saved", { description: `Week ${week} retro stored on this device.` });
          window.setTimeout(() => setFlash(null), 2500);
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-xs font-semibold text-ink-2">What went well this week?</span>
            <textarea
              name={`week-${week}-wins`}
              value={wins}
              onChange={(e) => setWins(e.target.value)}
              rows={2}
              maxLength={1000}
              placeholder="Shipped lab, a metric improved, a concept finally clicked…"
              className={fieldCls}
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-ink-2">What blocked you?</span>
            <textarea
              name={`week-${week}-blockers`}
              value={blockers}
              onChange={(e) => setBlockers(e.target.value)}
              rows={2}
              maxLength={1000}
              placeholder="Setup friction, a leaking split, a topic you need to revisit…"
              className={fieldCls}
            />
          </label>
        </div>
        <label className="block">
          <span className="text-xs font-semibold text-ink-2">One adjustment for next week</span>
          <input
            type="text"
            name={`week-${week}-next`}
            value={next}
            onChange={(e) => setNext(e.target.value)}
            maxLength={300}
            placeholder="e.g. Start DSA before 10am; cap AI use to hints until my attempt is logged"
            className={fieldCls}
          />
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-emerald-700 px-4 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
          >
            <Save className="size-4" aria-hidden /> Save review
          </button>
          <span role="status" className="text-sm font-medium text-accent">
            {flash ?? ""}
          </span>
          <span className="text-xs text-ink-4">
            Stays on this device; included in JSON and Markdown exports.
          </span>
        </div>
      </form>
    </section>
  );
}
