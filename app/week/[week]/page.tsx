import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, Flag } from "lucide-react";
import { WeekRing } from "@/components/ProgressRing";
import ViewControls from "@/components/ViewControls";
import ScheduleModeBadge from "@/components/ScheduleModeBadge";
import WeekPlan, { type PlanDay, type PlanSchedule } from "@/components/WeekPlan";
import CheckpointQuiz from "@/components/CheckpointQuiz";
import WeeklyReview from "@/components/WeeklyReview";
import WeekProgress from "@/components/WeekProgress";
import { MONTH_NAMES, getAvailableWeeks, getBlockSchedule, getWeek } from "@/lib/content";
import {
  FOCUS_DAY_OPTIONS,
  scheduleWeek,
  type FocusDays,
  type ScheduledWeek,
} from "@/lib/schedule";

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

  const scheduleBlocks = Object.fromEntries(
    FOCUS_DAY_OPTIONS.map((focusDays) => [focusDays, getBlockSchedule(focusDays)]),
  ) as Record<FocusDays, ReturnType<typeof getBlockSchedule>>;
  const toPlan = (scheduled: ScheduledWeek): PlanDay[] =>
    scheduled.days.map((day) => ({
      day: day.day,
      label: day.label,
      compactLabel: day.compactLabel,
      minutes: day.minutes,
      taskIds: day.tasks.map((t) => t.id),
    }));
  const schedules = Object.fromEntries(
    FOCUS_DAY_OPTIONS.map((focusDays) => {
      const block = scheduleBlocks[focusDays];
      const perMode: PlanSchedule = {
        balanced: toPlan(scheduleWeek(data, "balanced", block, focusDays)),
        block: toPlan(scheduleWeek(data, "block", block, focusDays)),
      };
      return [focusDays, perMode];
    }),
  ) as Record<FocusDays, PlanSchedule>;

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
              Month {data.month} · {MONTH_NAMES[data.month]}{" "}
              <span aria-hidden>/</span>{" "}
              <span className="font-semibold text-ink-3">Week {week}</span>
            </p>
            <p className="mt-3 text-[11px] font-bold tracking-[0.22em] text-accent uppercase">
              Week {week} · Month {data.month} — {MONTH_NAMES[data.month]} (week {weekInMonth} of month)
            </p>
            <h1 className="font-display mt-2 text-3xl leading-tight font-semibold text-balance text-ink sm:text-4xl">
              {data.theme}
            </h1>
            <p className="mt-3 line-clamp-2 max-w-3xl leading-relaxed text-ink-3">{data.goal}</p>
            <div className="mt-5 flex flex-wrap items-center gap-2 text-xs font-medium">
              <span className="chip chip-neutral">{data.tasks.length} tasks</span>
              <span className="chip chip-neutral">{totalMins}m planned</span>
              {isDeload && <span className="chip chip-lime">Deload week · gate on your last focus day</span>}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
              <ViewControls />
              <ScheduleModeBadge />
              <details className="text-xs leading-relaxed text-ink-4">
                <summary className="min-h-9 cursor-pointer font-semibold text-ink-3 underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none">
                  How statuses work
                </summary>
                <p className="mt-1 max-w-md">
                  Done asks for a logged attempt + verification · Known skips with evidence ·
                  both count separately.
                </p>
              </details>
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

      <WeekPlan
        week={week}
        tasks={data.tasks}
        schedules={schedules}
        keyModel={data.keyModel}
        artifact={data.artifact}
        labSetup={data.labSetup}
        labBaseline={data.labBaseline}
        labMetric={data.labMetric}
      />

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
