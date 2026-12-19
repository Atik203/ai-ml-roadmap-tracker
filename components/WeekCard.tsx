"use client";

import { useState, type MouseEvent } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import WeekProgress from "./WeekProgress";

export type WeekCardProps = {
  week: number;
  theme: string;
  goal: string;
  taskCount: number;
  mins: number;
  taskIds: string[];
  artifact: string | null;
  animationDelay: string;
};

/**
 * Home-page week card. The card keeps the same markup height whether or not
 * its artifact panel is open: the panel is an absolute overlay revealed on
 * hover / keyboard focus or pinned open by the Artifact toggle.
 * `week-card` + `data-week` stay on the article so CurrentWeekSpotlight
 * (`[data-week="N"]` → `data-current="true"`) keeps working.
 */
export default function WeekCard({
  week,
  theme,
  goal,
  taskCount,
  mins,
  taskIds,
  artifact,
  animationDelay,
}: WeekCardProps) {
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  function toggleArtifact(event: MouseEvent<HTMLButtonElement>) {
    const next = !open;
    setOpen(next);
    setDismissed(!next);
    // A mouse click leaves focus on the button; blur it when closing so
    // :focus-within does not keep the panel visible after a second click.
    // Keyboard activation (detail === 0) keeps focus where it is.
    if (!next && event.detail > 0) event.currentTarget.blur();
  }

  return (
    <article
      data-week={week}
      data-artifact-open={open ? "true" : "false"}
      data-artifact-dismissed={dismissed ? "true" : "false"}
      onMouseLeave={() => setDismissed(false)}
      style={{ animationDelay }}
      className="week-card animate-rise group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-surface p-4 shadow-[0_1px_2px_rgba(16,24,20,0.04)] transition hover:-translate-y-0.5 hover:border-accent/70 hover:shadow-lg has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-accent has-[a:focus-visible]:outline-none"
    >
      <Link
        href={`/week/${week}`}
        onFocus={() => setDismissed(false)}
        className="flex min-w-0 flex-1 flex-col rounded-xl focus-visible:outline-none"
      >
        <p className="flex flex-wrap items-center gap-1.5 text-xs font-bold tracking-[0.16em] text-accent uppercase">
          Week {week} · {taskCount} tasks · {mins}m
          <span className="week-now chip chip-emerald hidden">This week</span>
        </p>
        <h4 className="font-display relative mt-1.5 pr-6 text-base leading-snug font-semibold text-ink">
          {theme}
        </h4>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-3">{goal}</p>
        <div className="week-progress-slot mt-auto pt-3">
          <WeekProgress taskIds={taskIds} />
        </div>
        <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-accent">
          Open week
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </span>
      </Link>
      {artifact ? (
        <>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={`artifact-${week}`}
            aria-label={`Preview artifact for week ${week}`}
            onClick={toggleArtifact}
            className={`week-artifact-toggle no-print absolute right-3 bottom-2 z-20 inline-flex min-h-11 items-center justify-center rounded-full border bg-surface px-3 text-xs font-semibold transition focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-none sm:min-h-9 sm:bottom-3 ${
              open
                ? "border-accent bg-accent-soft text-accent"
                : "border-line-2 text-ink-3 hover:border-accent hover:text-accent"
            }`}
          >
            {open ? "Hide artifact" : "Artifact"}
          </button>
          <div
            id={`artifact-${week}`}
            className="week-artifact rounded-b-2xl border-t border-line bg-surface px-3 pt-2.5 pb-12 text-xs leading-relaxed text-ink-2 shadow-[inset_0_1px_0_var(--line),0_-10px_24px_-14px_rgba(16,24,20,0.28)] sm:pb-11"
            data-open={open ? "true" : "false"}
          >
            <strong className="font-semibold text-ink">Week {week} artifact</strong>
            {" — "}
            {artifact}
          </div>
        </>
      ) : null}
    </article>
  );
}
