import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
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
import { WeekRing } from "@/components/ProgressRing";
import TaskCard from "@/components/TaskCard";
import TaskShell from "@/components/TaskShell";
import ViewControls from "@/components/ViewControls";
import { WeekDayNav, DayTodayBadge, type DayNavItem } from "@/components/WeekDayNav";
import CheckpointQuiz from "@/components/CheckpointQuiz";
import WeeklyReview from "@/components/WeeklyReview";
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
    const description = `Week ${week} of 32 (Month ${data.month} · ${MONTH_NAMES[data.month]}): ${data.goal}`.slice(0, 200);
    const title = `Week ${week}: ${data.theme}`;
    return {
      title,
      description,
      alternates: { canonical: `/week/${week}` },
      openGraph: { title, description, type: "article", url: `/week/${week}` },
      twitter: { card: "summary_large_image", title, description },
    };
  } catch {
    return { title: "Week not found" };
  }
}

function dayLabelFor(week: number, day: number, compact = false): string {
  if (day === 6) return "Review";
  if (day === 7) return "Rest";
  if (week % 4 === 0 && day === 5) return compact ? "Gate" : "Month gate";
  return compact ? `Day ${day}` : `Focus day ${day}`;
}

export default async function WeekPage({
  params,
}: {
  params: Promise<{ week: string }>;
}) {
  const { week: weekParam } = await params;
  if (!/^\d{1,2}$/.test(weekParam)) notFound();
  const week = Number(weekParam);
  if (week < 1 || week > 32) notFound();
  if (weekParam !== String(week)) permanentRedirect(`/week/${week}`);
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
  const requiredIds = (tasks: typeof data.tasks) =>
    tasks.filter((t) => t.type !== "rest" && !t.optional).map((t) => t.id);
  const requiredWeekIds = requiredIds(data.tasks);
  const labelForDay = (day: number, tasks: typeof data.tasks) => {
    if (tasks.length > 0 && tasks.every((t) => t.type === "rest")) return "Rest";
    return dayLabelFor(week, day);
  };

  const navDays: DayNavItem[] = [];
  for (let day = 1; day <= 7; day += 1) {
    const tasks = tasksByDay(data, day);
    if (tasks.length === 0) continue;
    navDays.push({
      day,
      label:
        tasks.length > 0 && tasks.every((t) => t.type === "rest")
          ? "Rest"
          : dayLabelFor(week, day, true),
      minutes: tasks.reduce((n, t) => n + t.plannedMinutes, 0),
      taskIds: requiredIds(tasks),
    });
  }

  const taskCheckpoints = data.tasks
    .filter((t) => Array.isArray(t.checkpoint) && t.checkpoint.length > 0)
    .map((t) => ({ taskId: t.id, title: t.title, items: t.checkpoint ?? [] }));

  return (
    <main id="main-content" className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <Link
        href="/"
        className="no-print inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-accent hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
      >
        <ArrowLeft className="size-4" aria-hidden /> Dashboard
      </Link>

      <header className="animate-rise mt-2">
        <div className="flex items-start justify-between gap-6">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-ink-4">
              Dashboard <span aria-hidden>/</span> Month {data.month} · {MONTH_NAMES[data.month]}{" "}
              <span aria-hidden>/</span>{" "}
              <span className="font-semibold text-ink-3">Week {week}</span>
            </p>
            <p className="mt-3 text-[11px] font-bold tracking-[0.22em] text-accent uppercase">
              Week {week} · Month {data.month} — {MONTH_NAMES[data.month]} (week {weekInMonth} of month)
            </p>
            <h1 className="font-display mt-2 text-3xl leading-tight font-semibold text-balance text-ink sm:text-4xl">
              {data.theme}
            </h1>
            <p className="mt-3 max-w-3xl leading-relaxed text-ink-3">{data.goal}</p>
            <div className="mt-5 flex flex-wrap items-center gap-2 text-xs font-medium">
              <span className="chip chip-neutral">{data.tasks.length} tasks</span>
              <span className="chip chip-neutral">{totalMins}m planned</span>
              {isDeload && <span className="chip chip-lime">Deload week · gate on Day 5</span>}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
              <ViewControls />
              <p className="text-xs leading-relaxed text-ink-4">
                Done asks for a logged attempt + verification · Known skips with evidence · both
                count separately.
              </p>
            </div>
          </div>
          <div className="hidden shrink-0 pt-1 sm:block">
            <WeekRing taskIds={requiredWeekIds} />
          </div>
        </div>
        <div className="mt-5 w-full sm:hidden">
          <WeekProgress taskIds={requiredWeekIds} />
        </div>
      </header>

      {/* Week at a glance */}
      <div className="animate-rise mt-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-xl font-semibold text-ink">Week at a glance</h2>
          <p className="text-xs text-ink-4">
            Ring = required tasks complete · bar = planned time by task type
          </p>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4" style={{ animationDelay: "60ms" }}>
          {[1, 2, 3, 4, 5, 6, 7].map((day) => {
            const tasks = tasksByDay(data, day);
            if (tasks.length === 0) return null;
            return (
              <DayOverviewCard
                key={day}
                week={week}
                day={day}
                label={labelForDay(day, tasks)}
                minutes={tasks.reduce((n, t) => n + t.plannedMinutes, 0)}
                tasks={tasks.map((t) => ({
                  id: t.id,
                  title: t.title,
                  type: t.type,
                  plannedMinutes: t.plannedMinutes,
                  optional: t.optional === true,
                  order: t.order,
                }))}
              />
            );
          })}
        </div>
      </div>

      <div className="animate-rise mt-8 grid gap-3 md:grid-cols-2" style={{ animationDelay: "80ms" }}>
        {data.keyModel && (
          <div className="flex gap-3 rounded-2xl border border-line bg-surface p-4">
            <Lightbulb className="mt-0.5 size-5 shrink-0 text-warn" aria-hidden />
            <p className="text-sm leading-relaxed text-ink-2">
              <span className="font-semibold text-ink">Key model. </span>
              {data.keyModel}
            </p>
          </div>
        )}
        {data.artifact && (
          <div className="flex gap-3 rounded-2xl border border-accent-line bg-accent-soft p-4">
            <PackageCheck className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
            <p className="text-sm leading-relaxed text-ink-2">
              <span className="font-semibold text-ink">Week artifact. </span>
              {data.artifact}
            </p>
          </div>
        )}
        {data.labSetup && (
          <div className="flex gap-3 rounded-2xl border border-line bg-surface p-4 md:col-span-2">
            <Beaker className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
            <p className="text-sm leading-relaxed text-ink-2">
              <span className="font-semibold text-ink">Lab setup. </span>
              {data.labSetup}
              {data.labBaseline && (
                <>
                  {" "}
                  <span className="font-semibold text-ink">Baseline:</span> {data.labBaseline}
                </>
              )}
              {data.labMetric && (
                <>
                  {" "}
                  <span className="font-semibold text-ink">Metric:</span> {data.labMetric}
                </>
              )}
            </p>
          </div>
        )}
      </div>

      {/* Sticky day navigator with today highlight */}
      <WeekDayNav week={week} days={navDays} />

      {[1, 2, 3, 4, 5, 6, 7].map((day) => {
        const tasks = tasksByDay(data, day);
        if (tasks.length === 0) return null;
        const mins = tasks.reduce((n, t) => n + t.plannedMinutes, 0);
        const dayLabel = labelForDay(day, tasks);
        return (
          <section key={day} id={`day-${day}`} className="day-section mt-10 scroll-mt-36">
            <div className="flex gap-4 sm:gap-5">
              <div className="hidden flex-col items-center sm:flex" aria-hidden>
                <span
                  className={`font-display grid size-11 shrink-0 place-items-center rounded-full text-lg font-semibold ${
                    dayLabel === "Rest" ? "bg-surface-3 text-ink-3" : "bg-[#0b130f] text-emerald-300"
                  }`}
                >
                  {day}
                </span>
                <span className="mt-2 w-px flex-1 bg-line" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="font-display flex flex-wrap items-center justify-between gap-2 text-xl font-semibold text-ink">
                  <span className="flex flex-wrap items-center gap-2">
                    Day {day} <span className="text-ink-3">— {dayLabel}</span>
                    <DayTodayBadge week={week} day={day} />
                  </span>
                  <span className="font-sans text-sm font-normal text-ink-4 tabular-nums">{mins}m planned</span>
                </h2>
                <div className="mt-4 grid gap-3">
                  {tasks.map((t) => (
                    <TaskShell key={t.id} taskId={t.id}>
                      <TaskCard task={t} />
                    </TaskShell>
                  ))}
                </div>
              </div>
            </div>
          </section>
        );
      })}

      {data.interviewFocus && data.interviewFocus.length > 0 && (
        <section className="bg-grid-dark mt-14 rounded-3xl bg-[#0b130f] p-6 text-white sm:p-8">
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
            <p className="mt-5 border-t border-white/10 pt-4 text-sm text-white/60">
              <span className="font-semibold text-white/85">Minimum viable week: </span>
              {data.minimumViableWeek}
            </p>
          )}
        </section>
      )}

      <CheckpointQuiz
        week={week}
        questions={data.checkpointQuestions ?? []}
        taskCheckpoints={taskCheckpoints}
      />

      <WeeklyReview week={week} />

      <nav className="no-print mt-10 flex items-center justify-between text-sm" aria-label="Week navigation">
        {week > 1 ? (
          <Link
            className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 font-semibold text-accent hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            href={`/week/${week - 1}`}
          >
            <ArrowLeft className="size-4" aria-hidden /> Week {week - 1}
          </Link>
        ) : (
          <span />
        )}
        {week < maxWeek ? (
          <Link
            className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 font-semibold text-accent hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            href={`/week/${week + 1}`}
          >
            Week {week + 1} <ArrowRight className="size-4" aria-hidden />
          </Link>
        ) : (
          <span className="text-ink-3">Roadmap complete</span>
        )}
      </nav>
    </main>
  );
}
