"use client";

import { useEffect, useMemo, useState } from "react";
import type { DashWeek } from "@/lib/dashboard-types";
import { useTaskProgress } from "@/lib/progress";
import { EVENTS } from "@/lib/storage-keys";
import { currentStreak, loadActivity, type ActivityLog } from "@/lib/activity";
import { useClientToday } from "@/lib/today";
import ActivityHeatmap from "./ActivityHeatmap";
import PaceCard from "./PaceCard";
import CatchUpCard from "./CatchUpCard";
import ShareProgressButton, { type ShareStats } from "./ShareProgressButton";

/** Dashboard momentum band: activity heatmap, pace + focus, catch-up planner, share card. */
export default function MomentumSection({ weeks }: { weeks: DashWeek[] }) {
  const { map } = useTaskProgress();
  const today = useClientToday();
  const [activity, setActivity] = useState<ActivityLog>({});

  useEffect(() => {
    const load = () => setActivity(loadActivity());
    load();
    window.addEventListener(EVENTS.activity, load);
    window.addEventListener(EVENTS.progress, load);
    window.addEventListener("storage", load);
    return () => {
      window.removeEventListener(EVENTS.activity, load);
      window.removeEventListener(EVENTS.progress, load);
      window.removeEventListener("storage", load);
    };
  }, []);

  const flatTasks = useMemo(
    () =>
      weeks.flatMap((w) =>
        w.tasks
          .filter((t) => t.type !== "rest")
          .map((t) => ({ id: t.id, plannedMinutes: t.plannedMinutes })),
      ),
    [weeks],
  );

  const stats = useMemo<ShareStats>(() => {
    let total = 0;
    let done = 0;
    let known = 0;
    let inProgress = 0;
    let weeksTouched = 0;
    for (const w of weeks) {
      let weekDone = false;
      for (const t of w.tasks) {
        // Progress counts required work only: rest days and optional flex
        // tasks never block 100%; Known counts as covered.
        if (t.type === "rest" || t.optional) continue;
        total += 1;
        const s = map[t.id] ?? "todo";
        if (s === "done") {
          done += 1;
          weekDone = true;
        } else if (s === "skipped") {
          known += 1;
          weekDone = true;
        } else if (s === "in_progress") inProgress += 1;
      }
      if (weekDone) weeksTouched += 1;
    }
    return {
      total,
      done,
      known,
      inProgress,
      streak: today ? currentStreak(activity, today) : 0,
      weeksTouched,
      weeksTotal: weeks.length,
    };
  }, [weeks, map, activity, today]);

  return (
    <section aria-labelledby="momentum-heading" className="mt-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold tracking-[0.18em] text-accent uppercase">Momentum</p>
          <h2 id="momentum-heading" className="font-display mt-1 text-2xl font-semibold text-ink">
            Rhythm, pace &amp; catch-up
          </h2>
        </div>
        <ShareProgressButton stats={stats} />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          <ActivityHeatmap activity={activity} />
        </div>
        <PaceCard tasks={flatTasks} />
      </div>
      <CatchUpCard weeks={weeks} />
    </section>
  );
}
