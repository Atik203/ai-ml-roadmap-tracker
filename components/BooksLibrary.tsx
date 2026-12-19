"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronDown, Eye, Library, Search } from "lucide-react";
import { loadBookProgress, type BookProgressMap } from "@/lib/books-progress";
import { EVENTS } from "@/lib/storage-keys";
import BookCover from "./BookCover";
import BookDetailsModal from "./BookDetailsModal";

export type BookView = {
  slug: string;
  title: string;
  author: string;
  editionFound: string;
  priority: string;
  buyMonth: number;
  category: "tech" | "ielts" | "reference";
  url?: string | null;
  year?: number | null;
  isbn?: string | null;
  coverUrl?: string | null;
  chapters?: { number: number; title?: string; printedPages?: string }[] | null;
};

type ShelfKey = BookView["category"];

const SHELVES: { key: ShelfKey; heading: string }[] = [
  { key: "tech", heading: "Core books" },
  { key: "ielts", heading: "IELTS shelf" },
  { key: "reference", heading: "Reference shelf · free / digital" },
];

const DEFAULT_OPEN_SHELVES: Record<ShelfKey, boolean> = {
  tech: true,
  ielts: false,
  reference: false,
};

const CATEGORY_FILTERS: { key: "all" | ShelfKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "tech", label: "Core books" },
  { key: "ielts", label: "IELTS shelf" },
  { key: "reference", label: "Reference shelf" },
];

export default function BooksLibrary({ books }: { books: BookView[] }) {
  const [progress, setProgress] = useState<BookProgressMap>({});
  const [filter, setFilter] = useState<"all" | ShelfKey>("all");
  const [query, setQuery] = useState("");
  const [openShelves, setOpenShelves] = useState<Partial<Record<ShelfKey, boolean>>>({});
  const [detailSlug, setDetailSlug] = useState<string | null>(null);
  const [legendOpen, setLegendOpen] = useState(false);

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

  // Deep links like /#book-<slug> (used by CommandPalette) reveal the book's shelf.
  useEffect(() => {
    let frame = 0;
    const openFromHash = () => {
      const prefix = "#book-";
      if (!window.location.hash.startsWith(prefix)) return;
      const raw = window.location.hash.slice(prefix.length);
      let slug = raw;
      try {
        slug = decodeURIComponent(raw);
      } catch {
        slug = raw;
      }
      const book = books.find((b) => b.slug === slug);
      if (!book) return;
      setFilter("all");
      setQuery("");
      setOpenShelves((prev) => ({ ...prev, [book.category]: true }));
      frame = requestAnimationFrame(() => {
        document.getElementById(`book-${book.slug}`)?.scrollIntoView({ block: "start" });
      });
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => {
      window.removeEventListener("hashchange", openFromHash);
      cancelAnimationFrame(frame);
    };
  }, [books]);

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

  // Any active search/filter opens all matching shelves by default.
  const autoOpen = q !== "" || filter !== "all";
  const isShelfOpen = (key: ShelfKey) =>
    openShelves[key] ?? (autoOpen || DEFAULT_OPEN_SHELVES[key]);

  const shelvesWithBooks = SHELVES.filter((s) => counts[s.key] > 0);
  const allShelvesOpen =
    shelvesWithBooks.length > 0 && shelvesWithBooks.every((s) => isShelfOpen(s.key));
  const toggleAllShelves = () => {
    const next: Partial<Record<ShelfKey, boolean>> = {};
    for (const s of shelvesWithBooks) next[s.key] = !allShelvesOpen;
    setOpenShelves(next);
  };

  const indexedCount = books.filter((b) => (b.chapters?.length ?? 0) > 0).length;
  const activeBook = detailSlug ? (books.find((b) => b.slug === detailSlug) ?? null) : null;

  return (
    <section id="books" aria-labelledby="books-heading" className="mt-12 scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-[0.18em] text-accent uppercase">Library</p>
          <h2 id="books-heading" className="font-display mt-1 flex items-center gap-2.5 text-2xl font-semibold text-ink">
            <Library className="size-5 text-accent" aria-hidden /> Books library
          </h2>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-4">
            <span>
              {books.length} titles · {indexedCount} indexed with chapter maps.
            </span>
            <button
              type="button"
              aria-expanded={legendOpen}
              aria-controls="books-legend"
              onClick={() => setLegendOpen((v) => !v)}
              className="inline-flex min-h-11 items-center gap-1 rounded-full border border-line-2 bg-surface px-3 text-xs font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none sm:min-h-9"
            >
              Legend
              <ChevronDown
                className={`size-3.5 transition-transform ${legendOpen ? "rotate-180" : ""}`}
                aria-hidden
              />
            </button>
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
                  onClick={() => {
                    if (f.key === filter) return;
                    setFilter(f.key);
                    setOpenShelves({});
                  }}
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
          {!autoOpen && filtered.length > 0 && (
            <button
              type="button"
              onClick={toggleAllShelves}
              className="no-print inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line-2 bg-surface px-3 text-xs font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none sm:min-h-9"
            >
              {allShelvesOpen ? "Collapse all shelves" : "Expand all shelves"}
            </button>
          )}
          <label className="relative block">
            <span className="sr-only">Filter books by title or author</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-ink-4" aria-hidden />
            <input
              type="search"
              name="book-filter"
              autoComplete="off"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setOpenShelves({});
              }}
              placeholder="Filter title or author…"
              className="min-h-11 w-full rounded-full border border-line-2 bg-surface py-1 pr-3 pl-8 text-xs text-ink placeholder:text-ink-4 focus:border-accent focus:ring-2 focus:ring-accent/30 focus:outline-none sm:min-h-9 sm:w-52"
            />
          </label>
        </div>
      </div>

      <p
        id="books-legend"
        data-books-legend
        hidden={!legendOpen}
        className="mt-2 rounded-2xl border border-line bg-surface-2 px-3 py-2 text-xs text-ink-3"
      >
        P0–P2 = priority; Buy Month = when the book enters the plan (shown as Buy M1–M8; After M8 = later).
        Tick chapters off as you finish them, or mark a whole book finished.
      </p>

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
        const shelfOpen = isShelfOpen(key);
        return (
          <div key={key} className="mt-5">
            <h3 className="text-xs font-bold tracking-[0.18em] text-ink-4 uppercase">
              <button
                type="button"
                aria-expanded={shelfOpen}
                aria-controls={`books-shelf-${key}`}
                onClick={() => setOpenShelves((prev) => ({ ...prev, [key]: !shelfOpen }))}
                className="group inline-flex min-h-11 w-full items-center justify-between gap-3 rounded-xl px-1 text-left text-xs font-bold tracking-[0.18em] text-ink-4 uppercase transition hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none sm:min-h-9"
              >
                <span>
                  {heading} · {group.length}
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold tracking-normal text-ink-3 normal-case transition group-hover:text-accent">
                  {shelfOpen ? "Hide titles" : "Show titles"}
                  <ChevronDown
                    className={`size-3.5 transition-transform ${shelfOpen ? "rotate-180" : ""}`}
                    aria-hidden
                  />
                </span>
              </button>
            </h3>
            <ul
              id={`books-shelf-${key}`}
              data-books-shelf={key}
              hidden={!shelfOpen}
              className="mt-4 grid grid-cols-2 items-start gap-4 sm:grid-cols-3 sm:gap-5 xl:grid-cols-4 print:grid-cols-1 print:gap-2"
            >
              {group.map((b) => {
                const bp = progress[b.slug];
                const chapters = b.chapters ?? [];
                const readCount = chapters.filter((c) => bp?.chapters?.includes(String(c.number))).length;
                return (
                  <li key={b.slug} id={`book-${b.slug}`} className="flex scroll-mt-28">
                    <article className="group relative w-full overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_1px_2px_rgba(16,24,20,0.05)] transition hover:border-accent/60 hover:shadow-md">
                      <div className="relative">
                        <div title={`${b.title} by ${b.author}`}>
                          <BookCover
                            title={b.title}
                            author={b.author}
                            coverUrl={b.coverUrl}
                            category={b.category}
                          />
                        </div>
                        <div
                          aria-hidden="true"
                          className="no-print pointer-events-none absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-black/75 via-black/25 to-black/10 p-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100"
                        >
                          <div className="flex items-start justify-between gap-2">
                            {b.category === "tech" ? (
                              <span
                                className="chip chip-emerald"
                                title={`Priority ${b.priority} · ${b.buyMonth >= 9 ? "After Month 8" : `Buy Month ${b.buyMonth}`}`}
                              >
                                {b.priority} · {b.buyMonth >= 9 ? "After M8" : `Buy M${b.buyMonth}`}
                              </span>
                            ) : (
                              <span />
                            )}
                            {chapters.length > 0 && (
                              <span className="rounded-full bg-black/45 px-2 py-1 text-xs font-semibold text-white tabular-nums">
                                {readCount}/{chapters.length} ch.
                              </span>
                            )}
                          </div>
                          <div className="flex items-center justify-end">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-ink shadow">
                              <Eye className="size-3.5 text-accent" aria-hidden /> Details
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          title={`${b.title} by ${b.author}`}
                          aria-haspopup="dialog"
                          aria-label={`Details for ${b.title}`}
                          onClick={() => setDetailSlug(b.slug)}
                          className="absolute inset-0 rounded-2xl focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-page focus-visible:outline-none"
                        />
                      </div>

                      <div className="hidden p-4 text-xs text-ink-2 print:block">
                        <p className="font-semibold text-ink">{b.title}</p>
                        <p className="mt-1">
                          {b.author} · {b.editionFound}
                        </p>
                        <p className="mt-1 text-ink-4">
                          Priority {b.priority} · {b.buyMonth >= 9 ? "After Month 8" : `Buy Month ${b.buyMonth}`}
                          {chapters.length > 0 ? ` · ${readCount}/${chapters.length} ch. ticked` : ""}
                        </p>
                        {b.url && <p className="mt-1 break-all text-accent">{b.url}</p>}
                      </div>
                    </article>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}

      {activeBook && (
        <BookDetailsModal
          book={activeBook}
          progress={progress[activeBook.slug]}
          onClose={() => setDetailSlug(null)}
        />
      )}
    </section>
  );
}
