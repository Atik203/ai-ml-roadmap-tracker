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
};

export type WeekReadingBook = {
  slug: string;
  title: string;
  author?: string;
  chapters: WeekReadingChapter[];
};

/**
 * Optional cover-to-cover reading for the week (content/reading-plan.json).
 * It never adds minutes or required tasks: every tick writes the same
 * per-chapter book progress used by the Books library and details dialog.
 */
export default function WeekReading({ books }: { books: WeekReadingBook[] }) {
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
    <section
      aria-labelledby="week-reading-heading"
      className="animate-rise mt-8 rounded-2xl border border-accent-line bg-accent-soft p-4 sm:p-5"
      style={{ animationDelay: "70ms" }}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2
            id="week-reading-heading"
            className="font-display flex flex-wrap items-center gap-2 text-lg font-semibold text-ink"
          >
            <BookOpen className="size-4 shrink-0 text-accent" aria-hidden />
            Extra reading this week
            <span className="chip chip-neutral">Optional</span>
          </h2>
          <p className="mt-1 max-w-3xl text-xs leading-relaxed text-ink-3">
            Cover-to-cover chapters from your Month 1–3 books that aren’t already in a task.
            Ticks save to each book’s chapter progress — nothing is added to required
            minutes or progress totals.
          </p>
        </div>
      </div>

      <div className="mt-3 grid gap-3 md:grid-cols-2">
        {books.map((book) => {
          const ticked = progress[book.slug]?.chapters ?? [];
          const done = book.chapters.filter((c) => ticked.includes(String(c.number))).length;
          const long = book.chapters.length > 4;
          return (
            <div
              key={book.slug}
              className={`rounded-xl border border-line bg-surface p-3 ${
                long ? "md:col-span-2" : ""
              }`}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                <h3 className="text-sm leading-snug font-semibold text-ink">
                  {book.title}
                  {book.author ? (
                    <span className="font-normal text-ink-4"> · {book.author}</span>
                  ) : null}
                </h3>
                <span className="text-xs font-medium text-ink-4 tabular-nums">
                  {done}/{book.chapters.length} ticked
                </span>
              </div>
              <ul className={`mt-2 grid gap-1 ${long ? "sm:grid-cols-2" : ""}`}>
                {book.chapters.map((c) => {
                  const key = String(c.number);
                  const checked = ticked.includes(key);
                  const inputId = `week-reading-${book.slug}-${key}`;
                  return (
                    <li key={key}>
                      <label
                        htmlFor={inputId}
                        className="flex cursor-pointer items-start gap-2.5 rounded-lg px-2 py-1.5 text-sm transition hover:bg-surface-2"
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
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
