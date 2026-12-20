import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  expandChapterRef,
  formatPageRange,
  pdfPages,
  printedPages,
  shortBookTitle,
  splitContiguousByWeight,
} from "../lib/book-format";

const ROOT = process.cwd();
const TARGET_BOOKS = ["geron", "beck", "nield", "raschka", "bruce"];

type Chapter = {
  number: number | string;
  title?: string;
  printedPageStart?: number | null;
  printedPageEnd?: number | null;
  pdfPageStart?: number | null;
  pdfPageEnd?: number | null;
};

type Book = {
  slug: string;
  title: string;
  chapters?: Chapter[] | null;
};

type PlanEntry = { slug: string; chapters: string[] };
type ReadingPlan = {
  version: number;
  books: string[];
  weeks: Record<string, PlanEntry[]>;
};

type Task = { bookRef?: { bookSlug: string; chapter: number | string } | null };
type WeekFile = { week: number; tasks: Task[] };

function readJson<T>(rel: string): T {
  return JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf-8")) as T;
}

const books = readJson<Book[]>("content/books.json");
const plan = readJson<ReadingPlan>("content/reading-plan.json");
const bookBySlug = new Map(books.map((b) => [b.slug, b]));

function weekFiles(): WeekFile[] {
  const dirs = fs
    .readdirSync(path.join(ROOT, "content"))
    .filter((name) => /^month-\d+$/.test(name))
    .sort();
  const weeks: WeekFile[] = [];
  for (const dir of dirs) {
    for (const file of fs.readdirSync(path.join(ROOT, "content", dir)).filter((f) => /^week-\d+\.json$/.test(f)).sort()) {
      weeks.push(readJson<WeekFile>(`content/${dir}/${file}`));
    }
  }
  return weeks;
}

function coreChapterRefs(): Map<string, Set<string>> {
  const refs = new Map<string, Set<string>>();
  for (const week of weekFiles()) {
    for (const task of week.tasks) {
      const ref = task.bookRef;
      if (!ref) continue;
      const set = refs.get(ref.bookSlug) ?? new Set<string>();
      for (const key of expandChapterRef(ref.chapter)) set.add(key);
      refs.set(ref.bookSlug, set);
    }
  }
  return refs;
}

test("every task bookRef points at a known book with a title", () => {
  for (const week of weekFiles()) {
    for (const task of week.tasks) {
      const ref = task.bookRef;
      if (!ref) continue;
      const book = bookBySlug.get(ref.bookSlug);
      assert.ok(book, `week ${week.week}: unknown book slug ${ref.bookSlug}`);
      assert.ok(book.title.trim().length > 0, `week ${week.week}: empty title for ${ref.bookSlug}`);
    }
  }
});

test("reading plan covers exactly the extra chapters of the five Month 1–3 books", () => {
  assert.deepEqual(plan.books, TARGET_BOOKS);
  const core = coreChapterRefs();
  const extraSeen = new Map<string, string[]>();

  for (const [week, entries] of Object.entries(plan.weeks)) {
    const weekNum = Number(week);
    assert.ok(Number.isInteger(weekNum) && weekNum >= 1 && weekNum <= 32, `bad week key ${week}`);
    for (const entry of entries) {
      assert.ok(TARGET_BOOKS.includes(entry.slug), `unexpected slug ${entry.slug} in week ${week}`);
      assert.ok(entry.chapters.length > 0, `empty chapter list in week ${week}`);
      for (const key of entry.chapters) {
        const list = extraSeen.get(entry.slug) ?? [];
        assert.ok(!list.includes(key), `${entry.slug} Ch ${key} scheduled twice`);
        list.push(key);
        extraSeen.set(entry.slug, list);
      }
    }
  }

  for (const slug of TARGET_BOOKS) {
    const book = bookBySlug.get(slug);
    assert.ok(book?.chapters?.length, `${slug} should have a chapter map`);
    const all = new Set(book.chapters.map((c) => String(c.number)));
    const coreSet = core.get(slug) ?? new Set<string>();
    const extra = new Set(extraSeen.get(slug) ?? []);
    for (const key of coreSet) assert.ok(all.has(key), `${slug}: task references missing chapter ${key}`);
    for (const key of extra) {
      assert.ok(all.has(key), `${slug}: extra reading references missing chapter ${key}`);
      assert.ok(!coreSet.has(key), `${slug} Ch ${key} is both task-assigned and listed as extra`);
    }
    const union = new Set([...coreSet, ...extra]);
    assert.equal(union.size, all.size, `${slug}: chapter coverage ${union.size}/${all.size}`);
    for (const key of all) assert.ok(union.has(key), `${slug}: Ch ${key} is in neither the plan nor extra reading`);
  }
});

test("every extra-reading chapter has page numbers to read from", () => {
  for (const [week, entries] of Object.entries(plan.weeks)) {
    for (const entry of entries) {
      const book = bookBySlug.get(entry.slug);
      const chapters = new Map((book?.chapters ?? []).map((c) => [String(c.number), c]));
      for (const key of entry.chapters) {
        const chapter = chapters.get(key);
        assert.ok(chapter, `${entry.slug} Ch ${key} missing in week ${week}`);
        const hasPrinted = chapter.printedPageStart != null && chapter.printedPageEnd != null;
        const hasPdf = chapter.pdfPageStart != null && chapter.pdfPageEnd != null;
        assert.ok(hasPrinted || hasPdf, `${entry.slug} Ch ${key} has no printed or PDF page range`);
        assert.ok(printedPages(chapter) || pdfPages(chapter), `${entry.slug} Ch ${key} pages format empty`);
      }
    }
  }
});

test("indexed books with accessible PDFs now have full chapter maps", () => {
  const count = (slug: string) => bookBySlug.get(slug)?.chapters?.length ?? 0;
  assert.equal(count("fluent-python-2e-ramalho"), 24);
  assert.equal(count("mathematics-for-machine-learning"), 12);
  assert.equal(count("acing-system-design-interview"), 21);
  const indexed = books.filter((b) => (b.chapters?.length ?? 0) > 0);
  assert.ok(indexed.length >= 19, `expected at least 19 indexed books, got ${indexed.length}`);
  for (const book of indexed) {
    for (const chapter of book.chapters ?? []) {
      const hasPrinted = chapter.printedPageStart != null && chapter.printedPageEnd != null;
      const hasPdf = chapter.pdfPageStart != null && chapter.pdfPageEnd != null;
      assert.ok(hasPrinted || hasPdf, `${book.slug} Ch ${chapter.number} has no page range`);
    }
  }
});

test("book formatting helpers", () => {
  assert.equal(shortBookTitle("Essential Math for Data Science: Take Control of Your Data"), "Essential Math for Data Science");
  assert.equal(shortBookTitle("Tidy First?"), "Tidy First?");
  assert.deepEqual(expandChapterRef("1-3"), ["1", "2", "3"]);
  assert.deepEqual(expandChapterRef(5), ["5"]);
  assert.deepEqual(expandChapterRef("A"), ["A"]);
  assert.deepEqual(expandChapterRef("E"), ["E"]);
  assert.equal(formatPageRange(109, 146), "109–146");
  assert.equal(formatPageRange(3, 3), "3");
  assert.equal(formatPageRange(null, 10), null);
  assert.deepEqual(
    splitContiguousByWeight([1, 2, 3, 4, 5], (n) => n, 2),
    [[1, 2, 3], [4, 5]],
  );
  assert.deepEqual(splitContiguousByWeight([1, 2, 3], (n) => n, 5), [[1], [2], [3]]);
  assert.deepEqual(splitContiguousByWeight([], () => 1, 3), []);
});
