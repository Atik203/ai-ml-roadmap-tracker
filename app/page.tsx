import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, CalendarRange, CloudUpload, Trophy } from "lucide-react";
import TodayCard from "@/components/TodayCard";
import WeekProgress from "@/components/WeekProgress";
import DsaReviewQueue from "@/components/DsaReviewQueue";
import { MONTH_NAMES, getAvailableWeeks, getBooks } from "@/lib/content";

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

  const stats = [
    { value: String(totalTasks), label: "day-level tasks" },
    { value: String(dsaCount), label: "DSA tasks" },
    { value: String(ieltsCount), label: "IELTS tasks" },
    { value: `${Math.round(totalMins / 60)}h`, label: "planned live" },
  ];

  return (
    <main id="main-content" className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Hero */}
      <section className="animate-rise relative overflow-hidden rounded-[28px] bg-[#0b130f] px-6 py-10 text-[#f3efe4] sm:px-10 sm:py-12">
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
          <p className="mt-4 max-w-2xl leading-relaxed text-white/65">
            Every roadmap item broken into timed daily tasks — theory, exact book sections
            with page numbers, labs linked to GitHub notebooks, DSA and IELTS. Mark each
            task <span className="text-white/90">Todo</span>,{" "}
            <span className="text-amber-300">In Progress</span> or{" "}
            <span className="text-emerald-300">Done</span>; after GitHub login your
            progress syncs across devices.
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
          <a
            href="#weeks"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-400 focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none"
          >
            Start Week 1 <ArrowRight className="size-4" aria-hidden />
          </a>
        </div>
      </section>

      <TodayCard
        weeks={weeks.map((w) => ({
          week: w.week,
          theme: w.theme,
          tasks: w.tasks.map((t) => ({
            id: t.id,
            day: t.day,
            plannedMinutes: t.plannedMinutes,
          })),
        }))}
      />

      <DsaReviewQueue labels={dsaLabels} />

      {/* Months & weeks */}
      <section id="weeks" className="mt-12 scroll-mt-24">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-2xl font-semibold">The plan so far</h2>
          <span className="hidden text-sm text-neutral-600 sm:block">Tap a week to open its day plan</span>
        </div>

        {grouped.map(({ month, weeks: monthWeeks }) => (
          <div key={month} className="mt-10 first:mt-8">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-neutral-200 pb-3">
              <h3 className="font-display text-xl font-semibold">
                <span className="text-emerald-700">Month {month}</span>
                <span className="text-neutral-600"> — {MONTH_NAMES[month]}</span>
              </h3>
              <div className="hidden w-56 sm:block">
                <WeekProgress
                  taskIds={monthWeeks.flatMap((w) => w.tasks.map((t) => t.id))}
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
                    style={{ animationDelay: `${i * 70}ms` }}
                    className="animate-rise group relative overflow-hidden rounded-3xl border border-neutral-200/90 bg-white p-6 shadow-[0_1px_2px_rgba(16,24,20,0.05)] transition hover:-translate-y-0.5 hover:border-emerald-600/50 hover:shadow-lg focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none"
                  >
                    <span
                      aria-hidden
                      className="font-display pointer-events-none absolute top-3 right-5 text-7xl leading-none font-semibold text-neutral-900/5 select-none"
                    >
                      {weekInMonth}
                    </span>
                    <p className="text-[11px] font-bold tracking-[0.18em] text-emerald-700 uppercase">
                      Week {w.week} · {w.tasks.length} tasks · {mins}m
                    </p>
                    <h4 className="font-display relative mt-2 text-xl font-semibold">{w.theme}</h4>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-neutral-600">{w.goal}</p>
                    <div className="mt-5">
                      <WeekProgress taskIds={w.tasks.map((t) => t.id)} />
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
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
      <section className="mt-12 grid gap-4 sm:grid-cols-3">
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
            text: "Continue with GitHub (sidebar) and every Todo / In Progress / Done moves to Supabase, so phone and laptop stay in step.",
          },
        ].map((c) => (
          <div
            key={c.title}
            className="rounded-3xl border border-neutral-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,20,0.05)]"
          >
            <c.icon className="size-5 text-emerald-700" aria-hidden />
            <h3 className="mt-3 font-semibold">{c.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">{c.text}</p>
          </div>
        ))}
      </section>

      {/* Books library */}
      <section className="mt-12">
        <div className="flex items-center gap-2.5">
          <Trophy className="size-5 text-emerald-700" aria-hidden />
          <h2 className="font-display text-2xl font-semibold">Books library</h2>
        </div>
        {(
          [
            ["tech", "Core books"],
            ["ielts", "IELTS shelf"],
            ["reference", "Reference shelf · free / digital"],
          ] as const
        ).map(([category, heading]) => {
          const group = books.filter((b) => (b.category ?? "tech") === category);
          if (group.length === 0) return null;
          return (
            <div key={category} className="mt-6">
              <h3 className="text-[11px] font-bold tracking-[0.18em] text-neutral-600 uppercase">
                {heading} · {group.length}
              </h3>
              <ul className="mt-3 divide-y divide-neutral-100 overflow-hidden rounded-3xl border border-neutral-200/90 bg-white shadow-[0_1px_2px_rgba(16,24,20,0.05)]">
                {group.map((b) => (
                  <li key={b.slug} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-4">
                    <span className="min-w-0">
                      {b.url ? (
                        <a
                          href={b.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-8 items-center gap-1 rounded-md font-medium text-neutral-900 underline-offset-2 transition hover:text-emerald-700 hover:underline focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none"
                        >
                          {b.title}
                          <ArrowUpRight className="size-3.5 shrink-0 text-emerald-600" aria-hidden />
                          <span className="sr-only">(opens in new tab)</span>
                        </a>
                      ) : (
                        <span className="font-medium">{b.title}</span>
                      )}
                      <span
                        className="block text-sm text-neutral-600 line-clamp-2"
                        title={`${b.author} · ${b.editionFound}`}
                      >
                        {b.author} · {b.editionFound}
                      </span>
                    </span>
                    {category === "tech" && (
                      <span className="flex gap-2">
                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                          {b.priority}
                        </span>
                        <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-[11px] font-medium text-neutral-600">
                          {b.buyMonth >= 9 ? "After Month 8" : `Buy Month ${b.buyMonth}`}
                        </span>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </section>
    </main>
  );
}
