"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, ChevronDown, Library, Search } from "lucide-react";
import {
  loadBookProgress,
  toggleBookChapter,
  toggleBookDone,
  type BookProgressMap,
} from "@/lib/books-progress";
import { EVENTS } from "@/lib/storage-keys";
import ProgressBar from "./ProgressBar";

export type BookView = {
  slug: string;
  title: string;
  author: string;
  editionFound: string;
  priority: string;
  buyMonth: number;
  category: "tech" | "ielts" | "reference";
  url?: string | null;
  chapters?: { number: number; title?: string; printedPages?: string }[] | null;
};

const SHELVES: { key: "tech" | "ielts" | "reference"; heading: string }[] = [
  { key: "tech", heading: "Core books" },
  { key: "ielts", heading: "IELTS shelf" },
  { key: "reference", heading: "Reference shelf · free / digital" },
];

const CATEGORY_FILTERS: { key: "all" | "tech" | "ielts" | "reference"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "tech", label: "Core books" },
  { key: "ielts", label: "IELTS shelf" },
  { key: "reference", label: "Reference shelf" },
];

export default function BooksLibrary({ books }: { books: BookView[] }) {
  const [progress, setProgress] = useState<BookProgressMap>({});
  const [filter, setFilter] = useState<"all" | "tech" | "ielts" | "reference">("all");
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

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

  const counts = useMemo(() => {
    const base: Record<string, number> = { all: books.length, tech: 0, ielts: 0, reference: 0 };
    for (const b of books) base[b.category] = (base[b.category] ?? 0) + 1;
    return base;
  }, [books]);

  const q = query.trim().toLowerCase();
  const filtered = books.filter((b) => {
    if (filter !== "all" && b.category !== filter) return false;
    if (!q) return true;
    return `${b.title} ${b.author} ${b.editionFound}`.toLowerCase().includes(q);
  });

  const indexedCount = books.filter((b) => (b.chapters?.length ?? 0) > 0).length;

  return (
    <section id="books" aria-labelledby="books-heading" className="mt-12 scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold tracking-[0.18em] text-accent uppercase">Library</p>
          <h2 id="books-heading" className="font-display mt-1 flex items-center gap-2.5 text-2xl font-semibold text-ink">
            <Library className="size-5 text-accent" aria-hidden /> Books library
          </h2>
          <p className="mt-1 text-sm text-ink-4">
            {books.length} titles · {indexedCount} indexed with chapter maps — tick chapters off as you finish them.{" "}
            <span className="text-ink-3">P0–P2 = priority; Buy Month = when the book enters the plan.</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter books by shelf">
            {CATEGORY_FILTERS.map((f) => {
              const active = filter === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(f.key)}
                  className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none sm:min-h-9 ${
                    active
                      ? "bg-emerald-700 text-white"
                      : "border border-line-2 bg-surface text-ink-2 hover:border-accent hover:text-accent"
                  }`}
                >
                  {f.label}
                  <span className={`tabular-nums ${active ? "text-white" : "text-ink-4"}`}>{counts[f.key]}</span>
                </button>
              );
            })}
          </div>
          <label className="relative block">
            <span className="sr-only">Filter books by title or author</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-ink-4" aria-hidden />
            <input
              type="search"
              name="book-filter"
              autoComplete="off"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter title or author…"
              className="min-h-11 w-full rounded-full border border-line-2 bg-surface py-1 pr-3 pl-8 text-xs text-ink placeholder:text-ink-4 focus:border-accent focus:ring-2 focus:ring-accent/30 focus:outline-none sm:min-h-9 sm:w-52"
            />
          </label>
        </div>
      </div>

      {filtered.length === 0 && (
        <p role="status" className="mt-5 rounded-2xl border border-dashed border-line-2 bg-surface px-5 py-6 text-center text-sm text-ink-3">
          {query.trim()
            ? `No books match “${query.trim()}” on this shelf.`
            : "No books on this shelf yet."}
        </p>
      )}

      {SHELVES.map(({ key, heading }) => {
        const group = filtered.filter((b) => b.category === key);
        if (group.length === 0) return null;
        return (
          <div key={key} className="mt-6">
            <h3 className="text-[11px] font-bold tracking-[0.18em] text-ink-4 uppercase">
              {heading} · {group.length}
            </h3>
            <ul className="mt-3 divide-y divide-line overflow-hidden rounded-3xl border border-line bg-surface shadow-[0_1px_2px_rgba(16,24,20,0.05)]">
              {group.map((b) => {
                const bp = progress[b.slug];
                const chapters = b.chapters ?? [];
                const readCount = chapters.filter((c) => bp?.chapters?.includes(String(c.number))).length;
                const isOpen = expanded[b.slug] === true;
                const done = bp?.done === true;
                return (
                  <li key={b.slug} id={`book-${b.slug}`} className="scroll-mt-28 px-4 py-3.5 sm:px-5">
                    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                      <div className="min-w-52 flex-1">
                        {b.url ? (
                          <a
                            href={b.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex min-h-8 items-center gap-1 rounded-md text-sm font-medium text-ink underline-offset-2 transition hover:text-accent hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
                          >
                            {b.title}
                            <ArrowUpRight className="size-3.5 shrink-0 text-accent" aria-hidden />
                            <span className="sr-only">(opens in new tab)</span>
                          </a>
                        ) : (
                          <span className={`text-sm font-medium ${done ? "text-ink-4 line-through" : "text-ink"}`}>
                            {b.title}
                          </span>
                        )}
                        <span className="mt-0.5 block text-xs text-ink-4 sm:text-sm" title={`${b.author} · ${b.editionFound}`}>
                          {b.author} · {b.editionFound}
                        </span>
                        {chapters.length > 0 && (
                          <div className="mt-2 flex max-w-xs items-center gap-2.5">
                            <ProgressBar
                              done={readCount}
                              total={chapters.length}
                              className="h-1 flex-1"
                              barClassName="bg-accent"
                              label={`${b.title} chapters read`}
                            />
                            <span className="text-[11px] font-medium text-ink-4 tabular-nums">
                              {readCount}/{chapters.length} ch.
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-end gap-2">
                        {b.category === "tech" && (
                          <>
                            <span className="chip chip-emerald">{b.priority}</span>
                            <span className="chip chip-neutral">
                              {b.buyMonth >= 9 ? "After Month 8" : `Buy Month ${b.buyMonth}`}
                            </span>
                          </>
                        )}
                        {chapters.length > 0 ? (
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            aria-controls={`chapters-${b.slug}`}
                            onClick={() => setExpanded((prev) => ({ ...prev, [b.slug]: !prev[b.slug] }))}
                            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line-2 bg-surface px-3.5 text-xs font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none sm:min-h-9"
                          >
                            {isOpen ? "Hide chapters" : `Track chapters (${chapters.length})`}
                            <ChevronDown
                              className={`size-3.5 transition-transform ${isOpen ? "rotate-180" : ""}`}
                              aria-hidden
                            />
                          </button>
                        ) : (
                          <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-line-2 bg-surface px-3.5 text-xs font-semibold text-ink-2 transition hover:border-accent focus-within:ring-2 focus-within:ring-accent sm:min-h-9">
                            <input
                              type="checkbox"
                              checked={done}
                              onChange={() => toggleBookDone(b.slug)}
                              className="size-4 accent-emerald-600"
                            />
                            Finished
                          </label>
                        )}
                      </div>
                    </div>

                    {chapters.length > 0 && isOpen && (
                      <div id={`chapters-${b.slug}`} className="mt-3 rounded-2xl border border-line bg-surface-2 p-3">
                        <ul className="grid gap-1.5 sm:grid-cols-2">
                          {chapters.map((c) => {
                            const key = String(c.number);
                            const checked = bp?.chapters?.includes(key) === true;
                            return (
                              <li key={key}>
                                <label className="flex cursor-pointer items-start gap-2.5 rounded-lg px-2 py-1.5 text-sm transition hover:bg-surface">
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => toggleBookChapter(b.slug, key)}
                                    className="mt-0.5 size-4 shrink-0 accent-emerald-600"
                                  />
                                  <span className={`min-w-0 flex-1 leading-snug ${checked ? "text-ink-4 line-through" : "text-ink-2"}`}>
                                    <span className="font-semibold">Ch. {c.number}</span>
                                    {c.title ? ` — ${c.title}` : ""}
                                    {c.printedPages ? (
                                      <span className="block text-[11px] text-ink-4">printed pp. {c.printedPages}</span>
                                    ) : null}
                                  </span>
                                </label>
                              </li>
                            );
                          })}
                        </ul>
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-line px-2 pt-2.5">
                          <span className="text-[11px] text-ink-4">
                            {readCount} of {chapters.length} chapters ticked — reading tasks in the weekly plan point to exact pages.
                          </span>
                          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-ink-2">
                            <input
                              type="checkbox"
                              checked={done}
                              onChange={() => toggleBookDone(b.slug)}
                              className="size-4 accent-emerald-600"
                            />
                            Mark whole book finished
                          </label>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </section>
  );
}
