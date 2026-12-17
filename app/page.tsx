import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, CalendarRange, CloudUpload } from "lucide-react";
import Dashboard from "@/components/Dashboard";
import CurrentWeekSpotlight from "@/components/CurrentWeekSpotlight";
import DsaReviewQueue from "@/components/DsaReviewQueue";
import BooksLibrary, { type BookView } from "@/components/BooksLibrary";
import WeekProgress from "@/components/WeekProgress";
import MonthProgress from "@/components/MonthProgress";
import WeeklyRhythm from "@/components/WeeklyRhythm";
import { MONTH_NAMES, getAvailableWeeks, getBlockSchedule, getBooks } from "@/lib/content";
import {
  FOCUS_DAY_OPTIONS,
  taskLocationMap,
  type FocusDays,
  type ScheduleMode,
} from "@/lib/schedule";
import { buildRhythmSummary, type RhythmSummary } from "@/lib/rhythm";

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
  const locations = taskLocationMap(weeks, block, { 4: block4, 3: block3 });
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
          blockDays: locations[t.id]?.blockDays ?? [t.day, t.day, t.day],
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
    })),
  }));

  const bookViews: BookView[] = books.map((b) => ({
    slug: b.slug,
    title: b.title,
    author: b.author,
    editionFound: b.editionFound,
    priority: b.priority,
    buyMonth: b.buyMonth,
    category: (b.category ?? "tech") as BookView["category"],
    url: b.url ?? null,
    chapters: b.chapters
      ? b.chapters.map((c) => ({
          number: c.number,
          title: c.title,
          printedPages:
            c.printedPageStart != null
              ? c.printedPageEnd != null && c.printedPageEnd !== c.printedPageStart
                ? `${c.printedPageStart}–${c.printedPageEnd}`
                : String(c.printedPageStart)
              : undefined,
        }))
      : null,
  }));

  const stats = [
    { value: String(totalTasks), label: "timed tasks" },
    { value: String(dsaCount), label: "DSA tasks · NeetCode 150" },
    { value: String(ieltsCount), label: "IELTS tasks" },
    { value: `${Math.round(totalMins / 60)}h`, label: "planned hours" },
  ];

  return (
    <main id="main-content" className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Hero */}
      <section className="animate-rise bg-grid-dark relative overflow-hidden rounded-[28px] bg-[#0b130f] px-6 py-9 text-[#f3efe4] sm:px-10 sm:py-12">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 -right-32 size-96 rounded-full bg-emerald-500/15 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-48 left-1/3 size-80 rounded-full bg-amber-400/5 blur-3xl"
        />
        <div className="relative">
          <p className="text-[11px] font-bold tracking-[0.22em] text-emerald-300 uppercase">
            {weeks.length > 0
              ? `Months ${weeks[0].month}–${weeks[weeks.length - 1].month} · Live now`
              : "Roadmap"}
          </p>
          <h1 className="font-display mt-3 max-w-2xl text-4xl leading-[1.05] font-semibold text-balance sm:text-5xl">
            Know where you stand. Then move, day by day.
          </h1>
          <p className="mt-4 max-w-2xl leading-relaxed text-white/70">
            Every roadmap item broken into timed daily tasks — theory, exact book sections
            with page numbers, labs linked to GitHub notebooks, DSA and IELTS. Mark each
            task <span className="text-white/90">Todo</span>,{" "}
            <span className="text-amber-300">In Progress</span>,{" "}
            <span className="text-emerald-300">Done</span> (with a logged attempt) or{" "}
            <span className="text-slate-300">Known</span> (proof of prior mastery);
            after GitHub login your progress syncs across devices.
          </p>
          <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-white/10 ring-1 ring-white/10 sm:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="bg-white/[0.04] px-4 py-4">
                <dt className="mt-0.5 block text-[11px] font-medium tracking-wide text-white/65 uppercase">
                  {s.label}
                </dt>
                <dd className="font-display text-2xl font-semibold tabular-nums">{s.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/week/1"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-emerald-500 px-5 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-400 focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none"
            >
              Start Week 1 <ArrowRight className="size-4" aria-hidden />
            </Link>
            <a
              href="#weeks"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 px-5 text-sm font-medium text-white/80 transition hover:border-white/40 hover:text-white focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none"
            >
              Browse 32 weeks
            </a>
          </div>
        </div>
      </section>

      {/* Personalised surface: Today + momentum (heatmap, pace, catch-up, share) */}
      <Dashboard weeks={dashWeeks} />

      <DsaReviewQueue labels={dsaLabels} locations={dsaLocations} />

      <WeeklyRhythm summaries={rhythmSummaries} />

      {/* Months & weeks */}
      <section id="weeks" className="mt-10 scroll-mt-24">
        <CurrentWeekSpotlight />
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold tracking-[0.18em] text-accent uppercase">Curriculum map</p>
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
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-4">
                <div className="flex min-w-0 items-start gap-3.5">
                  <span className="font-display grid size-12 shrink-0 place-items-center rounded-2xl bg-[#0b130f] text-lg font-semibold text-emerald-300 tabular-nums">
                    {String(month).padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 text-[10px] font-bold tracking-[0.18em] text-ink-4 uppercase">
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
                  <div className="text-right text-[11px] text-ink-4 tabular-nums">
                    <p>{monthTasks} tasks</p>
                    <p>{Math.round(monthMins / 60)}h planned</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {monthWeeks.map((w, i) => {
                  const mins = w.tasks.reduce((n, t) => n + t.plannedMinutes, 0);
                  return (
                    <Link
                      key={w.week}
                      href={`/week/${w.week}`}
                      data-week={w.week}
                      style={{ animationDelay: `${i * 60}ms` }}
                      className="week-card animate-rise group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-surface p-4 shadow-[0_1px_2px_rgba(16,24,20,0.04)] transition hover:-translate-y-0.5 hover:border-accent/70 hover:shadow-lg focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
                    >
                      <p className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold tracking-[0.16em] text-accent uppercase">
                        Week {w.week} · {w.tasks.length} tasks · {mins}m
                        <span className="week-now chip chip-emerald hidden">This week</span>
                      </p>
                      <h4 className="font-display relative mt-1.5 pr-6 text-base leading-snug font-semibold text-ink">
                        {w.theme}
                      </h4>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-3">{w.goal}</p>
                      <div className="mt-auto pt-3">
                        <WeekProgress
                          taskIds={w.tasks
                            .filter((t) => t.type !== "rest" && !t.optional)
                            .map((t) => t.id)}
                        />
                      </div>
                      <span className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-accent">
                        Open week
                        <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </section>

      {/* How it works */}
      <section aria-labelledby="how-heading" className="mt-14">
        <h2 id="how-heading" className="font-display text-2xl font-semibold text-ink">
          How this plan works
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {[
            {
              icon: CalendarRange,
              title: "Timed day plans",
              text: "Each focus day is a 5-hour block split into theory, lab, DSA, IELTS, software and core CS — with sub-steps down to 5-minute increments.",
            },
            {
              icon: BookOpen,
              title: "Exact pages to study",
              text: "Reading tasks name the chapter, section and printed + PDF page ranges verified against your purchased copies — no guessing, no cover-to-cover traps.",
            },
            {
              icon: CloudUpload,
              title: "Syncs after login",
              text: "Continue with GitHub from the sidebar or menu and every Todo / In Progress / Done / Known moves to Supabase, so phone and laptop stay in step. Offline changes queue and sync when you reconnect.",
            },
          ].map((c) => (
            <div key={c.title} className="rounded-3xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(16,24,20,0.05)]">
              <c.icon className="size-5 text-accent" aria-hidden />
              <h3 className="mt-3 font-semibold text-ink">{c.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-3">{c.text}</p>
            </div>
          ))}
        </div>
      </section>

      <BooksLibrary books={bookViews} />
    </main>
  );
}
