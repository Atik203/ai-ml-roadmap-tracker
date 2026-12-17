import type { Task, WeekFile } from "./content";

export type ScheduleMode = "block" | "balanced";
export const DEFAULT_SCHEDULE_MODE: ScheduleMode = "block";

export type FocusDays = 5 | 4 | 3;
export const FOCUS_DAY_OPTIONS: FocusDays[] = [5, 4, 3];
export const DEFAULT_FOCUS_DAYS: FocusDays = 5;

/** One-based weekday numbers, Monday = 1 … Sunday = 7 (matches content days). */
export const WEEKDAY_LONG = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;
export const WEEKDAY_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export type WeekShape = {
  focusDays: FocusDays;
  /** One weekday per focus day, sorted ascending. */
  focusWeekdays: number[];
  reviewWeekday: number;
};

export const DEFAULT_WEEK_SHAPE: WeekShape = {
  focusDays: DEFAULT_FOCUS_DAYS,
  focusWeekdays: [1, 2, 3, 4, 5],
  reviewWeekday: 6,
};

export function normalizeFocusDays(value: unknown): FocusDays {
  return value === 4 || value === 3 || value === 5 ? value : DEFAULT_FOCUS_DAYS;
}

export function weekdayLong(weekday: number): string {
  return WEEKDAY_LONG[weekday - 1] ?? `Day ${weekday}`;
}

export function weekdayShort(weekday: number): string {
  return WEEKDAY_SHORT[weekday - 1] ?? `D${weekday}`;
}

/** Zero-based index of a focus count's generated schedule: 5 → 0, 4 → 1, 3 → 2. */
export function layoutIndex(focusDays: FocusDays): number {
  return 5 - focusDays;
}

function isWeekday(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 7;
}

/**
 * Resolve a stored week shape. Missing or malformed values fall back to the
 * default (Mon–Fri focus, Saturday review); duplicates and out-of-range
 * weekdays are dropped, and the review day moves after the last focus day when
 * it would break the week's chronological order.
 */
export function normalizeWeekShape(raw: unknown): WeekShape {
  const record =
    raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  const focusDays = normalizeFocusDays(record.focusDays);
  const rawWeekdays = Array.isArray(record.focusWeekdays) ? record.focusWeekdays : [];
  const focusWeekdays: number[] = [];
  for (const value of rawWeekdays) {
    if (isWeekday(value) && !focusWeekdays.includes(value)) focusWeekdays.push(value);
  }
  focusWeekdays.sort((a, b) => a - b);
  for (let weekday = 1; focusWeekdays.length < focusDays && weekday <= 7; weekday += 1) {
    if (!focusWeekdays.includes(weekday)) focusWeekdays.push(weekday);
  }
  focusWeekdays.length = focusDays;
  focusWeekdays.sort((a, b) => a - b);

  let reviewWeekday = isWeekday(record.reviewWeekday) ? record.reviewWeekday : 0;
  const maxFocus = focusWeekdays[focusWeekdays.length - 1] ?? 0;
  if (
    !reviewWeekday ||
    focusWeekdays.includes(reviewWeekday) ||
    reviewWeekday <= maxFocus
  ) {
    reviewWeekday = 0;
    for (let weekday = maxFocus + 1; weekday <= 7; weekday += 1) {
      if (!focusWeekdays.includes(weekday)) {
        reviewWeekday = weekday;
        break;
      }
    }
    for (let weekday = 1; !reviewWeekday && weekday <= 7; weekday += 1) {
      if (!focusWeekdays.includes(weekday)) reviewWeekday = weekday;
    }
  }
  return { focusDays, focusWeekdays, reviewWeekday };
}

/** Human-readable problem with a week shape, or null when it is usable. */
export function validateWeekShape(shape: WeekShape): string | null {
  if (shape.focusWeekdays.length !== shape.focusDays) {
    return `Pick exactly ${shape.focusDays} focus days.`;
  }
  if (new Set(shape.focusWeekdays).size !== shape.focusWeekdays.length) {
    return "Focus days must be different weekdays.";
  }
  if (shape.focusWeekdays.includes(shape.reviewWeekday)) {
    return "The review day must differ from your focus days.";
  }
  const maxFocus = Math.max(...shape.focusWeekdays);
  if (shape.reviewWeekday <= maxFocus) {
    return `Pick a review day after your last focus day (${weekdayLong(maxFocus)}), e.g. ${weekdayShort(maxFocus + 1 <= 7 ? maxFocus + 1 : 7)}.`;
  }
  return null;
}

/**
 * Slot → weekday for the seven-day study cycle: focus slots 1..N get the chosen
 * focus weekdays in ascending order, slot N+1 is the review day and the rest
 * fill the remaining weekdays. Day 1 is the learner's first focus day.
 */
export function slotWeekdayMap(shape: WeekShape): number[] {
  const focus = [...shape.focusWeekdays].sort((a, b) => a - b);
  const used = new Set([...focus, shape.reviewWeekday]);
  const rest: number[] = [];
  for (let weekday = 1; weekday <= 7; weekday += 1) {
    if (!used.has(weekday)) rest.push(weekday);
  }
  const slots = [0, ...focus, shape.reviewWeekday, ...rest];
  return slots.slice(0, 8);
}

export function weekdaySlotMap(shape: WeekShape): Record<number, number> {
  const out: Record<number, number> = {};
  slotWeekdayMap(shape).forEach((weekday, slot) => {
    if (slot > 0 && weekday) out[weekday] = slot;
  });
  return out;
}

export type BlockScheduleFile = {
  version: 1;
  source: string;
  template: string;
  focusDays?: number;
  weeks: Record<string, { days: Record<string, string[]> }>;
};

export type TaskLocation = {
  week: number;
  day: number;
  blockDay: number;
  blockOrder: number;
  /** Block day/order for each focus count, indexed by layoutIndex(): 5, 4, 3. */
  blockDays: number[];
  blockOrders: number[];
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

export type SchedulableTask = {
  week?: number;
  day: number;
  order?: number;
  blockDay?: number;
  blockOrder?: number;
  blockDays?: number[];
  blockOrders?: number[];
};

export function normalizeScheduleMode(value: unknown): ScheduleMode {
  return value === "balanced" ? "balanced" : DEFAULT_SCHEDULE_MODE;
}

/** Scheduled day slot for a task in the active layout. */
export function scheduledDayOf(
  task: SchedulableTask,
  mode: ScheduleMode,
  focusDays: FocusDays = DEFAULT_FOCUS_DAYS,
): number {
  if (mode !== "block") return task.day;
  const fromList = task.blockDays?.[layoutIndex(focusDays)];
  if (typeof fromList === "number") return fromList;
  if (typeof task.blockDay === "number") return task.blockDay;
  return task.day;
}

/** Within-day order for a task in the active layout. */
export function scheduledOrderOf(
  task: SchedulableTask,
  mode: ScheduleMode,
  focusDays: FocusDays = DEFAULT_FOCUS_DAYS,
): number {
  if (mode !== "block") return task.order ?? 0;
  const fromList = task.blockOrders?.[layoutIndex(focusDays)];
  if (typeof fromList === "number") return fromList;
  if (typeof task.blockOrder === "number") return task.blockOrder;
  return task.order ?? 0;
}

/**
 * Compare two tasks within the same week by their scheduled day and within-day
 * order for the active layout (canonical order for balanced, block order for
 * block). Used by exports so same-day ordering matches the visible day plan.
 */
export function compareScheduledTasks(
  a: SchedulableTask,
  b: SchedulableTask,
  mode: ScheduleMode,
  focusDays: FocusDays = DEFAULT_FOCUS_DAYS,
): number {
  const dayA = scheduledDayOf(a, mode, focusDays);
  const dayB = scheduledDayOf(b, mode, focusDays);
  if (dayA !== dayB) return dayA - dayB;
  const orderA = scheduledOrderOf(a, mode, focusDays);
  const orderB = scheduledOrderOf(b, mode, focusDays);
  if (orderA !== orderB) return orderA - orderB;
  return a.day - b.day;
}

export function scheduleDayLabels(
  week: number,
  day: number,
  tasks: Pick<Task, "type">[],
  compact = false,
  focusDays: FocusDays = DEFAULT_FOCUS_DAYS,
): { label: string; compactLabel: string } {
  if (tasks.length > 0 && tasks.every((t) => t.type === "rest")) {
    return { label: "Rest", compactLabel: "Rest" };
  }
  if (tasks.some((t) => t.type === "gate")) {
    return { label: "Month gate", compactLabel: "Gate" };
  }
  const hasLearning = tasks.some(
    (t) => t.type !== "review" && t.type !== "gate" && t.type !== "rest",
  );
  if (!hasLearning && tasks.length > 0) {
    if (tasks.some((t) => t.type === "review")) {
      return { label: "Review", compactLabel: "Review" };
    }
    return { label: "Rest", compactLabel: "Rest" };
  }
  if (!hasLearning && tasks.length === 0) {
    return day > focusDays + 1
      ? { label: "Rest", compactLabel: "Rest" }
      : { label: "Review", compactLabel: "Review" };
  }
  void week;
  return {
    label: compact ? `Day ${day}` : `Focus day ${day}`,
    compactLabel: `Day ${day}`,
  };
}

function buildScheduledWeek(
  week: WeekFile,
  mode: ScheduleMode,
  groups: Map<number, Task[]>,
  focusDays: FocusDays,
): ScheduledWeek {
  const days: ScheduledDay[] = [];
  for (const day of [...groups.keys()].sort((a, b) => a - b)) {
    const tasks = groups.get(day) ?? [];
    if (tasks.length === 0) continue;
    const minutes = tasks.reduce((n, t) => n + t.plannedMinutes, 0);
    const { label, compactLabel } = scheduleDayLabels(week.week, day, tasks, false, focusDays);
    days.push({ day, label, compactLabel, minutes, tasks });
  }
  return { week: week.week, mode, days };
}

/**
 * Group a week's tasks into day plans for the chosen layout. Content JSON is
 * never mutated: "balanced" uses canonical day/order, "block" uses the
 * generated block schedule mapping (falling back to canonical days when the
 * mapping is missing or incomplete so no task is ever dropped).
 */
export function scheduleWeek(
  week: WeekFile,
  mode: ScheduleMode,
  block: BlockScheduleFile | null | undefined,
  focusDays: FocusDays = DEFAULT_FOCUS_DAYS,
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
      return buildScheduledWeek(week, "block", groups, focusDays);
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
  return buildScheduledWeek(week, mode, groups, focusDays);
}

function locationMapFor(
  weeks: WeekFile[],
  block: BlockScheduleFile | null | undefined,
): Record<string, { day: number; order: number }> {
  const out: Record<string, { day: number; order: number }> = {};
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
      out[task.id] = mapped.get(task.id) ?? {
        day: task.day,
        order: fallbackOrder.get(task.id) ?? 1,
      };
    }
  }
  return out;
}

/**
 * Per-task location for every focus-count layout. `block` is the 5-focus
 * schedule; `blockByFocusDays` optionally supplies the 4- and 3-focus ones so
 * exports and the search index can follow the learner's chosen week shape.
 */
export function taskLocationMap(
  weeks: WeekFile[],
  block: BlockScheduleFile | null | undefined,
  blockByFocusDays?: Partial<Record<FocusDays, BlockScheduleFile | null | undefined>>,
): Record<string, TaskLocation> {
  const layouts = FOCUS_DAY_OPTIONS.map((focusDays) =>
    locationMapFor(
      weeks,
      focusDays === 5 ? block : (blockByFocusDays?.[focusDays] ?? null),
    ),
  );  const out: Record<string, TaskLocation> = {};
  for (const week of weeks) {
    for (const task of week.tasks) {
      const perLayout = layouts.map((layout) => layout[task.id]);
      const primary = perLayout[0] ?? { day: task.day, order: 1 };
      out[task.id] = {
        week: week.week,
        day: task.day,
        blockDay: primary.day,
        blockOrder: primary.order,
        blockDays: perLayout.map((loc) => loc?.day ?? task.day),
        blockOrders: perLayout.map((loc, index) => loc?.order ?? index + 1),
      };
    }
  }
  return out;
}
