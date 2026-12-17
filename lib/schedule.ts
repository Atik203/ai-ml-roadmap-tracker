import type { Task, WeekFile } from "./content";

export type ScheduleMode = "block" | "balanced";
export const DEFAULT_SCHEDULE_MODE: ScheduleMode = "block";

export type BlockScheduleFile = {
  version: 1;
  source: string;
  template: string;
  weeks: Record<string, { days: Record<string, string[]> }>;
};

export type TaskLocation = {
  week: number;
  day: number;
  blockDay: number;
  blockOrder: number;
};

export type ScheduledDay = {
  day: number;
  label: string;
  compactLabel: string;
  minutes: number;
  tasks: Task[];
};

export type ScheduledWeek = {
  week: number;
  mode: ScheduleMode;
  days: ScheduledDay[];
};

export function normalizeScheduleMode(value: unknown): ScheduleMode {
  return value === "balanced" ? "balanced" : DEFAULT_SCHEDULE_MODE;
}

export type SchedulableTask = {
  week?: number;
  day: number;
  order?: number;
  blockDay?: number;
  blockOrder?: number;
};

/**
 * Compare two tasks within the same week by their scheduled day and within-day
 * order for the active layout (canonical order for balanced, block order for
 * block). Used by exports so same-day ordering matches the visible day plan.
 */
export function compareScheduledTasks(
  a: SchedulableTask,
  b: SchedulableTask,
  mode: ScheduleMode,
): number {
  const dayA = mode === "block" && typeof a.blockDay === "number" ? a.blockDay : a.day;
  const dayB = mode === "block" && typeof b.blockDay === "number" ? b.blockDay : b.day;
  if (dayA !== dayB) return dayA - dayB;
  const orderA =
    mode === "block" && typeof a.blockOrder === "number" ? a.blockOrder : (a.order ?? 0);
  const orderB =
    mode === "block" && typeof b.blockOrder === "number" ? b.blockOrder : (b.order ?? 0);
  if (orderA !== orderB) return orderA - orderB;
  return a.day - b.day;
}

export function scheduleDayLabels(
  week: number,
  day: number,
  tasks: Pick<Task, "type">[],
  compact = false,
): { label: string; compactLabel: string } {
  if (tasks.length > 0 && tasks.every((t) => t.type === "rest")) {
    return { label: "Rest", compactLabel: "Rest" };
  }
  if (day === 6) return { label: "Review", compactLabel: "Review" };
  if (day === 7) return { label: "Rest", compactLabel: "Rest" };
  if (week % 4 === 0 && day === 5) return { label: "Month gate", compactLabel: "Gate" };
  return {
    label: compact ? `Day ${day}` : `Focus day ${day}`,
    compactLabel: `Day ${day}`,
  };
}

function buildScheduledWeek(
  week: WeekFile,
  mode: ScheduleMode,
  groups: Map<number, Task[]>,
): ScheduledWeek {
  const days: ScheduledDay[] = [];
  for (const day of [...groups.keys()].sort((a, b) => a - b)) {
    const tasks = groups.get(day) ?? [];
    if (tasks.length === 0) continue;
    const minutes = tasks.reduce((n, t) => n + t.plannedMinutes, 0);
    const { label, compactLabel } = scheduleDayLabels(week.week, day, tasks);
    days.push({ day, label, compactLabel, minutes, tasks });
  }
  return { week: week.week, mode, days };
}

/**
 * Group a week's tasks into day plans for the chosen layout. Content JSON is
 * never mutated: "balanced" uses canonical day/order, "block" uses the
 * generated block-schedule.json mapping (falling back to canonical days when
 * the mapping is missing or incomplete so no task is ever dropped).
 */
export function scheduleWeek(
  week: WeekFile,
  mode: ScheduleMode,
  block: BlockScheduleFile | null | undefined,
): ScheduledWeek {
  if (mode === "block") {
    const rawDays = block?.weeks?.[String(week.week)]?.days;
    if (rawDays) {
      const byId = new Map(week.tasks.map((t) => [t.id, t]));
      const used = new Set<string>();
      const groups = new Map<number, Task[]>();
      for (let day = 1; day <= 7; day += 1) {
        const ids = rawDays[String(day)];
        if (!Array.isArray(ids)) continue;
        const list: Task[] = [];
        for (const id of ids) {
          const task = byId.get(id);
          if (task && !used.has(id)) {
            list.push(task);
            used.add(id);
          }
        }
        if (list.length > 0) groups.set(day, list);
      }
      const leftovers = week.tasks
        .filter((t) => !used.has(t.id))
        .sort((a, b) => a.day - b.day || (a.order ?? 0) - (b.order ?? 0));
      for (const task of leftovers) {
        const list = groups.get(task.day) ?? [];
        list.push(task);
        groups.set(task.day, list);
      }
      return buildScheduledWeek(week, "block", groups);
    }
  }

  const groups = new Map<number, Task[]>();
  const canonical = [...week.tasks].sort(
    (a, b) => a.day - b.day || (a.order ?? 0) - (b.order ?? 0),
  );
  for (const task of canonical) {
    const list = groups.get(task.day) ?? [];
    list.push(task);
    groups.set(task.day, list);
  }
  return buildScheduledWeek(week, mode, groups);
}

/** Per-task canonical day plus block-scheduled day and 1-based within-day order. */
export function taskLocationMap(
  weeks: WeekFile[],
  block: BlockScheduleFile | null | undefined,
): Record<string, TaskLocation> {
  const out: Record<string, TaskLocation> = {};
  for (const week of weeks) {
    const rawDays = block?.weeks?.[String(week.week)]?.days;
    const mapped = new Map<string, { day: number; order: number }>();
    if (rawDays) {
      for (let day = 1; day <= 7; day += 1) {
        const ids = rawDays[String(day)];
        if (!Array.isArray(ids)) continue;
        ids.forEach((id, index) => {
          if (!mapped.has(id)) mapped.set(id, { day, order: index + 1 });
        });
      }
    }
    const fallbackOrder = new Map<string, number>();
    const perDay = new Map<number, number>();
    const canonical = [...week.tasks].sort(
      (a, b) => a.day - b.day || (a.order ?? 0) - (b.order ?? 0),
    );
    for (const task of canonical) {
      const next = (perDay.get(task.day) ?? 0) + 1;
      perDay.set(task.day, next);
      fallbackOrder.set(task.id, next);
    }
    for (const task of week.tasks) {
      const loc = mapped.get(task.id);
      out[task.id] = {
        week: week.week,
        day: task.day,
        blockDay: loc?.day ?? task.day,
        blockOrder: loc?.order ?? fallbackOrder.get(task.id) ?? 1,
      };
    }
  }
  return out;
}
