"use client";

import { useId } from "react";
import { ArrowUpRight, X } from "lucide-react";
import Modal from "./Modal";
import BookCover from "./BookCover";
import ProgressBar from "./ProgressBar";
import {
  toggleBookChapter,
  toggleBookDone,
  type BookProgress,
} from "@/lib/books-progress";

export type BookChapterView = {
  number: number | string;
  title?: string;
  printedPages?: string;
  pdfPages?: string;
  /** Week/day slots where a task's bookRef points at this chapter. */
  plan?: { week: number; day: number }[];
  /** Week of optional cover-to-cover extra reading (reading-plan.json). */
  extraWeek?: number | null;
  /** Sub-headings with their start pages, when the chapter map has them. */
  sections?: { heading: string; printedPage?: number | null; pdfPage?: number | null }[];
};

export type BookDetailsBook = {
  slug: string;
  title: string;
  author: string;
  editionFound: string;
  priority: string;
  buyMonth: number;
  category: "tech" | "ielts" | "reference";
  url?: string | null;
  year?: number | null;
  coverUrl?: string | null;
  chapters?: BookChapterView[] | null;
};

/**
 * Book details dialog opened from a shelf cover. The grid stays compact and
 * fixed-height; this modal gives the cover, full metadata, external book link,
 * chapter checklist and finished toggle enough room. Progress updates flow
 * through lib/books-progress events, so the grid stays in sync.
 */
export default function BookDetailsModal({
  book,
  progress,
  onClose,
}: {
  book: BookDetailsBook;
  progress?: BookProgress;
  onClose: () => void;
}) {
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const descId = `${baseId}-desc`;
  const chapters = book.chapters ?? [];
  const readCount = chapters.filter((c) =>
    progress?.chapters?.includes(String(c.number)),
  ).length;
  const coreCount = chapters.filter((c) => (c.plan?.length ?? 0) > 0).length;
  const extraCount = chapters.filter(
    (c) => (c.plan?.length ?? 0) === 0 && c.extraWeek != null,
  ).length;
  const done = progress?.done === true;
  const shelfLabel =
    book.category === "tech"
      ? "Core books"
      : book.category === "ielts"
        ? "IELTS shelf"
        : "Reference shelf";

  return (
    <Modal
      labelledBy={titleId}
      describedBy={descId}
      onClose={onClose}
      className="max-w-4xl lg:max-w-5xl"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-bold tracking-[0.18em] text-accent uppercase">
            Book details · {shelfLabel}
          </p>
          <h2
            id={titleId}
            className="font-display mt-1 text-xl leading-snug font-semibold text-balance text-ink sm:text-2xl"
          >
            {book.title}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close book details"
          className="grid size-11 shrink-0 place-items-center rounded-full border border-line-2 bg-surface text-ink-3 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>

      <div className="mt-4 grid gap-5 sm:grid-cols-[180px_1fr] sm:gap-6">
        <div className="mx-auto w-36 shrink-0 overflow-hidden rounded-xl border border-line bg-surface-2 shadow-[0_2px_10px_rgba(16,24,20,0.10)] sm:mx-0 sm:w-full">
          <BookCover
            title={book.title}
            author={book.author}
            coverUrl={book.coverUrl}
            category={book.category}
          />
        </div>

        <div className="min-w-0">
          <p id={descId} className="text-sm leading-relaxed text-ink-3">
            <span className="font-semibold text-ink-2">{book.author}</span>
            {" · "}
            {book.editionFound}
            {book.year ? ` · ${book.year}` : ""}
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <span className="chip chip-emerald">Priority {book.priority}</span>
            <span className="chip chip-neutral">
              {book.buyMonth >= 9 ? "After Month 8" : `Buy Month ${book.buyMonth}`}
            </span>
          </div>

          {book.url && (
            <div className="mt-3">
              <a
                href={book.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line-2 bg-surface px-4 text-sm font-semibold text-accent transition hover:border-accent hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
              >
                Open book page
                <ArrowUpRight className="size-4" aria-hidden />
                <span className="sr-only">(opens in new tab)</span>
              </a>
              <p className="mt-1.5 text-xs leading-relaxed break-all text-ink-4">
                {book.url}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-5 border-t border-line pt-4">
        {chapters.length > 0 ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-ink">
                Chapters
              </h3>
              <span className="text-xs font-medium text-ink-4 tabular-nums">
                {readCount}/{chapters.length} ticked
              </span>
            </div>
            <ProgressBar
              done={readCount}
              total={chapters.length}
              className="mt-2 h-1.5 w-full"
              barClassName="bg-accent"
              label={`${book.title} chapters read`}
            />
            <p className="mt-1.5 text-xs leading-relaxed text-ink-4">
              {coreCount} chapter{coreCount === 1 ? "" : "s"} in the task plan
              {extraCount > 0
                ? ` · ${extraCount} optional extra-reading chapter${extraCount === 1 ? "" : "s"} (week shown on each row)`
                : ""}
              . W = week, D = day of the week page.
            </p>
            <ul className="mt-3 grid max-h-80 gap-1 overflow-y-auto pr-1 sm:grid-cols-2">
              {chapters.map((c) => {
                const key = String(c.number);
                const checked = progress?.chapters?.includes(key) === true;
                const inputId = `${baseId}-ch-${key}`;
                const plan = c.plan ?? [];
                const sections = c.sections ?? [];
                return (
                  <li key={key} className="rounded-lg px-2 py-1.5 transition hover:bg-surface-2">
                    <label
                      htmlFor={inputId}
                      className="flex cursor-pointer items-start gap-2.5 text-sm"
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
                        {(plan.length > 0 || c.extraWeek != null) && (
                          <span className="mt-1 flex flex-wrap gap-1">
                            {plan.length > 0 ? (
                              plan.map((u) => (
                                <span
                                  key={`${u.week}-${u.day}`}
                                  className="rounded-full bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent"
                                >
                                  In plan · W{u.week} D{u.day}
                                </span>
                              ))
                            ) : c.extraWeek != null ? (
                              <span className="rounded-full bg-surface-2 px-2 py-0.5 text-xs font-semibold text-ink-3">
                                Extra reading · W{c.extraWeek}
                              </span>
                            ) : null}
                          </span>
                        )}
                      </span>
                    </label>
                    {sections.length > 0 && (
                      <details className="mt-1 ml-6 text-xs">
                        <summary className="inline-flex min-h-9 cursor-pointer items-center font-semibold text-ink-3 underline-offset-2 hover:text-accent hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none sm:min-h-7">
                          {sections.length} section{sections.length === 1 ? "" : "s"}
                        </summary>
                        <ul className="mt-1 space-y-1 border-l border-line pl-3 text-ink-4">
                          {sections.map((s, i) => (
                            <li key={i} className="flex flex-wrap justify-between gap-x-2">
                              <span className="text-ink-3">{s.heading}</span>
                              <span className="shrink-0 tabular-nums">
                                {s.printedPage != null ? `p. ${s.printedPage}` : ""}
                                {s.printedPage != null && s.pdfPage != null ? " · " : ""}
                                {s.pdfPage != null ? `PDF ${s.pdfPage}` : ""}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}
                  </li>
                );
              })}
            </ul>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
              <span className="max-w-md text-xs leading-relaxed text-ink-4">
                In plan rows match the “Exact to study” chapters on the week pages; extra
                reading covers the rest of the book chapter by chapter.
              </span>
              <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-line-2 bg-surface px-3.5 text-xs font-semibold text-ink-2 transition hover:border-accent focus-within:ring-2 focus-within:ring-accent sm:min-h-9">
                <input
                  type="checkbox"
                  checked={done}
                  onChange={() => toggleBookDone(book.slug)}
                  className="size-4 accent-emerald-600"
                />
                Mark whole book finished
              </label>
            </div>
          </>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="max-w-md text-sm leading-relaxed text-ink-3">
              No chapter map for this title — mark it finished when you’re done.
            </p>
            <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-line-2 bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-accent focus-within:ring-2 focus-within:ring-accent">
              <input
                type="checkbox"
                checked={done}
                onChange={() => toggleBookDone(book.slug)}
                className="size-4 accent-emerald-600"
              />
              Finished
            </label>
          </div>
        )}
      </div>
    </Modal>
  );
}
