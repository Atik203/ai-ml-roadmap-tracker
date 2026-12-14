import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ArrowLeft,
  ArrowRight,
  Beaker,
  Flag,
  Lightbulb,
  PackageCheck,
} from "lucide-react";
import DayOverviewCard from "@/components/DayOverviewCard";
import { DayRing, WeekRing } from "@/components/ProgressRing";
import TaskCard from "@/components/TaskCard";
import WeekProgress from "@/components/WeekProgress";
import {
  MONTH_NAMES,
  getAvailableWeeks,
  getWeek,
  tasksByDay,
} from "@/lib/content";

export function generateStaticParams() {
  return getAvailableWeeks().map((w) => ({ week: String(w.week) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ week: string }>;
}): Promise<Metadata> {
  const { week: weekParam } = await params;
  const week = Number(weekParam);
  try {
    const data = getWeek(week);
    return { title: `Week ${week}: ${data.theme}` };
  } catch {
    return { title: "Week not found" };
  }
}

export default async function WeekPage({
  params,
}: {
  params: Promise<{ week: string }>;
}) {
  const { week: weekParam } = await params;
  const week = Number(weekParam);
  if (!Number.isInteger(week) || week < 1 || week > 32) notFound();
  let data;
  try {
    data = getWeek(week);
  } catch {
    notFound();
  }
  const totalMins = data.tasks.reduce((n, t) => n + t.plannedMinutes, 0);
  const maxWeek = getAvailableWeeks().at(-1)?.week ?? week;
  const weekInMonth = ((week - 1) % 4) + 1;
  const isDeload = week % 4 === 0;

  return (
    <main id="main-content" className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:underline focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none"
      >
        <ArrowLeft className="size-4" aria-hidden /> Dashboard
      </Link>

      <header className="animate-rise mt-5">
        <div className="flex items-start justify-between gap-6">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-neutral-600">
              Dashboard <span aria-hidden>/</span> Month {data.month} · {MONTH_NAMES[data.month]}{" "}
              <span aria-hidden>/</span>{" "}
              <span className="font-semibold text-neutral-700">Week {week}</span>
            </p>
            <p className="mt-3 text-[11px] font-bold tracking-[0.22em] text-emerald-700 uppercase">
              Week {week} · Month {data.month} — {MONTH_NAMES[data.month]} (week {weekInMonth} of month)
            </p>
            <h1 className="font-display mt-2 text-3xl leading-tight font-semibold text-balance sm:text-4xl">
              {data.theme}
            </h1>
            <p className="mt-3 max-w-3xl leading-relaxed text-neutral-600">{data.goal}</p>
            <div className="mt-5 flex flex-wrap items-center gap-2 text-xs font-medium text-neutral-600">
              <span className="rounded-full bg-white px-3 py-1.5 ring-1 ring-neutral-200 tabular-nums">
                {data.tasks.length} tasks
              </span>
              <span className="rounded-full bg-white px-3 py-1.5 ring-1 ring-neutral-200 tabular-nums">
                {totalMins}m planned
              </span>
              {isDeload && (
                <span className="rounded-full bg-lime-100 px-3 py-1.5 font-semibold text-lime-900 ring-1 ring-lime-300">
                  Deload week · gate on Day 5
                </span>
              )}
            </div>
          </div>
          <div className="hidden shrink-0 pt-1 sm:block">
            <WeekRing taskIds={data.tasks.map((t) => t.id)} />
          </div>
        </div>
        <div className="mt-5 w-full sm:hidden">
          <WeekProgress taskIds={data.tasks.map((t) => t.id)} />
        </div>
      </header>

      {/* Week at a glance */}
      <div className="animate-rise mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7" style={{ animationDelay: "60ms" }}>
        {[1, 2, 3, 4, 5, 6, 7].map((day) => {
          const tasks = tasksByDay(data, day);
          if (tasks.length === 0) return null;
          const label =
            day === 6 ? "Review" : day === 7 ? "Rest" : isDeload && day === 5 ? "Month gate" : `Focus day ${day}`;
          return (
            <DayOverviewCard
              key={day}
              day={day}
              label={label}
              minutes={tasks.reduce((n, t) => n + t.plannedMinutes, 0)}
              taskIds={tasks.map((t) => t.id)}
            />
          );
        })}
      </div>

      <div className="animate-rise mt-8 grid gap-3 md:grid-cols-2" style={{ animationDelay: "80ms" }}>
        {data.keyModel && (
          <div className="flex gap-3 rounded-2xl border border-neutral-200/90 bg-white p-4">
            <Lightbulb className="mt-0.5 size-5 shrink-0 text-amber-600" aria-hidden />
            <p className="text-sm leading-relaxed text-neutral-700">
              <span className="font-semibold text-neutral-900">Key model. </span>
              {data.keyModel}
            </p>
          </div>
        )}
        {data.artifact && (
          <div className="flex gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
            <PackageCheck className="mt-0.5 size-5 shrink-0 text-emerald-700" aria-hidden />
            <p className="text-sm leading-relaxed text-neutral-700">
              <span className="font-semibold text-neutral-900">Week artifact. </span>
              {data.artifact}
            </p>
          </div>
        )}
        {data.labSetup && (
          <div className="flex gap-3 rounded-2xl border border-neutral-200/90 bg-white p-4 md:col-span-2">
            <Beaker className="mt-0.5 size-5 shrink-0 text-emerald-700" aria-hidden />
            <p className="text-sm leading-relaxed text-neutral-700">
              <span className="font-semibold text-neutral-900">Lab setup. </span>
              {data.labSetup}
              {data.labBaseline && (
                <>
                  {" "}
                  <span className="font-semibold text-neutral-900">Baseline:</span> {data.labBaseline}
                </>
              )}
              {data.labMetric && (
                <>
                  {" "}
                  <span className="font-semibold text-neutral-900">Metric:</span> {data.labMetric}
                </>
              )}
            </p>
          </div>
        )}
      </div>

      {/* Sticky day navigator */}
      <nav
        aria-label="Days of this week"
        className="sticky top-[69px] z-30 -mx-4 mt-8 overflow-x-auto border-y border-neutral-200/80 bg-[#f6f4ee]/90 px-4 py-2.5 backdrop-blur [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:top-0"
      >
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5, 6, 7].map((day) => {
            const tasks = tasksByDay(data, day);
            if (tasks.length === 0) return null;
            const label = day === 6 ? "Review" : day === 7 ? "Rest" : isDeload && day === 5 ? "Gate" : `Day ${day}`;
            return (
              <a
                key={day}
                href={`#day-${day}`}
                className="inline-flex min-h-11 shrink-0 items-center rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-neutral-700 ring-1 ring-neutral-200 transition hover:ring-emerald-600 hover:text-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none"
              >
                {label} · {tasks.reduce((n, t) => n + t.plannedMinutes, 0)}m
              </a>
            );
          })}
        </div>
      </nav>

      {[1, 2, 3, 4, 5, 6, 7].map((day) => {
        const tasks = tasksByDay(data, day);
        if (tasks.length === 0) return null;
        const mins = tasks.reduce((n, t) => n + t.plannedMinutes, 0);
        const label =
          day === 6 ? "Review" : day === 7 ? "Rest" : isDeload && day === 5 ? "Month gate" : `Focus day ${day}`;
        return (
          <section key={day} id={`day-${day}`} className="mt-10 scroll-mt-36">
            <div className="flex gap-4 sm:gap-5">
              <div className="hidden flex-col items-center sm:flex" aria-hidden>
                <span
                  className={`font-display grid size-11 shrink-0 place-items-center rounded-full text-lg font-semibold ${
                    day === 7
                      ? "bg-neutral-200 text-neutral-500"
                      : "bg-[#0b130f] text-emerald-300"
                  }`}
                >
                  {day}
                </span>
                <span className="mt-2 w-px flex-1 bg-neutral-300/70" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="font-display flex flex-wrap items-center justify-between gap-2 text-xl font-semibold">
                  <span>
                    Day {day} <span className="text-neutral-600">— {label}</span>
                  </span>
                  <span className="flex items-center gap-2.5">
                    {day !== 7 && <DayRing taskIds={tasks.map((t) => t.id)} />}
                    <span className="font-sans text-sm font-normal text-neutral-600 tabular-nums">{mins}m planned</span>
                  </span>
                </h2>
                <div className="mt-4 grid gap-3">
                  {tasks.map((t) => (
                    <TaskCard key={t.id} task={t} />
                  ))}
                </div>
              </div>
            </div>
          </section>
        );
      })}

      {data.interviewFocus && data.interviewFocus.length > 0 && (
        <section className="mt-14 rounded-3xl bg-[#0b130f] p-6 text-white sm:p-8" style={{ animationDelay: "120ms" }}>
          <h2 className="font-display flex items-center gap-2.5 text-xl font-semibold">
            <Flag className="size-5 text-emerald-400" aria-hidden /> Interview focus
          </h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {data.interviewFocus.map((s, i) => (
              <li key={i} className="rounded-2xl bg-white/5 px-4 py-3 text-sm leading-relaxed text-white/80 ring-1 ring-white/10">
                {typeof s === "string" ? (
                  s
                ) : (
                  <>
                    <span className="font-semibold text-emerald-300">{s.label}:</span> {s.text}
                  </>
                )}
              </li>
            ))}
          </ul>
          {data.minimumViableWeek && (
            <p className="mt-5 border-t border-white/10 pt-4 text-sm text-white/50">{data.minimumViableWeek}</p>
          )}
        </section>
      )}

      <nav className="mt-10 flex items-center justify-between text-sm" aria-label="Week navigation">
        {week > 1 ? (
          <Link
            className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 font-semibold text-emerald-700 hover:underline focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none"
            href={`/week/${week - 1}`}
          >
            <ArrowLeft className="size-4" aria-hidden /> Week {week - 1}
          </Link>
        ) : (
          <span />
        )}
        {week < maxWeek ? (
          <Link
            className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 font-semibold text-emerald-700 hover:underline focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none"
            href={`/week/${week + 1}`}
          >
            Week {week + 1} <ArrowRight className="size-4" aria-hidden />
          </Link>
        ) : (
          <span className="text-neutral-600">
            {data.month < 8 ? "Next month deepens next →" : "Roadmap complete"}
          </span>
        )}
      </nav>
    </main>
  );
}
