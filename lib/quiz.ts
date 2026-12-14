import { EVENTS, STORAGE_KEYS, emit, readJson, writeJson } from "./storage-keys";

export type QuizResult = {
  /** indexes of checkpoint questions marked "recalled" */
  recalled: number[];
  /** indexes marked "needs review" */
  needs: number[];
  attempts: number;
  updatedAt: string;
};

export function loadQuizResults(): Record<string, QuizResult> {
  const raw = readJson<unknown>(STORAGE_KEYS.quiz, {});
  if (raw && typeof raw === "object" && !Array.isArray(raw)) return raw as Record<string, QuizResult>;
  return {};
}

export function saveQuizResult(week: number, result: Omit<QuizResult, "attempts" | "updatedAt">): QuizResult {
  const all = loadQuizResults();
  const prev = all[String(week)];
  const entry: QuizResult = {
    ...result,
    attempts: (prev?.attempts ?? 0) + 1,
    updatedAt: new Date().toISOString(),
  };
  all[String(week)] = entry;
  writeJson(STORAGE_KEYS.quiz, all);
  emit(EVENTS.quiz);
  return entry;
}
