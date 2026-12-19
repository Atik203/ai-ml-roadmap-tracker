import test from "node:test";
import assert from "node:assert/strict";
import { normalizeSettingsForBackup } from "../lib/backup";

test("legacy settings without scheduleMode export with block default", () => {
  const out = normalizeSettingsForBackup({
    startDate: "2026-12-15",
    weeklyHours: 22,
    ieltsTarget: 7,
  });
  assert.equal(out.startDate, "2026-12-15");
  assert.equal(out.weeklyHours, 22);
  assert.equal(out.ieltsTarget, 7);
  assert.equal(out.scheduleMode, "block");
});

test("balanced scheduleMode is preserved and invalid values normalise to block", () => {
  assert.equal(normalizeSettingsForBackup({ scheduleMode: "balanced" }).scheduleMode, "balanced");
  assert.equal(normalizeSettingsForBackup({ scheduleMode: "BLOCK" }).scheduleMode, "block");
  assert.equal(normalizeSettingsForBackup({ scheduleMode: 42 }).scheduleMode, "block");
});

test("six focus-day week shape is preserved in backups", () => {
  const out = normalizeSettingsForBackup({
    weekShape: {
      focusDays: 6,
      focusWeekdays: [1, 2, 3, 4, 5, 6],
      reviewWeekday: 7,
      weekStart: 1,
    },
  });
  assert.deepEqual(out.weekShape, {
    focusDays: 6,
    focusWeekdays: [1, 2, 3, 4, 5, 6],
    reviewWeekday: 7,
    weekStart: 1,
  });
});

test("non-object settings export safe defaults", () => {
  const defaults = {
    startDate: null,
    weeklyHours: null,
    ieltsTarget: null,
    scheduleMode: "block",
    weekShape: {
      focusDays: 5,
      focusWeekdays: [1, 2, 3, 4, 5],
      reviewWeekday: 6,
      weekStart: 1,
    },
  };
  assert.deepEqual(normalizeSettingsForBackup(null), defaults);
  assert.deepEqual(normalizeSettingsForBackup("broken"), defaults);
});
