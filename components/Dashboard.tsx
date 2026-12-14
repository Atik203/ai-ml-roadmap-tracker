"use client";

import type { DashWeek } from "@/lib/dashboard-types";
import TodayCard from "./TodayCard";
import MomentumSection from "./MomentumSection";

/**
 * Single client island for the dashboard's personalised surface. One `weeks`
 * prop feeds Today (current day's tasks with inline status), the activity
 * heatmap, the pace/focus card, the catch-up planner and the share card.
 */
export default function Dashboard({ weeks }: { weeks: DashWeek[] }) {
  return (
    <>
      <TodayCard weeks={weeks} />
      <MomentumSection weeks={weeks} />
    </>
  );
}
