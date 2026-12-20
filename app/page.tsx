import type { Metadata } from "next";
import Dashboard from "@/components/Dashboard";
import HomeHero from "@/components/HomeHero";
import CurrentWeekSpotlight from "@/components/CurrentWeekSpotlight";
import DsaReviewQueue from "@/components/DsaReviewQueue";
import BooksLibrary, { type BookView } from "@/components/BooksLibrary";
import WeekCard from "@/components/WeekCard";
import MonthProgress from "@/components/MonthProgress";
import WeeklyRhythm from "@/components/WeeklyRhythm";
import CurriculumAtGlance from "@/components/CurriculumAtGlance";
import MonthMeta from "@/components/MonthMeta";
import {
  MONTH_NAMES,
  getAvailableWeeks,
  getBlockSchedule,
  getBooks,
  getProjects,
  getReadingPlan,
  type Book,
  type ChapterUse,
} from "@/lib/content";
import {
  expandChapterRef,
  pdfPages,
  printedPages,
  shortBookTitle,
} from "@/lib/book-format";
import {
  FOCUS_DAY_OPTIONS,
  taskLocationMap,
  type FocusDays,
  type ScheduleMode,
} from "@/lib/schedule";
import { buildRhythmSummary, type RhythmSummary } from "@/lib/rhythm";
import { getBookCoverUrl } from "@/lib/book-covers";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { url: "/" },
};

const MONTH_BLURBS: Record<number, string> = {
  1: "Python, SQL, the ML workflow and the capstone brief.",
  2: "PyTorch, training loops and reproducible experiments.",
  3: "Tokenizers, attention and a small GPT built from scratch.",
  4: "Retrieval, RAG evaluation and application quality.",
  5: "Agents, tools, orchestration and parameter-efficient tuning.",
  6: "Measurement, statistics and trustworthy evaluation.",
  7: "Serving, observability, reliability and release discipline.",
  8: "Portfolio evidence, interviews and the next 90 days.",
};

export default function Home() {
  const weeks = getAvailableWeeks();
  const books = getBooks();
  const shortTitleBySlug = new Map(books.map((b) => [b.slug, shortBookTitle(b.title)]));
  const projects = getProjects();
  const milestoneByMonth = new Map(projects.tier1.milestones.map((m) => [m.month, m]));
  const briefByMonth = new Map(projects.tier2.map((b) => [b.month, b]));
  const booksByMonth = new Map<number, Book[]>();
  for (const book of books) {
    const list = booksByMonth.get(book.buyMonth);
    if (list) list.push(book);
    else booksByMonth.set(book.buyMonth, [book]);
  }
  const totalTasks = weeks.reduce((n, w) => n + w.tasks.length, 0);
  const totalMins = weeks.reduce(
    (n, w) => n + w.tasks.reduce((m, t) => m + t.plannedMinutes, 0),
    0,
  );
  const dsaCount = weeks.reduce(
    (n, w) => n + w.tasks.filter((t) => t.type === "dsa").length,
    0,
  );
  const ieltsCount = weeks.reduce(
    (n, w) => n + w.tasks.filter((t) => t.type === "ielts").length,
    0,
  );
  const block = getBlockSchedule(5);
  const block4 = getBlockSchedule(4);
  const block3 = getBlockSchedule(3);
  const block6 = getBlockSchedule(6);
  const locations = taskLocationMap(weeks, block, { 4: block4, 3: block3, 6: block6 });
  const rhythmSummaries = Object.fromEntries(
    FOCUS_DAY_OPTIONS.map((focusDays) => [
      focusDays,
      {
        block: buildRhythmSummary(weeks, getBlockSchedule(focusDays), "block", focusDays),
        balanced: buildRhythmSummary(weeks, getBlockSchedule(focusDays), "balanced", focusDays),
      },
    ]),
  ) as Record<FocusDays, Record<ScheduleMode, RhythmSummary>>;
  const dsaLabels: Record<string, string> = {};
  const dsaLocations: Record<string, { week: number; day: number; blockDays: number[] }> = {};
  for (const w of weeks) {
    for (const t of w.tasks) {
      if (t.type === "dsa") {
        dsaLabels[t.id] = t.title;
        dsaLocations[t.id] = {
          week: w.week,
          day: t.day,
          blockDays: locations[t.id]?.blockDays ?? [t.day, t.day, t.day, t.day],
        };
      }
    }
  }
  const grouped = [...new Set(weeks.map((w) => w.month))]
    .sort((a, b) => a - b)
    .map((month) => ({
      month,
      weeks: weeks.filter((w) => w.month === month),
    }));

  const dashWeeks = weeks.map((w) => ({
    week: w.week,
    theme: w.theme,
    minimumViableWeek: w.minimumViableWeek ?? null,
    tasks: w.tasks.map((t) => ({
      id: t.id,
      day: t.day,
      blockDay: locations[t.id]?.blockDay ?? t.day,
      blockOrder: locations[t.id]?.blockOrder ?? t.order,
      blockDays: locations[t.id]?.blockDays,
      blockOrders: locations[t.id]?.blockOrders,
      order: t.order,
      title: t.title,
      type: t.type,
      plannedMinutes: t.plannedMinutes,
      optional: t.optional === true,
      bookLabel: t.bookRef
        ? `${shortTitleBySlug.get(t.bookRef.bookSlug) ?? "Book"} · Ch. ${t.bookRef.chapter}${
            t.bookRef.pagePrinted
              ? ` · ${t.bookRef.pagePrinted}`
              : t.bookRef.pagePdf
                ? ` · PDF ${t.bookRef.pagePdf}`
                : ""
          }`
        : null,
    })),
  }));

  // Where each book chapter is read in the core plan (expanded from task
  // bookRefs, including ranges like "1-2") and where optional extra chapters
  // are scheduled by content/reading-plan.json.
  const chapterUses: Record<string, Record<string, ChapterUse[]>> = {};
  for (const w of weeks) {
    for (const t of w.tasks) {
      const ref = t.bookRef;
      if (!ref) continue;
      const byChapter = (chapterUses[ref.bookSlug] ??= {});
      for (const key of expandChapterRef(ref.chapter)) {
        const list = (byChapter[key] ??= []);
        if (!list.some((u) => u.week === w.week && u.day === t.day)) {
          list.push({ week: w.week, day: t.day });
        }
      }
    }
  }
  const extraWeekBySlug = new Map<string, Map<string, number>>();
  for (const [week, entries] of Object.entries(getReadingPlan().weeks)) {
    for (const entry of entries) {
      const byChapter = extraWeekBySlug.get(entry.slug) ?? new Map<string, number>();
      for (const key of entry.chapters) byChapter.set(key, Number(week));
      extraWeekBySlug.set(entry.slug, byChapter);
    }
  }

  const bookViews: BookView[] = books.map((b) => ({
    slug: b.slug,
    title: b.title,
    author: b.author,
    editionFound: b.editionFound,
    priority: b.priority,
    buyMonth: b.buyMonth,
    category: (b.category ?? "tech") as BookView["category"],
    url: b.url ?? null,
    year: b.year ?? null,
    isbn: b.isbn ?? null,
    coverUrl: getBookCoverUrl(b.slug),
    chapters: b.chapters
      ? b.chapters.map((c) => {
          const key = String(c.number);
          return {
            number: c.number,
            title: c.title,
            printedPages: printedPages(c) ?? undefined,
            pdfPages: pdfPages(c) ?? undefined,
            plan: chapterUses[b.slug]?.[key] ?? [],
            extraWeek: extraWeekBySlug.get(b.slug)?.get(key) ?? null,
            sections: (c.sections ?? []).map((s) => ({
              heading: s.heading,
              printedPage: s.printedPageStart ?? null,
              pdfPage: s.pdfPageStart ?? null,
            })),
          };
        })
      : null,
  }));

  const stats = [
    { value: String(totalTasks), label: "timed tasks" },
    { value: String(dsaCount), label: "DSA · NeetCode 150" },
    { value: String(ieltsCount), label: "IELTS tasks" },
    { value: `${Math.round(totalMins / 60)}h`, label: "planned hours" },
  ];

  return (
    <main id="main-content" className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <HomeHero
        stats={stats}
        weeksLabel={
          weeks.length > 0
            ? `Months ${weeks[0].month}–${weeks[weeks.length - 1].month} · Live now`
            : "Roadmap"
        }
        themes={Object.fromEntries(weeks.map((w) => [w.week, w.theme]))}
      />

      {/* Personalised surface: Today + momentum (heatmap, pace, catch-up, share) */}
      <Dashboard weeks={dashWeeks} />

      <DsaReviewQueue labels={dsaLabels} locations={dsaLocations} />

      <WeeklyRhythm summaries={rhythmSummaries} />

      <CurriculumAtGlance />

      {/* Months & weeks */}
      <section id="weeks" className="mt-10 scroll-mt-24">
        <CurrentWeekSpotlight />
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-accent uppercase">Curriculum map</p>
            <h2 className="font-display mt-1 text-2xl font-semibold text-ink">Eight months, four weeks each</h2>
          </div>
          <p className="text-sm text-ink-4">Open any week → day plan → tasks</p>
        </div>

        {grouped.map(({ month, weeks: monthWeeks }) => {
          const monthRequiredIds = monthWeeks.flatMap((w) =>
            w.tasks.filter((t) => t.type !== "rest" && !t.optional).map((t) => t.id),
          );
          const monthTasks = monthWeeks.reduce((n, w) => n + w.tasks.length, 0);
          const monthMins = monthWeeks.reduce(
            (n, w) => n + w.tasks.reduce((m, t) => m + t.plannedMinutes, 0),
            0,
          );
          return (
            <section
              key={month}
              data-month={month}
              className="month-chapter mt-6 rounded-[26px] border border-line bg-surface/60 p-4 sm:p-5"
            >
              <div className="border-b border-line pb-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex min-w-0 items-start gap-3.5">
                    <span className="font-display grid size-12 shrink-0 place-items-center rounded-2xl bg-[#0b130f] text-lg font-semibold text-emerald-300 tabular-nums">
                      {String(month).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-2 text-xs font-bold tracking-[0.18em] text-ink-4 uppercase">
                        Phase {month} · Weeks {(month - 1) * 4 + 1}–{month * 4}
                        <span className="month-now chip chip-emerald hidden">Current month</span>
                      </p>
                      <h3 className="font-display mt-0.5 text-xl leading-tight font-semibold text-ink">
                        Month {month} — {MONTH_NAMES[month]}
                      </h3>
                      <p className="mt-0.5 text-xs leading-relaxed text-ink-3">{MONTH_BLURBS[month]}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-4">
                    <MonthProgress taskIds={monthRequiredIds} label={`Month ${month} progress`} />
                    <div className="text-right text-xs text-ink-4 tabular-nums">
                      <p>{monthTasks} tasks</p>
                      <p>{Math.round(monthMins / 60)}h planned</p>
                    </div>
                  </div>
                </div>
                <MonthMeta
                  month={month}
                  milestone={milestoneByMonth.get(month) ?? null}
                  brief={briefByMonth.get(month) ?? null}
                  books={booksByMonth.get(month) ?? []}
                />
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {monthWeeks.map((w, i) => {
                  const mins = w.tasks.reduce((n, t) => n + t.plannedMinutes, 0);
                  return (
                    <WeekCard
                      key={w.week}
                      week={w.week}
                      theme={w.theme}
                      goal={w.goal}
                      taskCount={w.tasks.length}
                      mins={mins}
                      taskIds={w.tasks
                        .filter((t) => t.type !== "rest" && !t.optional)
                        .map((t) => t.id)}
                      artifact={w.artifact ?? null}
                      animationDelay={`${i * 60}ms`}
                    />
                  );
                })}
              </div>
            </section>
          );
        })}
      </section>

      <BooksLibrary books={bookViews} />
    </main>
  );
}
