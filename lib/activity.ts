import { EVENTS, STORAGE_KEYS, emit, readJson, writeJson } from "./storage-keys";
import { localDateStr } from "./dates";
import type { TaskStatus } from "./progress";

/** date (YYYY-MM-DD, local) -> number of tasks moved to Done/Known that day */
export type ActivityLog = Record<string, number>;
/** date (YYYY-MM-DD, local) -> focus seconds logged by the task timers */
export type FocusLog = Record<string, number>;

function seedActivityFromProgress(): ActivityLog {
  const seeded: ActivityLog = {};
  try {
    const progress = readJson<Record<string, TaskStatus>>(STORAGE_KEYS.progress, {});
    const meta = readJson<Record<string, string>>(STORAGE_KEYS.progressMeta, {});
    for (const [id, status] of Object.entries(progress)) {
      if (status !== "done" && status !== "skipped") continue;
      const iso = meta[id];
      if (!iso) continue;
      const parsed = new Date(iso);
      if (Number.isNaN(parsed.getTime())) continue;
      const day = localDateStr(parsed);
      seeded[day] = (seeded[day] ?? 0) + 1;
    }
  } catch {
    /* ignore */
  }
  return seeded;
}

export function loadActivity(): ActivityLog {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.activity);
    if (raw != null) {
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed as ActivityLog;
      }
    }
    const seeded = seedActivityFromProgress();
    writeJson(STORAGE_KEYS.activity, seeded);
    return seeded;
  } catch {
    return {};
  }
}

export function recordActivity(date: string = localDateStr(), count = 1): void {
  const log = loadActivity();
  log[date] = (log[date] ?? 0) + count;
  writeJson(STORAGE_KEYS.activity, log);
  emit(EVENTS.activity);
}

export function loadFocusLog(): FocusLog {
  const raw = readJson<unknown>(STORAGE_KEYS.focus, {});
  if (raw && typeof raw === "object" && !Array.isArray(raw)) return raw as FocusLog;
  return {};
}

export function addFocusSeconds(seconds: number, date: string = localDateStr()): void {
  const s = Math.round(seconds);
  if (s <= 0) return;
  const log = loadFocusLog();
  log[date] = (log[date] ?? 0) + s;
  writeJson(STORAGE_KEYS.focus, log);
  emit(EVENTS.focus);
}

/** Sum a day-keyed log over the trailing `days` calendar days ending today. */
export function sumTrailingDays(log: Record<string, number>, days: number, endDay: string = localDateStr()): number {
  const end = new Date(`${endDay}T00:00:00Z`).getTime();
  let total = 0;
  for (const [day, value] of Object.entries(log)) {
    const t = new Date(`${day}T00:00:00Z`).getTime();
    if (Number.isNaN(t) || typeof value !== "number") continue;
    const diff = Math.round((end - t) / 86_400_000);
    if (diff >= 0 && diff < days) total += value;
  }
  return total;
}

/** Consecutive active days ending today, or ending yesterday if today is still empty. */
export function currentStreak(log: Record<string, number>, today: string = localDateStr()): number {
  const offset = (day: string, delta: number) => {
    const d = new Date(`${day}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + delta);
    return d.toISOString().slice(0, 10);
  };
  let cursor = today;
  if (!(log[cursor] > 0)) cursor = offset(today, -1);
  let streak = 0;
  while (log[cursor] > 0) {
    streak += 1;
    cursor = offset(cursor, -1);
  }
  return streak;
}

export function longestStreak(log: Record<string, number>): number {
  const days = Object.keys(log)
    .filter((d) => log[d] > 0)
    .sort();
  let best = 0;
  let run = 0;
  let prev: number | null = null;
  for (const d of days) {
    const t = new Date(`${d}T00:00:00Z`).getTime();
    if (prev != null && Math.round((t - prev) / 86_400_000) === 1) run += 1;
    else run = 1;
    best = Math.max(best, run);
    prev = t;
  }
  return best;
}
