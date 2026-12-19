import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import type { BlockScheduleFile } from "../lib/schedule";
import type { Task, WeekFile } from "../lib/content";

const ROOT = process.cwd();
const ALL_DAYS = [1, 2, 3, 4, 5, 6, 7];
const AI_TYPES = new Set(["reading", "theory", "lab", "math"]);

type Layout = {
  file: string;
  focusDays: number;
  reviewDay: number;
  gateDay: number;
  /** Days that may carry rest tasks. */
  restDays: number[];
  /** 5/4/3 keep rest tasks on their canonical day; 6 moves them to day 7. */
  restKeepsCanonicalDay: boolean;
  loadCap: number;
  swDays: number[];
  /** Week 32's last SW day, the only day allowed four learning subjects. */
  fourSubjectDay: number;
};

const LAYOUTS: Record<number, Layout> = {
  5: {
    file: "block-schedule.json",
    focusDays: 5,
    reviewDay: 6,
    gateDay: 5,
    restDays: [6, 7],
    restKeepsCanonicalDay: true,
    loadCap: 300,
    swDays: [2, 5],
    fourSubjectDay: 5,
  },
  4: {
    file: "block-schedule-4.json",
    focusDays: 4,
    reviewDay: 5,
    gateDay: 4,
    restDays: [6, 7],
    restKeepsCanonicalDay: true,
    loadCap: 480,
    swDays: [4],
    fourSubjectDay: 4,
  },
  3: {
    file: "block-schedule-3.json",
    focusDays: 3,
    reviewDay: 4,
    gateDay: 3,
    restDays: [5, 6, 7],
    restKeepsCanonicalDay: true,
    loadCap: 540,
    swDays: [3],
    fourSubjectDay: 3,
  },
  6: {
    file: "block-schedule-6.json",
    focusDays: 6,
    reviewDay: 7,
    gateDay: 6,
    restDays: [7],
    restKeepsCanonicalDay: false,
    loadCap: 260,
    swDays: [2, 4, 6],
    fourSubjectDay: 6,
  },
};

function loadWeeks(): WeekFile[] {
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

function loadLayout(focusDays: number): BlockScheduleFile {
  return JSON.parse(
    fs.readFileSync(path.join(ROOT, "content", LAYOUTS[focusDays].file), "utf-8"),
  ) as BlockScheduleFile;
}

function learningSubject(type: string): string | null {
  if (AI_TYPES.has(type)) return "AI/ML";
  if (type === "software") return "Software";
  if (type === "core-cs") return "Core CS";
  if (type === "dsa") return "DSA";
  if (type === "ielts") return "IELTS";
  return null;
}

function validateBlockSchedule(
  weeks: WeekFile[],
  schedule: BlockScheduleFile,
  layout: Layout = LAYOUTS[5],
) {
  assert.equal(weeks.length, 32);
  assert.deepEqual(
    Object.keys(schedule.weeks).sort((a, b) => Number(a) - Number(b)),
    weeks.map((w) => String(w.week)),
  );
  assert.equal(schedule.focusDays, layout.focusDays, "schedule focusDays");

  let totalTasks = 0;
  let totalMinutes = 0;
  let contentMinutes = 0;

  for (const week of weeks) {
    const raw = schedule.weeks[String(week.week)]?.days;
    assert.ok(raw, `week ${week.week} missing from block schedule`);
    assert.deepEqual(Object.keys(raw).sort(), ALL_DAYS.map(String), `week ${week.week} day keys`);

    const byId = new Map(week.tasks.map((t) => [t.id, t]));
    const flat: string[] = [];
    for (const d of ALL_DAYS) {
      assert.ok(Array.isArray(raw[String(d)]), `week ${week.week} day ${d} list`);
      assert.ok(raw[String(d)].length > 0, `week ${week.week} day ${d} non-empty`);
      flat.push(...raw[String(d)]);
    }
    assert.equal(new Set(flat).size, flat.length, `week ${week.week} duplicate task IDs`);
    assert.deepEqual(
      [...flat].sort(),
      week.tasks.map((t) => t.id).sort(),
      `week ${week.week} task set`,
    );

    const weekMinutes = week.tasks.reduce((n, t) => n + t.plannedMinutes, 0);
    const scheduledMinutes = flat.reduce((n, id) => n + byId.get(id)!.plannedMinutes, 0);
    assert.equal(scheduledMinutes, weekMinutes, `week ${week.week} minutes preserved`);
    contentMinutes += weekMinutes;
    totalMinutes += scheduledMinutes;
    totalTasks += flat.length;

    const dayOf = new Map<string, number>();
    const posOf = new Map<string, number>();
    for (const d of ALL_DAYS) {
      raw[String(d)].forEach((id, index) => {
        dayOf.set(id, d);
        posOf.set(id, index);
      });
    }

    for (const task of week.tasks) {
      const day = dayOf.get(task.id)!;
      for (const p of task.prerequisites ?? []) {
        const preDay = dayOf.get(p);
        assert.ok(preDay !== undefined, `week ${week.week} prerequisite ${p} scheduled`);
        assert.ok(
          preDay! <= day,
          `week ${week.week}: ${task.id} (d${day}) scheduled before prerequisite ${p} (d${preDay})`,
        );
        if (preDay === day) {
          assert.ok(
            posOf.get(p)! < posOf.get(task.id)!,
            `week ${week.week}: ${task.id} ordered before prerequisite ${p} on day ${day}`,
          );
        }
      }
      if (task.type === "review") {
        assert.equal(day, layout.reviewDay, `week ${week.week} review ${task.id} day`);
      }
      if (task.type === "gate") {
        assert.equal(day, layout.gateDay, `week ${week.week} gate ${task.id} day`);
      }
      if (task.type === "rest") {
        assert.ok(
          layout.restDays.includes(day),
          `week ${week.week} rest ${task.id} on an allowed rest day`,
        );
        assert.equal(
          day,
          layout.restKeepsCanonicalDay ? task.day : layout.restDays[0],
          `week ${week.week} rest ${task.id} day`,
        );
      }
      if (AI_TYPES.has(task.type)) {
        assert.ok(
          day >= 1 && day <= layout.focusDays,
          `week ${week.week} AI task ${task.id} on focus day`,
        );
      }
    }

    for (let d = 1; d <= layout.focusDays; d += 1) {
      const tasks = raw[String(d)].map((id) => byId.get(id)!) as Task[];
      const minutes = tasks.reduce((n, t) => n + t.plannedMinutes, 0);
      assert.ok(
        minutes <= layout.loadCap,
        `week ${week.week} day ${d} load ${minutes}m <= ${layout.loadCap}m`,
      );
      assert.ok(
        tasks.some((t) => AI_TYPES.has(t.type)),
        `week ${week.week} day ${d} has AI/ML block`,
      );
      const subjects = new Set(
        tasks.map((t) => learningSubject(t.type)).filter((s): s is string => s !== null),
      );
      if (week.week === 32 && d === layout.fourSubjectDay) {
        assert.deepEqual(
          [...subjects].sort(),
          ["AI/ML", "Core CS", "DSA", "Software"].sort(),
          `week ${week.week} day ${d} is the 4-subject exception`,
        );
      } else if (layout.focusDays === 6 && layout.swDays.includes(d)) {
        // Six focus days: SW days need AI/ML plus at least one of the two SW
        // subjects; unlike 5/4/3 they may carry only one of them.
        assert.ok(
          [...subjects].every((s) => ["AI/ML", "Software", "Core CS"].includes(s)),
          `week ${week.week} day ${d} has only template subjects`,
        );
        assert.ok(subjects.has("AI/ML"), `week ${week.week} day ${d} has AI/ML`);
        assert.ok(
          subjects.has("Software") || subjects.has("Core CS"),
          `week ${week.week} day ${d} has an SW subject`,
        );
      } else {
        const expectedSubjects = layout.swDays.includes(d)
          ? ["AI/ML", "Core CS", "Software"]
          : ["AI/ML", "DSA", "IELTS"];
        assert.deepEqual(
          [...subjects].sort(),
          [...expectedSubjects].sort(),
          `week ${week.week} day ${d} subjects ${[...subjects].join(",")} match block template`,
        );
      }
    }
  }

  assert.equal(totalTasks, 1066);
  assert.equal(totalMinutes, contentMinutes);
}

test("committed block schedule preserves all tasks, minutes and prerequisites", () => {
  validateBlockSchedule(loadWeeks(), loadLayout(5), LAYOUTS[5]);
});

test("six-focus block schedule preserves all tasks, minutes and prerequisites", () => {
  validateBlockSchedule(loadWeeks(), loadLayout(6), LAYOUTS[6]);
});

test("Week 32's last SW day is the only 4-subject focus day in every layout", () => {
  const weeks = loadWeeks();
  for (const count of [5, 4, 3, 6]) {
    const layout = LAYOUTS[count];
    const schedule = loadLayout(count);
    for (const week of weeks) {
      const byId = new Map(week.tasks.map((t) => [t.id, t]));
      for (let d = 1; d <= layout.focusDays; d += 1) {
        const ids = schedule.weeks[String(week.week)].days[String(d)];
        const subjects = new Set(
          ids
            .map((id) => learningSubject(byId.get(id)!.type))
            .filter((s): s is string => s !== null),
        );
        if (subjects.size === 4) {
          assert.deepEqual([week.week, d], [32, layout.fourSubjectDay]);
        }
      }
    }
  }
});
