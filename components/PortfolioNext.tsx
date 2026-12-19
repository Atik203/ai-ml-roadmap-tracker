"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { loadProjectChecks, type ProjectCheckMap } from "@/lib/project-progress";
import { EVENTS } from "@/lib/storage-keys";

export type PortfolioNextBrief = {
  id: string;
  month: number;
  title: string;
  deliverableCount: number;
};

const PRIMARY_LINK =
  "-ml-1 inline-flex min-h-11 items-center gap-1.5 rounded-md px-1 text-sm font-semibold text-accent hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none";
const SECONDARY_LINK =
  "-ml-1 inline-flex min-h-11 items-center gap-1.5 rounded-md px-1 text-sm font-semibold text-ink-3 hover:text-ink hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none";

function truncate(text: string, max = 110): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trimEnd()}…`;
}

/**
 * Read-only "Do this next" band: derives the first incomplete Tier 1 capstone
 * milestone (or, once all eight are ticked, the first incomplete Tier 2 brief)
 * from the saved project checks. Listens to project/progress changes plus
 * cross-tab storage events and never writes anything.
 */
export default function PortfolioNext({
  tier1Id,
  milestoneMonths,
  briefs,
  milestoneDeliverables = {},
}: {
  tier1Id: string;
  milestoneMonths: number[];
  briefs: PortfolioNextBrief[];
  /** Optional month -> milestone deliverable text (full text, truncated here). */
  milestoneDeliverables?: Record<number, string>;
}) {
  const [checks, setChecks] = useState<ProjectCheckMap>({});

  useEffect(() => {
    const load = () => setChecks(loadProjectChecks());
    load();
    window.addEventListener(EVENTS.projects, load);
    window.addEventListener(EVENTS.progress, load);
    window.addEventListener("storage", load);
    return () => {
      window.removeEventListener(EVENTS.projects, load);
      window.removeEventListener(EVENTS.progress, load);
      window.removeEventListener("storage", load);
    };
  }, []);

  const isChecked = (key: string) => checks[key] === true;
  const milestonesDone = milestoneMonths.filter((m) =>
    isChecked(`${tier1Id}:m${m}`),
  ).length;
  const isBriefDone = (brief: PortfolioNextBrief) =>
    brief.deliverableCount > 0 &&
    Array.from({ length: brief.deliverableCount }, (_, i) =>
      isChecked(`${brief.id}:d${i}`),
    ).every(Boolean);
  const briefsDone = briefs.filter(isBriefDone).length;

  const nextMonth = milestoneMonths.find((m) => !isChecked(`${tier1Id}:m${m}`));
  const nextBrief =
    nextMonth === undefined ? briefs.find((b) => !isBriefDone(b)) : undefined;
  const deliverable =
    nextMonth !== undefined ? milestoneDeliverables[nextMonth] : undefined;

  return (
    <section
      aria-labelledby="portfolio-next-heading"
      className="rounded-3xl border border-line bg-surface px-5 py-4 sm:px-6 sm:py-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2
          id="portfolio-next-heading"
          className="font-display text-lg font-semibold text-ink"
        >
          Do this next
        </h2>
        <p
          role="status"
          aria-live="polite"
          className="text-xs font-semibold text-ink-3 tabular-nums sm:text-sm"
        >
          {milestonesDone}/{milestoneMonths.length} milestones · {briefsDone}/{briefs.length} briefs
        </p>
      </div>

      {nextMonth !== undefined ? (
        <div className="mt-1.5">
          <p className="text-sm font-semibold text-ink">
            Month {nextMonth} capstone milestone
          </p>
          {deliverable && (
            <p
              title={deliverable}
              className="mt-1 max-w-3xl text-sm leading-relaxed text-ink-3"
            >
              {truncate(deliverable)}
            </p>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-x-4">
            <Link href={`#milestone-m${nextMonth}`} className={PRIMARY_LINK}>
              Tick this milestone <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link
              href={`/week/${(nextMonth - 1) * 4 + 1}`}
              className={SECONDARY_LINK}
            >
              Open Week {(nextMonth - 1) * 4 + 1} labs{" "}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </div>
      ) : nextBrief ? (
        <div className="mt-1.5">
          <p className="text-sm font-semibold text-ink">
            Month {nextBrief.month} brief — {nextBrief.title}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-x-4">
            <Link href={`#${nextBrief.id}`} className={PRIMARY_LINK}>
              Open this brief <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </div>
      ) : (
        <p className="mt-1.5 text-sm leading-relaxed text-ink-2">
          Capstone and briefs complete —{" "}
          <Link
            href="#tier1-capstone"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-md font-semibold text-accent hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
          >
            link your final case study <ArrowRight className="size-4" aria-hidden />
          </Link>
        </p>
      )}
    </section>
  );
}
