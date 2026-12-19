"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Check, NotebookPen, Save } from "lucide-react";
import { loadWeekReviews, saveWeekReview } from "@/lib/journal";

const AUTOSAVE_DELAY_MS = 600;

type ReviewDraft = { wins: string; blockers: string; next: string };
type SaveStatus = "idle" | "dirty" | "saving" | "saved";

/**
 * Weekly retro journal (wins / blockers / one adjustment). Stored locally in
 * roadmap-week-reviews-v1 and included in JSON + Markdown exports. Edits are
 * debounced to localStorage; "Save now" gives explicit confirmation.
 */
export default function WeeklyReview({ week }: { week: number }) {
  const [wins, setWins] = useState("");
  const [blockers, setBlockers] = useState("");
  const [next, setNext] = useState("");
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const baseId = useId();

  const timerRef = useRef<number | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const draftRef = useRef<ReviewDraft>({ wins: "", blockers: "", next: "" });
  const hydratedRef = useRef(false);
  const skipNextRef = useRef(false);
  const weekRef = useRef(week);

  const persist = useCallback((draft: ReviewDraft) => {
    const entry = saveWeekReview(weekRef.current, draft);
    setSavedAt(entry.updatedAt);
    setSaveStatus("saved");
    if (idleTimerRef.current !== null) window.clearTimeout(idleTimerRef.current);
    idleTimerRef.current = window.setTimeout(() => {
      idleTimerRef.current = null;
      setSaveStatus("idle");
    }, 2000);
  }, []);

  const scheduleSave = useCallback(
    (draft: ReviewDraft) => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
      setSaveStatus("dirty");
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        setSaveStatus("saving");
        persist(draft);
      }, AUTOSAVE_DELAY_MS);
    },
    [persist],
  );

  const flush = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    persist(draftRef.current);
  };

  useEffect(() => {
    if (!hydratedRef.current) return;
    if (skipNextRef.current) {
      skipNextRef.current = false;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      return;
    }
    const draft = { wins, blockers, next };
    draftRef.current = draft;
    scheduleSave(draft);
  }, [wins, blockers, next, scheduleSave]);

  useEffect(() => {
    weekRef.current = week;
    const load = () => {
      const entry = loadWeekReviews()[String(week)];
      const draft: ReviewDraft = {
        wins: entry?.wins ?? "",
        blockers: entry?.blockers ?? "",
        next: entry?.next ?? "",
      };
      // A load only changes the fields when its values differ from the draft
      // currently in state. Skip the field effect once in that case so local
      // hydration and cross-tab loads never write the loaded text back.
      if (
        draft.wins !== draftRef.current.wins ||
        draft.blockers !== draftRef.current.blockers ||
        draft.next !== draftRef.current.next
      ) {
        skipNextRef.current = true;
      }
      setWins(draft.wins);
      setBlockers(draft.blockers);
      setNext(draft.next);
      setSavedAt(entry?.updatedAt ?? null);
      draftRef.current = draft;
      hydratedRef.current = true;
    };
    load();
    const onStorage = (e: StorageEvent) => {
      if (e.key && !e.key.startsWith("roadmap-week-reviews")) return;
      load();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("storage", onStorage);
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
      // Flush a pending debounced save on unmount/navigation so typing and
      // leaving immediately never loses text. Use the week from this effect's
      // own run so the draft is saved under the week it belongs to.
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
        saveWeekReview(week, draftRef.current);
      }
    };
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
          <p className="flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-accent uppercase">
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

      <form className="mt-4 grid gap-4" onSubmit={(e) => e.preventDefault()}>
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
            type="button"
            onClick={() => flush()}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-emerald-700 px-4 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
          >
            <Save className="size-4" aria-hidden /> Save now
          </button>
          <span role="status" aria-live="polite" className="inline-flex items-center gap-1.5 text-xs text-accent">
            {saveStatus === "saved" ? (
              <>
                <Check className="size-3.5" aria-hidden /> All changes saved ✓
              </>
            ) : saveStatus === "dirty" || saveStatus === "saving" ? (
              "Saving…"
            ) : (
              ""
            )}
          </span>
          <span className="text-xs text-ink-4">
            Stays on this device; included in JSON and Markdown exports.
          </span>
        </div>
      </form>
    </section>
  );
}
