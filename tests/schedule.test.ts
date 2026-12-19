import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  DEFAULT_FOCUS_DAYS,
  DEFAULT_SCHEDULE_MODE,
  DEFAULT_WEEK_SHAPE,
  DEFAULT_WEEK_START,
  FOCUS_DAY_OPTIONS,
  compareScheduledTasks,
  layoutIndex,
  normalizeFocusDays,
  normalizeScheduleMode,
  normalizeWeekShape,
  orderedFocusWeekdays,
  scheduleDayLabels,
  scheduleWeek,
  slotWeekdayMap,
  taskLocationMap,
  validateWeekShape,
  weekSerial,
  weekdaySerialIndex,
  weekdaySlotMap,
  type BlockScheduleFile,
  type FocusDays,
  type WeekShape,
} from "../lib/schedule";
import type { Task, WeekFile } from "../lib/content";

const ROOT = process.cwd();

function loadWeekFiles(): WeekFile[] {
  const weeks: WeekFile[] = [];
  for (let month = 1; month <= 8; month += 1) {
    const dir = path.join(ROOT, "content", `month-${String(month).padStart(2, "0")}`);
    if (!fs.existsSync(dir)) continue;
    for (const file of fs.readdirSync(dir).filter((f) => /^week-\d+\.json$/.test(f))) {
      weeks.push(JSON.parse(fs.readFileSync(path.join(dir, file), "utf-8")) as WeekFile);
    }
  }
  return weeks.sort((a, b) => a.week - b.week);
}

function makeTask(partial: Partial<Task> & { id: string }): Task {
  return {
    week: 1,
    day: 1,
    order: 1,
    type: "theory",
    title: partial.id,
    plannedMinutes: 10,
    bookRef: null,
    labPath: null,
    ...partial,
  };
}

function makeWeek(tasks: Task[]): WeekFile {
  return { week: 1, month: 1, theme: "Test week", goal: "Test goal", tasks };
}

test("normalizeScheduleMode defaults unknown values to block", () => {
  assert.equal(DEFAULT_SCHEDULE_MODE, "block");
  assert.equal(normalizeScheduleMode(undefined), "block");
  assert.equal(normalizeScheduleMode(null), "block");
  assert.equal(normalizeScheduleMode(""), "block");
  assert.equal(normalizeScheduleMode("BLOCK"), "block");
  assert.equal(normalizeScheduleMode("balanced"), "balanced");
  assert.equal(normalizeScheduleMode("block"), "block");
});

test("scheduleDayLabels matches existing day-label rules", () => {
  assert.deepEqual(scheduleDayLabels(4, 5, [{ type: "gate" }]), {
    label: "Month gate",
    compactLabel: "Gate",
  });
  assert.deepEqual(scheduleDayLabels(1, 6, [{ type: "review" }]), {
    label: "Review",
    compactLabel: "Review",
  });
  assert.deepEqual(scheduleDayLabels(1, 7, [{ type: "rest" }]), {
    label: "Rest",
    compactLabel: "Rest",
  });
  assert.deepEqual(scheduleDayLabels(1, 6, [{ type: "rest" }]), {
    label: "Rest",
    compactLabel: "Rest",
  });
  assert.deepEqual(scheduleDayLabels(2, 2, [{ type: "theory" }]), {
    label: "Focus day 2",
    compactLabel: "Day 2",
  });
});

test("balanced schedule reproduces canonical grouping for all 32 weeks", () => {
  const weeks = loadWeekFiles();
  assert.equal(weeks.length, 32);
  for (const week of weeks) {
    const scheduled = scheduleWeek(week, "balanced", null);
    assert.equal(scheduled.mode, "balanced");
    const tasks = scheduled.days.flatMap((d) => d.tasks);
    assert.equal(tasks.length, week.tasks.length, `week ${week.week} task count`);
    assert.deepEqual(
      [...tasks.map((t) => t.id)].sort(),
      week.tasks.map((t) => t.id).sort(),
      `week ${week.week} task IDs`,
    );
    assert.equal(
      tasks.reduce((n, t) => n + t.plannedMinutes, 0),
      week.tasks.reduce((n, t) => n + t.plannedMinutes, 0),
      `week ${week.week} minutes`,
    );
    for (const day of scheduled.days) {
      const expected = week.tasks
        .filter((t) => t.day === day.day)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        .map((t) => t.id);
      assert.deepEqual(
        day.tasks.map((t) => t.id),
        expected,
        `week ${week.week} day ${day.day} order`,
      );
      assert.equal(
        day.minutes,
        day.tasks.reduce((n, t) => n + t.plannedMinutes, 0),
        `week ${week.week} day ${day.day} minutes`,
      );
    }
    assert.deepEqual(
      scheduled.days.map((d) => d.day),
      [...new Set(week.tasks.map((t) => t.day))].sort((a, b) => a - b),
    );
  }
});

test("block schedule follows mapping order and appends unmapped tasks to canonical day", () => {
  const week = makeWeek([
    makeTask({ id: "a", day: 1, order: 1, type: "reading", plannedMinutes: 45 }),
    makeTask({ id: "b", day: 1, order: 2, type: "lab", plannedMinutes: 60 }),
    makeTask({ id: "c", day: 2, order: 1, type: "dsa", plannedMinutes: 45 }),
    makeTask({ id: "d", day: 2, order: 2, type: "ielts", plannedMinutes: 30 }),
  ]);
  const block: BlockScheduleFile = {
    version: 1,
    source: "test",
    template: "test",
    weeks: {
      "1": {
        days: {
          "1": ["b"],
          "2": ["c", "a"],
        },
      },
    },
  };
  const scheduled = scheduleWeek(week, "block", block);
  assert.equal(scheduled.mode, "block");
  assert.deepEqual(
    scheduled.days.map((d) => ({ day: d.day, ids: d.tasks.map((t) => t.id) })),
    [
      { day: 1, ids: ["b"] },
      { day: 2, ids: ["c", "a", "d"] },
    ],
  );
  assert.equal(scheduled.days[0].label, "Focus day 1");
  assert.equal(scheduled.days[1].minutes, 45 + 45 + 30);
});

test("block mode falls back to canonical grouping when block map is missing", () => {
  const week = makeWeek([
    makeTask({ id: "a", day: 1, order: 2, type: "reading" }),
    makeTask({ id: "b", day: 1, order: 1, type: "theory" }),
    makeTask({ id: "c", day: 2, order: 1, type: "lab" }),
  ]);
  const scheduled = scheduleWeek(week, "block", null);
  assert.equal(scheduled.mode, "block");
  assert.deepEqual(
    scheduled.days.map((d) => ({ day: d.day, ids: d.tasks.map((t) => t.id) })),
    [
      { day: 1, ids: ["b", "a"] },
      { day: 2, ids: ["c"] },
    ],
  );
});

test("compareScheduledTasks orders by scheduled day then active-mode order", () => {
  const a = { week: 1, day: 1, order: 2, blockDay: 1, blockOrder: 3 };
  const b = { week: 1, day: 1, order: 1, blockDay: 1, blockOrder: 1 };
  assert.deepEqual(
    [a, b].sort((x, y) => compareScheduledTasks(x, y, "balanced")).map((t) => t.order),
    [1, 2],
  );
  assert.deepEqual(
    [a, b].sort((x, y) => compareScheduledTasks(x, y, "block")).map((t) => t.blockOrder),
    [1, 3],
  );
  const c = { week: 1, day: 4, order: 1, blockDay: 1, blockOrder: 2 };
  const d = { week: 1, day: 2, order: 1, blockDay: 3, blockOrder: 1 };
  assert.deepEqual(
    [c, d].sort((x, y) => compareScheduledTasks(x, y, "block")).map((t) => t.day),
    [4, 2],
  );
  assert.deepEqual(
    [c, d].sort((x, y) => compareScheduledTasks(x, y, "balanced")).map((t) => t.day),
    [2, 4],
  );
});

test("deload week block schedule keeps Month gate on Day 5 and Rest on Days 6 and 7", () => {
  const weeks = loadWeekFiles();
  const week4 = weeks.find((w) => w.week === 4);
  assert.ok(week4);
  const block = JSON.parse(
    fs.readFileSync(path.join(ROOT, "content", "block-schedule.json"), "utf-8"),
  ) as BlockScheduleFile;
  const scheduled = scheduleWeek(week4, "block", block);
  assert.equal(scheduled.days.length, 7);
  assert.equal(scheduled.days.find((d) => d.day === 5)?.label, "Month gate");
  assert.equal(scheduled.days.find((d) => d.day === 6)?.label, "Rest");
  assert.equal(scheduled.days.find((d) => d.day === 7)?.label, "Rest");
});

test("taskLocationMap resolves block day/order and falls back per task", () => {
  const week = makeWeek([
    makeTask({ id: "a", day: 1, order: 1, type: "reading" }),
    makeTask({ id: "b", day: 1, order: 2, type: "lab" }),
    makeTask({ id: "c", day: 2, order: 1, type: "dsa" }),
    makeTask({ id: "d", day: 2, order: 2, type: "ielts" }),
  ]);
  const block: BlockScheduleFile = {
    version: 1,
    source: "test",
    template: "test",
    weeks: { "1": { days: { "1": ["b", "a"], "3": ["c"] } } },
  };
  const map = taskLocationMap([week], block);
  assert.deepEqual(map.a, {
    week: 1,
    day: 1,
    blockDay: 1,
    blockOrder: 2,
    blockDays: [1, 1, 1, 1],
    blockOrders: [2, 1, 1, 1],
  });
  assert.deepEqual(map.b, {
    week: 1,
    day: 1,
    blockDay: 1,
    blockOrder: 1,
    blockDays: [1, 1, 1, 1],
    blockOrders: [1, 2, 2, 2],
  });
  assert.deepEqual(map.c, {
    week: 1,
    day: 2,
    blockDay: 3,
    blockOrder: 1,
    blockDays: [3, 2, 2, 2],
    blockOrders: [1, 1, 1, 1],
  });
  // d is missing from the map: fall back to its canonical day and order.
  assert.deepEqual(map.d, {
    week: 1,
    day: 2,
    blockDay: 2,
    blockOrder: 2,
    blockDays: [2, 2, 2, 2],
    blockOrders: [2, 2, 2, 2],
  });
});

test("week shape maps focus weekdays, review and rest onto study slots", () => {
  const shape = normalizeWeekShape({
    focusDays: 3,
    focusWeekdays: [1, 3, 5],
    reviewWeekday: 6,
  });
  assert.deepEqual(shape, {
    focusDays: 3,
    focusWeekdays: [1, 3, 5],
    reviewWeekday: 6,
    weekStart: DEFAULT_WEEK_START,
  });
  assert.equal(validateWeekShape(shape), null);
  // slots 1..3 = focus Mon/Wed/Fri, slot 4 = review Sat, slots 5..7 = rest Tue/Thu/Sun
  assert.deepEqual(slotWeekdayMap(shape), [0, 1, 3, 5, 6, 2, 4, 7]);
  assert.deepEqual(weekdaySlotMap(shape), { 1: 1, 3: 2, 5: 3, 6: 4, 2: 5, 4: 6, 7: 7 });
});

test("week shape normalises bad values and rejects a review day before focus days", () => {
  assert.deepEqual(normalizeWeekShape(undefined), DEFAULT_WEEK_SHAPE);
  assert.deepEqual(
    normalizeWeekShape({ focusDays: 9, focusWeekdays: [3, 3, 8], reviewWeekday: 3 }),
    { focusDays: 5, focusWeekdays: [1, 2, 3, 4, 5], reviewWeekday: 6, weekStart: DEFAULT_WEEK_START },
  );
  const midday = normalizeWeekShape({
    focusDays: 3,
    focusWeekdays: [2, 5, 6],
    reviewWeekday: 3,
  });
  // A review day that is not after the last focus day is moved after it.
  assert.deepEqual(midday, {
    focusDays: 3,
    focusWeekdays: [2, 5, 6],
    reviewWeekday: 7,
    weekStart: DEFAULT_WEEK_START,
  });
  assert.match(
    validateWeekShape({ focusDays: 3, focusWeekdays: [2, 4, 6], reviewWeekday: 3 }) ?? "",
    /review day after/,
  );
});

test("a Saturday-start week orders focus days Sat-first and accepts Sunday as a focus day", () => {
  // The reported case: 5 focus days Sat, Sun, Tue, Wed, Thu with a Sat-first
  // serial. ISO "max focus = Sunday" must not produce the bogus
  // "review day after Sunday, e.g. Sun" error.
  const shape = normalizeWeekShape({
    focusDays: 5,
    focusWeekdays: [2, 3, 4, 6, 7],
    reviewWeekday: 6,
    weekStart: 6,
  });
  assert.deepEqual(shape, {
    focusDays: 5,
    focusWeekdays: [2, 3, 4, 6, 7],
    reviewWeekday: 5, // Friday follows Thursday in the Sat-first serial
    weekStart: 6,
  });
  assert.equal(validateWeekShape(shape), null);

  assert.deepEqual(weekSerial(shape), [6, 7, 1, 2, 3, 4, 5]);
  assert.deepEqual(orderedFocusWeekdays(shape), [6, 7, 2, 3, 4]);
  assert.equal(orderedFocusWeekdays(shape).at(-1), 4); // last focus day is Thursday
  // Slot 1 is Saturday; focus days come first in serial order, then Friday
  // review, then the remaining weekday (Monday) as rest.
  assert.deepEqual(slotWeekdayMap(shape), [0, 6, 7, 2, 3, 4, 5, 1]);
  assert.deepEqual(weekdaySlotMap(shape), { 6: 1, 7: 2, 2: 3, 3: 4, 4: 5, 5: 6, 1: 7 });
  assert.equal(weekdaySerialIndex(1, 6), 2); // Monday is the 3rd day of a Sat-first week
  assert.equal(weekdaySerialIndex(5, 6), 6); // Friday is the 7th
});

test("review-day validation uses week order, not ISO weekday numbers", () => {
  const shape: WeekShape = {
    focusDays: 5,
    focusWeekdays: [2, 3, 4, 6, 7],
    reviewWeekday: 1, // Monday sits before Thursday in a Sat-first serial
    weekStart: 6,
  };
  const error = validateWeekShape(shape);
  assert.match(error ?? "", /review day after your last focus day \(Thursday\)/);
  assert.match(error ?? "", /e\.g\. Fri/);
  assert.doesNotMatch(error ?? "", /Sunday/);

  // A Monday-start week with the same focus set still reports the last focus
  // day as Sunday, because that is last in the Monday-first serial.
  const mondayFirst = validateWeekShape({ ...shape, weekStart: 1, reviewWeekday: 1 });
  assert.match(mondayFirst ?? "", /last focus day \(Sunday\)/);
});

test("legacy shapes without weekStart keep the Monday-first behaviour", () => {
  const shape = normalizeWeekShape({
    focusDays: 5,
    focusWeekdays: [1, 2, 3, 4, 5],
    reviewWeekday: 6,
  });
  assert.equal(shape.weekStart, DEFAULT_WEEK_START);
  assert.deepEqual(slotWeekdayMap(shape), [0, 1, 2, 3, 4, 5, 6, 7]);
  assert.equal(validateWeekShape(shape), null);
});

test("six focus days are a supported option with stable layout indices", () => {
  assert.deepEqual(FOCUS_DAY_OPTIONS, [5, 4, 3, 6]);
  assert.equal(normalizeFocusDays(6), 6);
  assert.equal(normalizeFocusDays("6"), DEFAULT_FOCUS_DAYS);
  assert.equal(normalizeFocusDays(7), DEFAULT_FOCUS_DAYS);
  const counts: FocusDays[] = [5, 4, 3, 6];
  assert.deepEqual(counts.map(layoutIndex), [0, 1, 2, 3]);
});

test("six focus days make the only free weekday the review day", () => {
  const shape = normalizeWeekShape({
    focusDays: 6,
    focusWeekdays: [1, 2, 3, 4, 5, 6],
    reviewWeekday: 1, // a focus day: replaced by the sole free weekday
  });
  assert.deepEqual(shape, {
    focusDays: 6,
    focusWeekdays: [1, 2, 3, 4, 5, 6],
    reviewWeekday: 7,
    weekStart: DEFAULT_WEEK_START,
  });
  assert.equal(validateWeekShape(shape), null);

  // A review day before the last focus day in serial order is fine with six
  // focus days — the old 5/4/3 constraint must be skipped.
  const satFirst = normalizeWeekShape({
    focusDays: 6,
    focusWeekdays: [2, 3, 4, 5, 6, 7],
    reviewWeekday: 1,
    weekStart: 6,
  });
  assert.deepEqual(satFirst, {
    focusDays: 6,
    focusWeekdays: [2, 3, 4, 5, 6, 7],
    reviewWeekday: 1,
    weekStart: 6,
  });
  assert.equal(validateWeekShape(satFirst), null);
  assert.match(
    validateWeekShape({ ...satFirst, reviewWeekday: 2 }) ?? "",
    /review day must differ/,
  );
  assert.match(
    validateWeekShape({ ...satFirst, reviewWeekday: 0 }) ?? "",
    /remaining weekday/,
  );
});

test("six-focus slot map covers all seven weekdays with no rest slots", () => {
  const shape = normalizeWeekShape({
    focusDays: 6,
    focusWeekdays: [1, 2, 3, 4, 5, 6],
    reviewWeekday: 7,
  });
  const slots = slotWeekdayMap(shape);
  assert.deepEqual(slots, [0, 1, 2, 3, 4, 5, 6, 7]);
  assert.equal(slots.length, 8);
  assert.equal(new Set(slots.slice(1)).size, 7);
  assert.deepEqual(weekdaySlotMap(shape), { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7 });

  const rotated = normalizeWeekShape({
    focusDays: 6,
    focusWeekdays: [2, 3, 4, 5, 6, 7],
    reviewWeekday: 1,
    weekStart: 6,
  });
  const rotatedSlots = slotWeekdayMap(rotated);
  assert.equal(new Set(rotatedSlots.slice(1)).size, 7);
  assert.equal(rotatedSlots[7], 1); // review sits in the last slot
});

test("six-focus day labels keep Review and Focus day N naming", () => {
  assert.deepEqual(
    scheduleDayLabels(1, 7, [{ type: "review" }, { type: "rest" }], false, 6),
    { label: "Review", compactLabel: "Review" },
  );
  assert.deepEqual(scheduleDayLabels(1, 7, [], false, 6), {
    label: "Review",
    compactLabel: "Review",
  });
  assert.deepEqual(scheduleDayLabels(1, 6, [{ type: "theory" }], false, 6), {
    label: "Focus day 6",
    compactLabel: "Day 6",
  });
  assert.deepEqual(scheduleDayLabels(4, 6, [{ type: "gate" }], false, 6), {
    label: "Month gate",
    compactLabel: "Gate",
  });
});
