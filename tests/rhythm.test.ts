import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { buildRhythmSummary, formatRhythmMinutes, rhythmDaysLabel } from "../lib/rhythm";
import type { BlockScheduleFile } from "../lib/schedule";
import type { WeekFile } from "../lib/content";

const ROOT = process.cwd();

function loadData(): { weeks: WeekFile[]; block: BlockScheduleFile } {
  const weeks: WeekFile[] = [];
  for (let month = 1; month <= 8; month += 1) {
    const dir = path.join(ROOT, "content", `month-${String(month).padStart(2, "0")}`);
    if (!fs.existsSync(dir)) continue;
    for (const file of fs.readdirSync(dir).filter((f) => /^week-\d+\.json$/.test(f))) {
      weeks.push(JSON.parse(fs.readFileSync(path.join(dir, file), "utf-8")) as WeekFile);
    }
  }
  weeks.sort((a, b) => a.week - b.week);
  const block = JSON.parse(
    fs.readFileSync(path.join(ROOT, "content", "block-schedule.json"), "utf-8"),
  ) as BlockScheduleFile;
  return { weeks, block };
}

test("block rhythm summary matches the weekly subject template", () => {
  const { weeks, block } = loadData();
  const summary = buildRhythmSummary(weeks, block, "block");
  assert.equal(summary.mode, "block");
  assert.equal(summary.weeksCount, 32);
  assert.equal(summary.tasksCount, 1066);
  assert.equal(summary.totalMinutes, 1277);
  assert.equal(summary.reviewMinutes, 113);
  assert.deepEqual(
    summary.subjects.map((s) => [s.id, s.weeklyMinutes, s.days]),
    [
      ["ai-ml", 539, [1, 2, 3, 4, 5]],
      ["dsa", 224, [1, 3, 4]],
      ["ielts", 222, [1, 3, 4]],
      ["software", 90, [2, 5]],
      ["core-cs", 90, [2, 5]],
    ],
  );
});

test("balanced rhythm summary spreads all five subjects across focus days with same totals", () => {
  const { weeks, block } = loadData();
  const summary = buildRhythmSummary(weeks, block, "balanced");
  assert.equal(summary.mode, "balanced");
  assert.equal(summary.totalMinutes, 1277);
  assert.equal(summary.tasksCount, 1066);
  assert.deepEqual(
    summary.subjects.map((s) => [s.id, s.days]),
    [
      ["ai-ml", [1, 2, 3, 4, 5]],
      ["dsa", [1, 2, 3, 4, 5]],
      ["ielts", [1, 2, 3, 4, 5]],
      ["software", [1, 3, 5]],
      ["core-cs", [2, 4, 5]],
    ],
  );
  assert.deepEqual(
    summary.subjects.map((s) => s.weeklyMinutes),
    [539, 224, 222, 90, 90],
  );
});

test("formatRhythmMinutes rounds to five minutes and renders compact hour/minute labels", () => {
  assert.equal(formatRhythmMinutes(539), "9h");
  assert.equal(formatRhythmMinutes(224), "3h 45m");
  assert.equal(formatRhythmMinutes(222), "3h 40m");
  assert.equal(formatRhythmMinutes(90), "1h 30m");
  assert.equal(formatRhythmMinutes(55), "55m");
  assert.equal(formatRhythmMinutes(12), "10m");
});

test("rhythmDaysLabel formats study-day slots", () => {
  assert.equal(rhythmDaysLabel([1, 2, 3, 4, 5]), "Mon–Fri");
  assert.equal(rhythmDaysLabel([1, 3, 4]), "Day 1 · Day 3 · Day 4");
  assert.equal(rhythmDaysLabel([2, 5]), "Day 2 · Day 5");
  assert.equal(rhythmDaysLabel([6]), "Day 6");
});
