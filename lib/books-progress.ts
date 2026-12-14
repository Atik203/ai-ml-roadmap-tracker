import { EVENTS, STORAGE_KEYS, emit, readJson, writeJson } from "./storage-keys";

export type BookProgress = {
  /** Chapter numbers (as strings) checked off for books with chapter metadata. */
  chapters?: string[];
  /** Whole-book mark for books without chapter metadata (or as an overall flag). */
  done?: boolean;
  updatedAt?: string;
};

export type BookProgressMap = Record<string, BookProgress>;

export function loadBookProgress(): BookProgressMap {
  const raw = readJson<unknown>(STORAGE_KEYS.bookProgress, {});
  if (raw && typeof raw === "object" && !Array.isArray(raw)) return raw as BookProgressMap;
  return {};
}

function mutate(slug: string, fn: (current: BookProgress) => BookProgress): BookProgressMap {
  const all = loadBookProgress();
  const current: BookProgress = { ...(all[slug] ?? {}), chapters: [...(all[slug]?.chapters ?? [])] };
  all[slug] = { ...fn(current), updatedAt: new Date().toISOString() };
  writeJson(STORAGE_KEYS.bookProgress, all);
  emit(EVENTS.books);
  return all;
}

export function toggleBookChapter(slug: string, chapter: string): BookProgressMap {
  return mutate(slug, (cur) => {
    const set = new Set(cur.chapters ?? []);
    if (set.has(chapter)) set.delete(chapter);
    else set.add(chapter);
    return { ...cur, chapters: [...set] };
  });
}

export function toggleBookDone(slug: string): BookProgressMap {
  return mutate(slug, (cur) => ({ ...cur, done: !cur.done }));
}
