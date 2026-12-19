"use client";

import { useEffect, useState } from "react";
import ProgressBar from "./ProgressBar";
import {
  isSafeArtifactUrl,
  loadProjectArtifacts,
  loadProjectChecks,
  type ProjectArtifactMap,
  type ProjectCheckMap,
} from "@/lib/project-progress";
import { EVENTS } from "@/lib/storage-keys";

export type ReadinessBrief = {
  id: string;
  deliverableCount: number;
};

/**
 * Compact portfolio readiness meter: capstone milestones ticked, monthly
 * briefs fully ticked, and https artifact links saved. Derived read-only from
 * the same local project progress the checklists write.
 */
export default function PortfolioReadiness({
  tier1Id,
  milestoneMonths,
  briefs,
  artifactIds,
  artifactCount,
}: {
  tier1Id: string;
  milestoneMonths: number[];
  briefs: ReadinessBrief[];
  /** Project ids that have an artifact link slot (capstone + each brief). */
  artifactIds: string[];
  /** Total artifact slots shown as the denominator. */
  artifactCount: number;
}) {
  const [checks, setChecks] = useState<ProjectCheckMap>({});
  const [artifacts, setArtifacts] = useState<ProjectArtifactMap>({});

  useEffect(() => {
    const load = () => {
      setChecks(loadProjectChecks());
      setArtifacts(loadProjectArtifacts());
    };
    load();
    window.addEventListener(EVENTS.projects, load);
    window.addEventListener("storage", load);
    return () => {
      window.removeEventListener(EVENTS.projects, load);
      window.removeEventListener("storage", load);
    };
  }, []);

  const milestonesDone = milestoneMonths.filter(
    (m) => checks[`${tier1Id}:m${m}`] === true,
  ).length;
  const briefsDone = briefs.filter(
    (b) =>
      b.deliverableCount > 0 &&
      Array.from({ length: b.deliverableCount }, (_, i) =>
        checks[`${b.id}:d${i}`] === true,
      ).every(Boolean),
  ).length;
  const artifactsLinked = artifactIds.filter((id) =>
    isSafeArtifactUrl(artifacts[id]),
  ).length;

  const done = milestonesDone + briefsDone;
  const total = milestoneMonths.length + briefs.length;
  const pct = total === 0 ? 0 : Math.min(100, Math.round((done / total) * 100));

  return (
    <section
      aria-labelledby="portfolio-readiness-label"
      className="rounded-3xl border border-line bg-surface px-5 py-4 sm:px-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2
          id="portfolio-readiness-label"
          className="text-xs font-semibold tracking-wide text-ink-3 uppercase"
        >
          Portfolio readiness
        </h2>
        <p className="text-sm font-semibold text-ink tabular-nums">
          {pct}% · {done}/{total} evidence units
        </p>
      </div>
      <ProgressBar
        done={done}
        total={total}
        label="Portfolio readiness"
        className="mt-2"
      />
      <p className="mt-2 text-xs leading-relaxed text-ink-3 tabular-nums">
        {milestonesDone}/{milestoneMonths.length} capstone milestones ·{" "}
        {briefsDone}/{briefs.length} monthly briefs · {artifactsLinked}/{artifactCount} artifacts
        linked
      </p>
      <p className="mt-1 text-xs leading-relaxed text-ink-4">
        A brief counts when every deliverable is ticked. An artifact counts when
        its link opens over https.
      </p>
    </section>
  );
}
