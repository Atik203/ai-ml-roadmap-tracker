import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import type { BlockScheduleFile } from "../lib/schedule";
import type { Task, WeekFile } from "../lib/content";

const ROOT = process.cwd();
const ALL_DAYS = [1, 2, 3, 4, 5, 6, 7];
const AI_TYPES = new Set(["reading", "theory", "lab", "math"]);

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

function learningSubject(type: string): string | null {
  if (AI_TYPES.has(type)) return "AI/ML";
  if (type === "software") return "Software";
  if (type === "core-cs") return "Core CS";
  if (type === "dsa") return "DSA";
  if (type === "ielts") return "IELTS";
  return null;
}

function validateBlockSchedule(weeks: WeekFile[], schedule: BlockScheduleFile) {
  assert.equal(weeks.length, 32);
  assert.deepEqual(
    Object.keys(schedule.weeks).sort((a, b) => Number(a) - Number(b)),
    weeks.map((w) => String(w.week)),
  );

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
      if (task.type === "review") assert.equal(day, 6, `week ${week.week} review ${task.id} day`);
      if (task.type === "gate") assert.equal(day, 5, `week ${week.week} gate ${task.id} day`);
      if (task.type === "rest") {
        assert.ok(day === 6 || day === 7, `week ${week.week} rest ${task.id} weekend`);
        assert.equal(day, task.day, `week ${week.week} rest ${task.id} keeps canonical day`);
      }
      if (AI_TYPES.has(task.type)) {
        assert.ok(day >= 1 && day <= 5, `week ${week.week} AI task ${task.id} on focus day`);
      }
    }

    for (const d of [1, 2, 3, 4, 5]) {
      const tasks = raw[String(d)].map((id) => byId.get(id)!) as Task[];
      const minutes = tasks.reduce((n, t) => n + t.plannedMinutes, 0);
      assert.ok(minutes <= 300, `week ${week.week} day ${d} load ${minutes}m <= 300m`);
      assert.ok(
        tasks.some((t) => AI_TYPES.has(t.type)),
        `week ${week.week} day ${d} has AI/ML block`,
      );
      const subjects = new Set(
        tasks.map((t) => learningSubject(t.type)).filter((s): s is string => s !== null),
      );
      const expectedSubjects =
        d === 2 || d === 5
          ? week.week === 32 && d === 5
            ? ["AI/ML", "Core CS", "DSA", "Software"]
            : ["AI/ML", "Core CS", "Software"]
          : ["AI/ML", "DSA", "IELTS"];
      assert.deepEqual(
        [...subjects].sort(),
        [...expectedSubjects].sort(),
        `week ${week.week} day ${d} subjects ${[...subjects].join(",")} match block template`,
      );
    }
  }

  assert.equal(totalTasks, 1066);
  assert.equal(totalMinutes, contentMinutes);
}

test("committed block schedule preserves all tasks, minutes and prerequisites", () => {
  const schedules = JSON.parse(
    fs.readFileSync(path.join(ROOT, "content", "block-schedule.json"), "utf-8"),
  ) as BlockScheduleFile;
  validateBlockSchedule(loadWeeks(), schedules);
});

test("Week 32 Day 5 is the only allowed 4-subject focus day", () => {
  const weeks = loadWeeks();
  const schedules = JSON.parse(
    fs.readFileSync(path.join(ROOT, "content", "block-schedule.json"), "utf-8"),
  ) as BlockScheduleFile;
  for (const week of weeks) {
    const byId = new Map(week.tasks.map((t) => [t.id, t]));
    for (const d of [1, 2, 3, 4, 5]) {
      const ids = schedules.weeks[String(week.week)].days[String(d)];
      const subjects = new Set(
        ids
          .map((id) => learningSubject(byId.get(id)!.type))
          .filter((s): s is string => s !== null),
      );
      if (subjects.size === 4) {
        assert.deepEqual([week.week, d], [32, 5]);
      }
    }
  }
});
