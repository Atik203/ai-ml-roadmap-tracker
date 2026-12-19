import type { WeekFile } from "./content";
import {
  DEFAULT_FOCUS_DAYS,
  scheduleWeek,
  type BlockScheduleFile,
  type FocusDays,
  type ScheduleMode,
} from "./schedule";

export type RhythmSubjectId = "ai-ml" | "dsa" | "ielts" | "software" | "core-cs";

export type RhythmSubjectSummary = {
  id: RhythmSubjectId;
  label: string;
  weeklyMinutes: number;
  /** Study-day slots (1-based) where this subject regularly appears. */
  days: number[];
};

export type RhythmSummary = {
  mode: ScheduleMode;
  focusDays: FocusDays;
  subjects: RhythmSubjectSummary[];
  reviewMinutes: number;
  totalMinutes: number;
  tasksCount: number;
  weeksCount: number;
};

const SUBJECT_SPECS: { id: RhythmSubjectId; label: string; types: Set<string> }[] = [
  {
    id: "ai-ml",
    label: "AI/ML core",
    types: new Set(["reading", "theory", "lab", "math"]),
  },
  { id: "dsa", label: "DSA", types: new Set(["dsa"]) },
  { id: "ielts", label: "IELTS", types: new Set(["ielts"]) },
  { id: "software", label: "Software", types: new Set(["software"]) },
  { id: "core-cs", label: "Core CS", types: new Set(["core-cs"]) },
];

function subjectIdForType(type: string): RhythmSubjectId | null {
  for (const spec of SUBJECT_SPECS) {
    if (spec.types.has(type)) return spec.id;
  }
  return null;
}

/**
 * Average weekly minutes and active study-day slots per subject for one
 * layout, derived from the real week content and the active schedule so the
 * home-page summary can never drift from the day plans.
 */
export function buildRhythmSummary(
  weeks: WeekFile[],
  block: BlockScheduleFile | null | undefined,
  mode: ScheduleMode,
  focusDays: FocusDays = DEFAULT_FOCUS_DAYS,
): RhythmSummary {
  const totals = new Map<RhythmSubjectId, number>();
  const dayCounts = new Map<RhythmSubjectId, Map<number, number>>();
  let reviewMinutes = 0;
  let totalMinutes = 0;
  let tasksCount = 0;

  for (const week of weeks) {
    tasksCount += week.tasks.length;
    const scheduled = scheduleWeek(week, mode, block, focusDays);
    for (const scheduledDay of scheduled.days) {
      for (const task of scheduledDay.tasks) {
        totalMinutes += task.plannedMinutes;
        if (task.type === "review" || task.type === "gate") {
          reviewMinutes += task.plannedMinutes;
          continue;
        }
        if (task.type === "rest") continue;
        const id = subjectIdForType(task.type);
        if (!id) continue;
        totals.set(id, (totals.get(id) ?? 0) + task.plannedMinutes);
        const counts = dayCounts.get(id) ?? new Map<number, number>();
        counts.set(scheduledDay.day, (counts.get(scheduledDay.day) ?? 0) + 1);
        dayCounts.set(id, counts);
      }
    }
  }

  const weekCount = Math.max(1, weeks.length);
  const subjects: RhythmSubjectSummary[] = SUBJECT_SPECS.map((spec) => {
    const counts = dayCounts.get(spec.id) ?? new Map<number, number>();
    const days = [...counts.entries()]
      .filter(([, count]) => count >= Math.max(1, weeks.length / 2))
      .map(([day]) => day)
      .sort((a, b) => a - b);
    return {
      id: spec.id,
      label: spec.label,
      weeklyMinutes: Math.round((totals.get(spec.id) ?? 0) / weekCount),
      days,
    };
  });

  return {
    mode,
    focusDays,
    subjects,
    reviewMinutes: Math.round(reviewMinutes / weekCount),
    totalMinutes: Math.round(totalMinutes / weekCount),
    tasksCount,
    weeksCount: weeks.length,
  };
}

export function formatRhythmMinutes(minutes: number): string {
  const rounded = Math.max(5, Math.round(minutes / 5) * 5);
  const hours = Math.floor(rounded / 60);
  const mins = rounded % 60;
  if (hours === 0) return `${mins}m`;
  return mins === 0 ? `${hours}h` : `${hours}h ${mins}m`;
}

export function rhythmDaysLabel(days: number[]): string {
  if (days.length === 5 && days.every((day, index) => day === index + 1)) {
    return "Mon–Fri";
  }
  return days.map((day) => `Day ${day}`).join(" · ");
}
