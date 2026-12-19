/**
 * Single source of truth for every localStorage key and window event used by
 * the tracker. Keeping them here makes export / import / sign-out able to
 * cover the whole device-local surface without string drift.
 */
export const STORAGE_KEYS = {
  progress: "roadmap-progress-v1",
  notes: "roadmap-notes-v1",
  progressMeta: "roadmap-progress-meta-v1",
  progressQueue: "roadmap-progress-queue-v1",
  reviews: "roadmap-dsa-review-v1",
  reviewMeta: "roadmap-dsa-review-meta-v1",
  reviewQueue: "roadmap-review-queue-v1",
  settings: "roadmap-settings-v1",
  settingsMeta: "roadmap-settings-meta-v1",
  ielts: "roadmap-ielts-scores-v1",
  ieltsMeta: "roadmap-ielts-meta-v1",
  ieltsDraft: "roadmap-ielts-draft-v1",
  activity: "roadmap-activity-v1",
  focus: "roadmap-focus-v1",
  weekReviews: "roadmap-week-reviews-v1",
  bookProgress: "roadmap-book-progress-v1",
  projectChecks: "roadmap-project-checks-v1",
  projectArtifacts: "roadmap-project-artifacts-v1",
  quiz: "roadmap-quiz-v1",
  view: "roadmap-view-v1",
  theme: "roadmap-theme-v1",
  // UI-only preferences: deliberately NOT in USER_DATA_KEYS so they survive
  // sign-out and never enter account backups.
  sidebar: "roadmap-sidebar-v1",
  curriculumGlance: "roadmap-curriculum-glance-v1",
} as const;

export const EVENTS = {
  progress: "roadmap:progress",
  sync: "roadmap:sync",
  reviews: "roadmap:reviews",
  settings: "roadmap:settings",
  activity: "roadmap:activity",
  focus: "roadmap:focus",
  weekReviews: "roadmap:week-reviews",
  books: "roadmap:books",
  projects: "roadmap:projects",
  quiz: "roadmap:quiz",
  ielts: "roadmap:ielts",
  view: "roadmap:view",
  sidebar: "roadmap:sidebar",
  curriculumGlance: "roadmap:curriculum-glance",
} as const;

/** Local keys holding per-account study data (cleared on sign-out). */
export const USER_DATA_KEYS: string[] = [
  STORAGE_KEYS.progress,
  STORAGE_KEYS.notes,
  STORAGE_KEYS.progressMeta,
  STORAGE_KEYS.progressQueue,
  STORAGE_KEYS.reviews,
  STORAGE_KEYS.reviewMeta,
  STORAGE_KEYS.reviewQueue,
  STORAGE_KEYS.ielts,
  STORAGE_KEYS.ieltsMeta,
  STORAGE_KEYS.ieltsDraft,
  STORAGE_KEYS.activity,
  STORAGE_KEYS.focus,
  STORAGE_KEYS.weekReviews,
  STORAGE_KEYS.bookProgress,
  STORAGE_KEYS.projectChecks,
  STORAGE_KEYS.projectArtifacts,
  STORAGE_KEYS.quiz,
];

export function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw == null) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable or full */
  }
}

export function removeKeys(keys: string[]): void {
  try {
    for (const key of keys) localStorage.removeItem(key);
  } catch {
    /* storage unavailable */
  }
}

export function emit(eventName: string): void {
  try {
    window.dispatchEvent(new Event(eventName));
  } catch {
    /* non-DOM environment */
  }
}
