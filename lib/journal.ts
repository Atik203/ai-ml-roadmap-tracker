import { EVENTS, STORAGE_KEYS, emit, readJson, writeJson } from "./storage-keys";

export type WeekReview = {
  wins: string;
  blockers: string;
  next: string;
  updatedAt: string;
};

export function loadWeekReviews(): Record<string, WeekReview> {
  const raw = readJson<unknown>(STORAGE_KEYS.weekReviews, {});
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    return raw as Record<string, WeekReview>;
  }
  return {};
}

export function saveWeekReview(
  week: number,
  patch: Pick<WeekReview, "wins" | "blockers" | "next">,
): WeekReview {
  const all = loadWeekReviews();
  const entry: WeekReview = { ...patch, updatedAt: new Date().toISOString() };
  all[String(week)] = entry;
  writeJson(STORAGE_KEYS.weekReviews, all);
  emit(EVENTS.weekReviews);
  return entry;
}
