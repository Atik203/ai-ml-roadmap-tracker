"use client";

import { CalendarDays, Eye, EyeOff } from "lucide-react";
import { useViewPrefs } from "@/lib/view-prefs";

/**
 * Density controls for week pages. "Compact" hides details, "exact to study"
 * boxes, sub-steps and checklists; "Hide done & known" folds Done + Known tasks;
 * "Today only" folds the other day sections while keeping every task reachable
 * through the day pills. Preferences persist per device (roadmap-view-v1) and
 * are ignored when printing.
 */
export default function ViewControls() {
  const { prefs, update } = useViewPrefs();
  const compact = prefs.density === "compact";

  return (
    <div className="no-print flex flex-wrap items-center gap-2" role="group" aria-label="Week view options">
      <div className="inline-flex overflow-hidden rounded-full border border-line-2 bg-surface">
        <button
          type="button"
          aria-pressed={!compact}
          onClick={() => update({ density: "comfortable" })}
          className={`inline-flex min-h-11 items-center px-3.5 text-xs font-semibold transition focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none focus-visible:ring-inset sm:min-h-9 ${
            !compact ? "bg-emerald-700 text-white" : "text-ink-3 hover:bg-surface-2 hover:text-ink"
          }`}
        >
          Comfortable
        </button>
        <button
          type="button"
          aria-pressed={compact}
          onClick={() => update({ density: "compact" })}
          title="Compact hides details, book refs, sub-steps, checklists, resources, timer, lab links, reflection and secondary metadata."
          className={`inline-flex min-h-11 items-center px-3.5 text-xs font-semibold transition focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none focus-visible:ring-inset sm:min-h-9 ${
            compact ? "bg-emerald-700 text-white" : "text-ink-3 hover:bg-surface-2 hover:text-ink"
          }`}
        >
          Compact
        </button>
      </div>
      <button
        type="button"
        aria-pressed={prefs.hideDone}
        onClick={() => update({ hideDone: !prefs.hideDone })}
        className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none sm:min-h-9 ${
          prefs.hideDone
            ? "border-emerald-700 bg-emerald-700 text-white"
            : "border-line-2 bg-surface text-ink-2 hover:border-accent hover:text-accent"
        }`}
      >
        {prefs.hideDone ? <EyeOff className="size-3.5" aria-hidden /> : <Eye className="size-3.5" aria-hidden />}
        Hide done &amp; known
      </button>
      <button
        type="button"
        aria-pressed={prefs.todayOnly}
        onClick={() => update({ todayOnly: !prefs.todayOnly })}
        title="Show only today's day section; every task stays reachable by the day pills"
        className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none sm:min-h-9 ${
          prefs.todayOnly
            ? "border-emerald-700 bg-emerald-700 text-white"
            : "border-line-2 bg-surface text-ink-2 hover:border-accent hover:text-accent"
        }`}
      >
        <CalendarDays className="size-3.5" aria-hidden />
        Today only
      </button>
    </div>
  );
}
