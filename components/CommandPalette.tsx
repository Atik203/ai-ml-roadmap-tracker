"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  CalendarRange,
  CornerDownLeft,
  FolderGit2,
  Library,
  Search,
  X,
} from "lucide-react";
import { PALETTE_EVENT } from "@/lib/palette";
import { useInertBackground, useOverlayLayer } from "@/lib/overlay-stack";
import { useTodayPosition } from "@/lib/today";
import { useStudyLayout } from "@/lib/use-schedule-mode";
import { scheduledDayOf, scheduledOrderOf } from "@/lib/schedule";
import { formatPrettyDate } from "@/lib/dates";
import type { SearchIndex, SearchTask } from "@/lib/search-types";
import type { LucideIcon } from "lucide-react";

type Kind = "action" | "task" | "week" | "book" | "project";
type PaletteItem = {
  key: string;
  group: string;
  title: string;
  subtitle: string;
  href: string;
  kind: Kind;
};

const KIND_ICON: Record<Kind, LucideIcon> = {
  action: CornerDownLeft,
  task: BookOpen,
  week: CalendarRange,
  book: Library,
  project: FolderGit2,
};

const OPTION_PREFIX = "palette-option-";

function scoreMatch(title: string, hay: string, q: string): number {
  const t = title.toLowerCase();
  if (t === q) return 0;
  if (t.startsWith(q)) return 1;
  if (t.includes(q)) return 2;
  return hay.includes(q) ? 3 : 99;
}

/**
 * Global command palette (Ctrl/⌘ K or the sidebar / mobile search button):
 * lazy-loads /search-index on first open and searches 1,066 tasks, 32 weeks,
 * books, projects and quick actions. Fully keyboard driven (combobox/listbox).
 */
export default function CommandPalette() {
  const router = useRouter();
  const pathname = usePathname();
  const pos = useTodayPosition();
  const { mode, focusDays } = useStudyLayout();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [index, setIndex] = useState<SearchIndex | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const indexRef = useRef<SearchIndex | null>(null);
  const loadingRef = useRef(false);
  const openRef = useRef(false);

  const close = useCallback(() => setOpen(false), []);
  useOverlayLayer(open, close);
  useInertBackground(open);

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  useEffect(() => {
    indexRef.current = index;
  }, [index]);

  const loadIndex = useCallback(async (force = false) => {
    if (!force && (indexRef.current || loadingRef.current)) return;
    loadingRef.current = true;
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch("/search-index");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as SearchIndex;
      indexRef.current = json;
      setIndex(json);
    } catch {
      setLoadError("Search index could not be loaded. Press Enter to retry.");
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, []);
  const loadIndexRef = useRef(loadIndex);
  useEffect(() => {
    loadIndexRef.current = loadIndex;
  }, [loadIndex]);

  // Global open shortcut + custom trigger event.
  useEffect(() => {
    const onOpenEvent = () => {
      setQuery("");
      setActive(0);
      setOpen(true);
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (openRef.current) {
          setOpen(false);
        } else {
          setQuery("");
          setActive(0);
          setOpen(true);
        }
      }
    };
    window.addEventListener(PALETTE_EVENT, onOpenEvent);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(PALETTE_EVENT, onOpenEvent);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  // On open: load the index once and focus the input; Escape, scroll lock and
  // inert are owned by lib/overlay-stack.
  useEffect(() => {
    if (!open) return;
    restoreRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    void loadIndexRef.current();
    const timer = window.setTimeout(() => inputRef.current?.focus(), 0);
    return () => {
      window.clearTimeout(timer);
      restoreRef.current?.focus?.();
    };
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const q = query.trim().toLowerCase();
    const tokens = q.split(/\s+/).filter(Boolean);
    const matchAll = (hay: string) => tokens.every((t) => hay.includes(t));

    const actions: PaletteItem[] = [];
    if (pos.started && pos.href && pos.week && pos.day) {
      actions.push({
        key: "action-today",
        group: "Jump",
        title: "Jump to today",
        subtitle: `Week ${pos.week} · Day ${pos.day} — ${formatPrettyDate(pos.today)}`,
        href: pos.href,
        kind: "action",
      });
    } else if (!pos.hasStart) {
      actions.push({
        key: "action-start",
        group: "Jump",
        title: "Set your start date",
        subtitle: "Open Settings and start today or pick a date",
        href: "/settings",
        kind: "action",
      });
    }
    actions.push(
      { key: "action-home", group: "Jump", title: "Open dashboard", subtitle: "Today, momentum, DSA reviews and all 32 weeks", href: "/", kind: "action" },
      { key: "action-curriculum", group: "Jump", title: "Curriculum at a glance", subtitle: "8 phases · 5 tracks · evidence ladder", href: "/#curriculum-glance", kind: "action" },
      { key: "action-week1", group: "Jump", title: "Open Week 1", subtitle: "Baseline & setup — Day 1", href: "/week/1", kind: "action" },
      { key: "action-books", group: "Jump", title: "Books library", subtitle: "All titles with chapter trackers", href: "/#books", kind: "action" },
      { key: "action-projects", group: "Jump", title: "Portfolio projects", subtitle: "Tier 1 capstone spine + 8 monthly Tier 2 briefs", href: "/projects", kind: "action" },
      { key: "action-settings", group: "Jump", title: "Settings & backup", subtitle: "Start date, IELTS target, export / import", href: "/settings", kind: "action" },
    );

    if (!tokens.length) return actions;
    if (!index) return [];

    const out: PaletteItem[] = [];
    for (const a of actions) {
      if (matchAll(`${a.title} ${a.subtitle}`.toLowerCase())) out.push(a);
    }

    const taskDay = (t: SearchTask) => scheduledDayOf(t, mode, focusDays);
    const taskOrder = (t: SearchTask) => scheduledOrderOf(t, mode, focusDays);
    const tasks = index.tasks
      .map((t) => {
        const hay = `${t.title} ${t.summary ?? ""} ${t.type} week ${t.week} day ${taskDay(t)} ${t.optional ? "optional" : ""} ${t.nc150 ? "neetcode 150" : ""}`.toLowerCase();
        return { t, s: scoreMatch(t.title, hay, q) };
      })
      .filter((x) => x.s < 99)
      .sort(
        (a, b) =>
          a.s - b.s ||
          a.t.week - b.t.week ||
          taskDay(a.t) - taskDay(b.t) ||
          taskOrder(a.t) - taskOrder(b.t),
      )
      .slice(0, 8);
    for (const { t } of tasks) {
      out.push({
        key: `task-${t.id}`,
        group: "Tasks",
        title: t.title,
        subtitle: `Week ${t.week} · Day ${taskDay(t)} · ${t.minutes}m · ${t.type}${t.optional ? " · optional" : ""}${t.nc150 ? " · NeetCode 150" : ""}`,
        href: `/week/${t.week}#task-${t.id}`,
        kind: "task",
      });
    }

    const weeks = index.weeks
      .map((w) => {
        const hay = `${w.theme} ${w.goal} week ${w.week} month ${w.month}`.toLowerCase();
        return { w, s: scoreMatch(`Week ${w.week}: ${w.theme}`, hay, q) };
      })
      .filter((x) => x.s < 99)
      .sort((a, b) => a.s - b.s || a.w.week - b.w.week)
      .slice(0, 4);
    for (const { w } of weeks) {
      out.push({
        key: `week-${w.week}`,
        group: "Weeks",
        title: `Week ${w.week}: ${w.theme}`,
        subtitle: `Month ${w.month} — ${w.goal.length > 96 ? `${w.goal.slice(0, 93)}…` : w.goal}`,
        href: `/week/${w.week}`,
        kind: "week",
      });
    }

    const matchedProjects = index.projects
      .map((p) => {
        const hay = `${p.title} ${p.objective} ${p.kind} tier ${p.month ? `month ${p.month}` : ""}`.toLowerCase();
        return { p, s: scoreMatch(p.title, hay, q) };
      })
      .filter((x) => x.s < 99)
      .sort((a, b) => a.s - b.s)
      .slice(0, 4);
    for (const { p } of matchedProjects) {
      out.push({
        key: `project-${p.id}`,
        group: "Projects",
        title: p.title,
        subtitle: `${p.kind === "tier1" ? "Tier 1 capstone" : `Monthly Tier 2 brief · Month ${p.month}`} — ${p.objective.length > 80 ? `${p.objective.slice(0, 77)}…` : p.objective}`,
        href: `/projects#${p.id}`,
        kind: "project",
      });
    }

    const books = index.books
      .map((b) => {
        const hay = `${b.title} ${b.author} ${b.category} book`.toLowerCase();
        return { b, s: scoreMatch(b.title, hay, q) };
      })
      .filter((x) => x.s < 99)
      .sort((a, b) => a.s - b.s)
      .slice(0, 4);
    for (const { b } of books) {
      out.push({
        key: `book-${b.slug}`,
        group: "Books",
        title: b.title,
        subtitle: `${b.author} · ${b.category === "tech" ? "core book" : b.category}`,
        href: `/#book-${b.slug}`,
        kind: "book",
      });
    }

    return out;
  }, [query, index, pos.started, pos.href, pos.week, pos.day, pos.hasStart, pos.today, mode, focusDays]);

  const safeActive = Math.min(active, Math.max(0, items.length - 1));

  useEffect(() => {
    if (!open || !items.length) return;
    const el = document.getElementById(`${OPTION_PREFIX}${safeActive}`);
    el?.scrollIntoView({ block: "nearest" });
  }, [open, safeActive, items.length]);

  const navigateTo = useCallback(
    (href: string) => {
      close();
      const [pathPart, hash] = href.split("#");
      const path = pathPart || "/";
      const sameRoute = path === pathname;
      if (hash && sameRoute) {
        const el = document.getElementById(hash);
        if (el) {
          const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
          window.history.replaceState(null, "", href);
          return;
        }
      }
      router.push(href);
    },
    [pathname, router, close],
  );

  const onInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Escape is handled centrally by the topmost overlay layer only.
    if (e.key === "Tab") {
      e.preventDefault();
      inputRef.current?.focus();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (items.length) setActive((safeActive + 1) % items.length);
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (items.length) setActive((safeActive - 1 + items.length) % items.length);
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      if (loadError) {
        void loadIndex(true);
        return;
      }
      const item = items[safeActive];
      if (item) navigateTo(item.href);
    }
  };

  if (!open) return null;

  const showLoading = loading && !index;
  const showEmpty = !!index && !loading && !loadError && items.length === 0 && query.trim().length > 0;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center bg-black/60 p-4 pt-[9vh] backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search the roadmap"
        className="w-full max-w-xl overflow-hidden rounded-3xl border border-line bg-surface text-ink shadow-2xl"
      >
        <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
          <Search className="size-4 shrink-0 text-ink-4" aria-hidden />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-results"
            aria-autocomplete="list"
            aria-activedescendant={items.length ? `${OPTION_PREFIX}${safeActive}` : undefined}
            aria-label="Search tasks, weeks, books, projects and actions"
            placeholder="Search 1,066 tasks, 32 weeks, books, projects…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onInputKeyDown}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            name="roadmap-search"
            className="min-h-11 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-4"
          />
          <button
            type="button"
            tabIndex={-1}
            onClick={close}
            aria-label="Close search"
            className="grid size-9 shrink-0 place-items-center rounded-lg text-ink-4 transition hover:bg-surface-2 hover:text-ink"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>

        <div
          id="palette-results"
          role="listbox"
          aria-label="Search results"
          className="max-h-[56vh] overflow-y-auto overscroll-contain p-2"
        >
          {showLoading && (
            <div className="space-y-2 p-3" role="status" aria-live="polite">
              <p className="text-xs text-ink-4">Loading search index…</p>
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-10 animate-pulse rounded-xl bg-surface-2" aria-hidden />
              ))}
            </div>
          )}
          {loadError && (
            <p role="alert" className="m-3 rounded-xl border border-line bg-surface-2 p-3 text-sm text-ink-3">
              {loadError}
            </p>
          )}
          {showEmpty && (
            <p role="status" className="p-4 text-sm text-ink-3">
              No matches for “{query.trim()}”. Try a task title, a week theme, a book, or
              an action like “today”.
            </p>
          )}
          {!showLoading &&
            !loadError &&
            items.map((item, i) => {
              const Icon = KIND_ICON[item.kind];
              const showGroup = i === 0 || items[i - 1].group !== item.group;
              return (
                <div key={item.key}>
                  {showGroup && (
                    <p
                      className="px-3 pt-3 pb-1 text-xs font-bold tracking-[0.16em] text-ink-4 uppercase"
                      aria-hidden="true"
                    >
                      {item.group}
                    </p>
                  )}
                  <div
                    id={`${OPTION_PREFIX}${i}`}
                    role="option"
                    aria-selected={i === safeActive}
                    onMouseMove={() => {
                      if (i !== safeActive) setActive(i);
                    }}
                    onClick={() => navigateTo(item.href)}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl px-3 py-2.5 transition ${
                      i === safeActive ? "bg-accent-soft ring-1 ring-accent-line" : "hover:bg-surface-2"
                    }`}
                  >
                    <span
                      className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg ${
                        i === safeActive ? "bg-accent/15 text-accent" : "bg-surface-2 text-ink-3"
                      }`}
                      aria-hidden
                    >
                      <Icon className="size-3.5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm leading-snug font-medium text-ink">
                        {item.title}
                      </span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-ink-3">
                        {item.subtitle}
                      </span>
                    </span>
                  </div>
                </div>
              );
            })}
        </div>

        <div className="hidden items-center justify-between gap-2 border-t border-line px-4 py-2.5 text-xs text-ink-4 sm:flex">
          <span className="flex items-center gap-3">
            <span><kbd className="rounded bg-surface-2 px-1.5 py-0.5 font-sans font-semibold">↑↓</kbd> navigate</span>
            <span><kbd className="rounded bg-surface-2 px-1.5 py-0.5 font-sans font-semibold">↵</kbd> open</span>
            <span><kbd className="rounded bg-surface-2 px-1.5 py-0.5 font-sans font-semibold">esc</kbd> close</span>
          </span>
          <span>{items.length > 0 ? `${items.length} result${items.length === 1 ? "" : "s"}` : "Ctrl/⌘ K anytime"}</span>
        </div>
      </div>
    </div>
  );
}
