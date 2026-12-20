"use client";

import { useEffect, useState } from "react";
import { BookOpen } from "lucide-react";
import {
  loadBookProgress,
  toggleBookChapter,
  type BookProgressMap,
} from "@/lib/books-progress";
import { EVENTS } from "@/lib/storage-keys";

export type WeekReadingChapter = {
  number: string;
  title?: string;
  printedPages?: string | null;
  pdfPages?: string | null;
  /** Numeric page count used only to balance chapters across the week's days. */
  pages?: number;
};

export type WeekReadingBook = {
  slug: string;
  title: string;
  author?: string;
  chapters: WeekReadingChapter[];
};

/**
 * Optional cover-to-cover reading shown inside one day of the week plan
 * (content/reading-plan.json, split across the week's study days by pages).
 * It never adds minutes or required tasks: every tick writes the same
 * per-chapter book progress used by the Books library and details dialog.
 */
export default function DayReading({ books }: { books: WeekReadingBook[] }) {
  const [progress, setProgress] = useState<BookProgressMap>({});

  useEffect(() => {
    const load = () => setProgress(loadBookProgress());
    load();
    window.addEventListener(EVENTS.books, load);
    window.addEventListener("storage", load);
    return () => {
      window.removeEventListener(EVENTS.books, load);
      window.removeEventListener("storage", load);
    };
  }, []);

  if (books.length === 0) return null;

  return (
    <div className="mt-4 rounded-xl border border-accent-line bg-accent-soft px-3 py-2.5 sm:px-4">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <p className="flex items-center gap-1.5 text-xs font-bold tracking-[0.14em] text-accent uppercase">
          <BookOpen className="size-3.5 shrink-0" aria-hidden />
          Extra reading today · optional
        </p>
        <span className="text-xs text-ink-4">
          Ticks save to the book’s chapters · not counted in planned minutes
        </span>
      </div>
      <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
        {books.flatMap((book) => {
          const ticked = progress[book.slug]?.chapters ?? [];
          return book.chapters.map((c) => {
            const key = String(c.number);
            const checked = ticked.includes(key);
            const inputId = `day-reading-${book.slug}-${key}`;
            return (
              <li key={`${book.slug}-${key}`}>
                <label
                  htmlFor={inputId}
                  className="flex cursor-pointer items-start gap-2.5 rounded-lg px-2 py-1.5 text-sm transition hover:bg-surface"
                >
                  <input
                    id={inputId}
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleBookChapter(book.slug, key)}
                    className="mt-0.5 size-4 shrink-0 accent-emerald-600"
                  />
                  <span
                    className={`min-w-0 flex-1 leading-snug ${
                      checked ? "text-ink-4 line-through" : "text-ink-2"
                    }`}
                  >
                    <span>
                      <span className="font-semibold">{book.title}</span>
                      <span className="text-ink-4"> · </span>
                      <span className="font-semibold">Ch. {c.number}</span>
                      {c.title ? ` — ${c.title}` : ""}
                    </span>
                    {(c.printedPages || c.pdfPages) && (
                      <span className="mt-0.5 block text-xs text-ink-4">
                        {c.printedPages ? `printed pp. ${c.printedPages}` : ""}
                        {c.printedPages && c.pdfPages ? " · " : ""}
                        {c.pdfPages ? `PDF pp. ${c.pdfPages}` : ""}
                      </span>
                    )}
                  </span>
                </label>
              </li>
            );
          });
        })}
      </ul>
    </div>
  );
}
