import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  DEFAULT_SCHEDULE_MODE,
  DEFAULT_WEEK_SHAPE,
  compareScheduledTasks,
  normalizeScheduleMode,
  normalizeWeekShape,
  scheduleDayLabels,
  scheduleWeek,
  slotWeekdayMap,
  taskLocationMap,
  validateWeekShape,
  weekdaySlotMap,
  type BlockScheduleFile,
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
    blockDays: [1, 1, 1],
    blockOrders: [2, 1, 1],
  });
  assert.deepEqual(map.b, {
    week: 1,
    day: 1,
    blockDay: 1,
    blockOrder: 1,
    blockDays: [1, 1, 1],
    blockOrders: [1, 2, 2],
  });
  assert.deepEqual(map.c, {
    week: 1,
    day: 2,
    blockDay: 3,
    blockOrder: 1,
    blockDays: [3, 2, 2],
    blockOrders: [1, 1, 1],
  });
  // d is missing from the map: fall back to its canonical day and order.
  assert.deepEqual(map.d, {
    week: 1,
    day: 2,
    blockDay: 2,
    blockOrder: 2,
    blockDays: [2, 2, 2],
    blockOrders: [2, 2, 2],
  });
});

test("week shape maps focus weekdays, review and rest onto study slots", () => {
  const shape = normalizeWeekShape({
    focusDays: 3,
    focusWeekdays: [1, 3, 5],
    reviewWeekday: 6,
  });
  assert.deepEqual(shape, { focusDays: 3, focusWeekdays: [1, 3, 5], reviewWeekday: 6 });
  assert.equal(validateWeekShape(shape), null);
  // slots 1..3 = focus Mon/Wed/Fri, slot 4 = review Sat, slots 5..7 = rest Tue/Thu/Sun
  assert.deepEqual(slotWeekdayMap(shape), [0, 1, 3, 5, 6, 2, 4, 7]);
  assert.deepEqual(weekdaySlotMap(shape), { 1: 1, 3: 2, 5: 3, 6: 4, 2: 5, 4: 6, 7: 7 });
});

test("week shape normalises bad values and rejects a review day before focus days", () => {
  assert.deepEqual(normalizeWeekShape(undefined), DEFAULT_WEEK_SHAPE);
  assert.deepEqual(
    normalizeWeekShape({ focusDays: 9, focusWeekdays: [3, 3, 8], reviewWeekday: 3 }),
    { focusDays: 5, focusWeekdays: [1, 2, 3, 4, 5], reviewWeekday: 6 },
  );
  const midday = normalizeWeekShape({
    focusDays: 3,
    focusWeekdays: [2, 5, 6],
    reviewWeekday: 3,
  });
  // A review day that is not after the last focus day is moved after it.
  assert.deepEqual(midday, { focusDays: 3, focusWeekdays: [2, 5, 6], reviewWeekday: 7 });
  assert.match(
    validateWeekShape({ focusDays: 3, focusWeekdays: [2, 4, 6], reviewWeekday: 3 }) ?? "",
    /review day after/,
  );
});
