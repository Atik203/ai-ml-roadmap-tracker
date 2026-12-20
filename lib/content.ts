import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import type { BlockScheduleFile } from "./schedule";
export { GITHUB_REPO } from "./repo";

export type SubStep = { title: string; plannedMinutes: number };
export type ResourceLink = {
  kind: string;
  label: string;
  url: string | null;
  startSec: number | null;
  endSec: number | null;
};
export type BookRef = {
  bookSlug: string;
  chapter: number | string;
  sectionLabel: string | null;
  pagePrinted: string | null;
  pagePdf: string | null;
  note: string | null;
} | null;
export type Task = {
  id: string;
  week: number;
  day: number;
  order: number;
  type: string;
  title: string;
  details?: string;
  plannedMinutes: number;
  subSteps?: SubStep[];
  bookRef: BookRef;
  labPath: string | null;
  resources?: ResourceLink[];
  doneWhen?: string[];
  checkpoint?: string[];
  prerequisites?: string[];
  optional?: boolean;
  aiMode?: "attempt-first" | "full-send-verify";
  neetcode150?: boolean;
};
export type WeekFile = {
  week: number;
  month: number;
  theme: string;
  goal: string;
  keyModel?: string | null;
  labSetup?: string | null;
  labBaseline?: string | null;
  labMetric?: string | null;
  labFailure?: string | null;
  productionNote?: string | null;
  interviewFocus?: { label: string; text: string; taskIds?: string[] }[] | string[];
  artifact?: string | null;
  minimumViableWeek?: string | null;
  weekBudgetMinutes?: Record<string, number>;
  budgetReconciliation?: string;
  workedExample?: string;
  checkpointQuestions?: string[];
  assumptions?: string[];
  plannedTaskTotal?: number;
  tasks: Task[];
};
export type BookChapter = {
  number: number | string;
  title?: string;
  printedPageStart?: number | null;
  printedPageEnd?: number | null;
  pdfPageStart?: number | null;
  pdfPageEnd?: number | null;
  relevance?: string;
  sections?: {
    heading: string;
    printedPageStart?: number | null;
    pdfPageStart?: number | null;
  }[];
};

/** A week of optional cover-to-cover reading from content/reading-plan.json. */
export type ReadingPlanEntry = { slug: string; chapters: string[] };
export type ReadingPlan = {
  version: number;
  description?: string;
  books: string[];
  weeks: Record<string, ReadingPlanEntry[]>;
};

/** One task bookRef expanded to a chapter key: slug + chapter -> weeks/days. */
export type ChapterUse = { week: number; day: number };

export type Book = {
  slug: string;
  title: string;
  author: string;
  editionFound: string;
  editionExpected?: string;
  priority: string;
  buyMonth: number;
  category?: string; // "tech" (default) | "ielts" | "reference"
  isbn?: string | null;
  url?: string | null;
  year?: number | null;
  offsetConfidence?: string;
  pdfPageOffset?: number | null;
  chapters?: BookChapter[] | null;
};

export const MONTH_NAMES: Record<number, string> = {
  1: "Foundations",
  2: "Deep Learning & PyTorch",
  3: "NLP, Transformers & LLM Internals",
  4: "LLM Application Engineering",
  5: "Agentic AI Engineering",
  6: "Evaluation, Statistics & Reliable ML",
  7: "Production AI, MLOps & Reliability",
  8: "Portfolio, Interviews & Consolidation",
};

const root = process.cwd();

function weekFilePath(week: number): string | null {
  const file = `week-${String(week).padStart(2, "0")}.json`;
  for (let month = 1; month <= 8; month++) {
    const path = join(root, "content", `month-${String(month).padStart(2, "0")}`, file);
    if (existsSync(path)) return path;
  }
  return null;
}

export function getWeek(week: number): WeekFile {
  const path = weekFilePath(week);
  if (!path) throw new Error(`No content file for week ${week}`);
  return JSON.parse(readFileSync(path, "utf-8")) as WeekFile;
}

export function getAvailableWeeks(): WeekFile[] {
  const weeks: WeekFile[] = [];
  for (let month = 1; month <= 8; month++) {
    const dir = join(root, "content", `month-${String(month).padStart(2, "0")}`);
    if (!existsSync(dir)) continue;
    const files = readdirSync(dir)
      .filter((f) => /^week-\d+\.json$/.test(f))
      .sort();
    for (const file of files) {
      weeks.push(JSON.parse(readFileSync(join(dir, file), "utf-8")) as WeekFile);
    }
  }
  return weeks.sort((a, b) => a.week - b.week);
}

export function getAvailableMonths(): number[] {
  return [...new Set(getAvailableWeeks().map((w) => w.month))].sort((a, b) => a - b);
}

export function getMonth1Weeks(): WeekFile[] {
  return getAvailableWeeks().filter((w) => w.month === 1);
}

export function getBooks(): Book[] {
  const path = join(root, "content", "books.json");
  return JSON.parse(readFileSync(path, "utf-8")) as Book[];
}

/** Mirrors the exact persisted shape of content/projects.json (read-only source). */
export type ProjectsFile = {
  tier1: {
    id: string;
    title: string;
    objective: string;
    milestones: { month: number; weeks: string; deliverable: string }[];
  };
  tier2: {
    id: string;
    month: number;
    title: string;
    objective: string;
    deliverables: string[];
    seniorSignals: string[];
    estimatedHours: string;
    extends: string;
  }[];
};

export function getProjects(): ProjectsFile {
  const path = join(root, "content", "projects.json");
  return JSON.parse(readFileSync(path, "utf-8")) as ProjectsFile;
}

const readingPlanFallback: ReadingPlan = { version: 1, books: [], weeks: {} };
let readingPlanCache: ReadingPlan | null = null;

/**
 * Optional cover-to-cover reading for the five Month 1-3 books (chapters no
 * task references). Generated by scripts/build_reading_plan.py; never alters
 * the task plan itself.
 */
export function getReadingPlan(): ReadingPlan {
  if (readingPlanCache) return readingPlanCache;
  try {
    const raw = JSON.parse(
      readFileSync(join(root, "content", "reading-plan.json"), "utf-8"),
    ) as ReadingPlan;
    readingPlanCache = raw && typeof raw === "object" && raw.weeks ? raw : readingPlanFallback;
  } catch {
    readingPlanCache = readingPlanFallback;
  }
  return readingPlanCache;
}

export function tasksByDay(week: WeekFile, day: number): Task[] {
  return week.tasks
    .filter((t) => t.day === day)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

const blockScheduleCache: Partial<Record<number, BlockScheduleFile>> = {};

/**
 * Generated block-week schedule for one focus count (5 → block-schedule.json,
 * 4 → block-schedule-4.json, 3 → block-schedule-3.json,
 * 6 → block-schedule-6.json). Never mutates content JSON; a missing/invalid
 * file returns an empty mapping so callers fall back to canonical days.
 */
export function getBlockSchedule(focusDays: number = 5): BlockScheduleFile {
  const key = focusDays === 4 || focusDays === 3 || focusDays === 6 ? focusDays : 5;
  const cached = blockScheduleCache[key];
  if (cached) return cached;
  const fallback: BlockScheduleFile = { version: 1, source: "", template: "", weeks: {} };
  const file = key === 5 ? "block-schedule.json" : `block-schedule-${key}.json`;
  let resolved = fallback;
  try {
    const raw = JSON.parse(readFileSync(join(root, "content", file), "utf-8")) as BlockScheduleFile;
    if (raw && typeof raw === "object" && raw.weeks) resolved = raw;
  } catch {
    /* fall back to canonical days */
  }
  blockScheduleCache[key] = resolved;
  return resolved;
}

