import { readFileSync } from "node:fs";
import { join } from "node:path";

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
  chapter: number;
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
  interviewFocus?: { label: string; text: string; taskIds?: string[] }[];
  artifact?: string | null;
  minimumViableWeek?: string | null;
  tasks: Task[];
};
export type Book = {
  slug: string;
  title: string;
  author: string;
  editionFound: string;
  priority: string;
  buyMonth: number;
};

const root = process.cwd();

export function getWeek(week: number): WeekFile {
  const path = join(root, "content", "month-01", `week-${String(week).padStart(2, "0")}.json`);
  return JSON.parse(readFileSync(path, "utf-8")) as WeekFile;
}

export function getMonth1Weeks(): WeekFile[] {
  return [1, 2, 3, 4].map(getWeek);
}

export function getBooks(): Book[] {
  const path = join(root, "content", "books.json");
  return JSON.parse(readFileSync(path, "utf-8")) as Book[];
}

export function tasksByDay(week: WeekFile, day: number): Task[] {
  return week.tasks
    .filter((t) => t.day === day)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export const GITHUB_REPO = "https://github.com/Atik203/ai-ml-roadmap-tracker";
