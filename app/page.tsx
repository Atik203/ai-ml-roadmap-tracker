import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, CalendarRange, CloudUpload } from "lucide-react";
import Dashboard from "@/components/Dashboard";
import CurrentWeekSpotlight from "@/components/CurrentWeekSpotlight";
import DsaReviewQueue from "@/components/DsaReviewQueue";
import BooksLibrary, { type BookView } from "@/components/BooksLibrary";
import WeekProgress from "@/components/WeekProgress";
import { MONTH_NAMES, getAvailableWeeks, getBooks } from "@/lib/content";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { url: "/" },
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
  const dsaLabels: Record<string, string> = {};
  for (const w of weeks) {
    for (const t of w.tasks) {
      if (t.type === "dsa") dsaLabels[t.id] = t.title;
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

      <DsaReviewQueue labels={dsaLabels} />

      {/* Months & weeks */}
      <section id="weeks" className="mt-12 scroll-mt-24">
        <CurrentWeekSpotlight />
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-2xl font-semibold text-ink">The full roadmap — 32 weeks</h2>
          <span className="hidden text-sm text-ink-4 sm:block">Tap a week to open its day plan</span>
        </div>

        {grouped.map(({ month, weeks: monthWeeks }) => (
          <div key={month} className="mt-10 first:mt-8">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-3">
              <h3 className="font-display text-xl font-semibold text-ink">
                <span className="text-accent">Month {month}</span>
                <span className="text-ink-3"> — {MONTH_NAMES[month]}</span>
              </h3>
              <div className="hidden w-56 sm:block">
                <WeekProgress
                  taskIds={monthWeeks.flatMap((w) =>
                    w.tasks.filter((t) => t.type !== "rest" && !t.optional).map((t) => t.id),
                  )}
                  label={`Month ${month} progress`}
                />
              </div>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {monthWeeks.map((w, i) => {
                const mins = w.tasks.reduce((n, t) => n + t.plannedMinutes, 0);
                const weekInMonth = ((w.week - 1) % 4) + 1;
                return (
                  <Link
                    key={w.week}
                    href={`/week/${w.week}`}
                    data-week={w.week}
                    style={{ animationDelay: `${i * 70}ms` }}
                    className="week-card animate-rise group relative overflow-hidden rounded-3xl border border-line bg-surface p-6 shadow-[0_1px_2px_rgba(16,24,20,0.05)] transition hover:-translate-y-0.5 hover:border-accent/60 hover:shadow-lg focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
                  >
                    <span
                      aria-hidden
                      className="font-display pointer-events-none absolute top-3 right-5 text-7xl leading-none font-semibold text-ink/5 select-none"
                    >
                      {weekInMonth}
                    </span>
                    <p className="flex flex-wrap items-center gap-2 text-[11px] font-bold tracking-[0.18em] text-accent uppercase">
                      <span>Week {w.week} · {w.tasks.length} tasks · {mins}m</span>
                      <span className="week-now chip chip-emerald hidden">This week</span>
                    </p>
                    <h4 className="font-display relative mt-2 text-xl font-semibold text-ink">{w.theme}</h4>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-3">{w.goal}</p>
                    <div className="mt-5">
                      <WeekProgress
                        taskIds={w.tasks
                          .filter((t) => t.type !== "rest" && !t.optional)
                          .map((t) => t.id)}
                      />
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
                      Open day plan
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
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
