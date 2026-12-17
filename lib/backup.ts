import { normalizeScheduleMode, normalizeWeekShape, type ScheduleMode } from "./schedule";

export type BackupSettings = {
  startDate: string | null;
  weeklyHours: number | null;
  ieltsTarget: number | null;
  scheduleMode: ScheduleMode;
  weekShape: ReturnType<typeof normalizeWeekShape>;
  [key: string]: unknown;
};

/**
 * Normalise the settings object written to JSON backups. Legacy device
 * settings that predate scheduleMode still export the resolved default so a
 * restored backup matches what the learner actually sees.
 */
export function normalizeSettingsForBackup(raw: unknown): BackupSettings {
  const record =
    raw && typeof raw === "object" && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {};
  return {
    ...record,
    startDate: typeof record.startDate === "string" ? record.startDate : null,
    weeklyHours: typeof record.weeklyHours === "number" ? record.weeklyHours : null,
    ieltsTarget: typeof record.ieltsTarget === "number" ? record.ieltsTarget : null,
    scheduleMode: normalizeScheduleMode(record.scheduleMode),
    weekShape: normalizeWeekShape(record.weekShape),
  };
}
