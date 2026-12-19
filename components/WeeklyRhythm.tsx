"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  CalendarClock,
  Code,
  Cpu,
  FlaskConical,
  Languages,
  Moon,
  RotateCcw,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import { useStudyLayout } from "@/lib/use-schedule-mode";
import {
  orderedFocusWeekdays,
  slotWeekdayMap,
  weekdayLong,
  weekdayShort,
  type FocusDays,
  type ScheduleMode,
} from "@/lib/schedule";
import {
  formatRhythmMinutes,
  type RhythmSubjectId,
  type RhythmSummary,
} from "@/lib/rhythm";

type SubjectMeta = {
  icon: LucideIcon;
  chip: string;
  bar: string;
  description: string;
};

// Subject/category colours only — not status colours (those live in the status tokens).
const SUBJECT_META: Record<RhythmSubjectId, SubjectMeta> = {
  "ai-ml": {
    icon: FlaskConical,
    chip: "chip chip-emerald",
    bar: "bg-emerald-500",
    description: "Reading, theory & lab deep block — always first.",
  },
  dsa: {
    icon: Trophy,
    chip: "chip chip-rose",
    bar: "bg-rose-500",
    description: "Pattern practice + spaced re-solves.",
  },
  ielts: {
    icon: Languages,
    chip: "chip chip-cyan",
    bar: "bg-cyan-500",
    description: "Writing, Listening, Reading & Speaking.",
  },
  software: {
    icon: Code,
    chip: "chip chip-orange",
    bar: "bg-orange-500",
    description: "Engineering practice tied to the labs.",
  },
  "core-cs": {
    icon: Cpu,
    chip: "chip chip-teal",
    bar: "bg-teal-500",
    description: "Systems, databases & CS fundamentals.",
  },
};

/**
 * Home-page "Weekly rhythm" at-a-glance summary. Renders the subject days and
 * average weekly time for the active layout (defaults during SSR, then the
 * device's focus-day count, weekdays and Block/Balanced choice). Numbers come
 * from the real schedule data, so the summary cannot drift from the day plans.
 */
export default function WeeklyRhythm({
  summaries,
}: {
  summaries: Record<FocusDays, Record<ScheduleMode, RhythmSummary>>;
}) {
  const { mode, focusDays, weekShape } = useStudyLayout();
  const summary = summaries[focusDays]?.[mode] ?? summaries[5].block;
  const weekdayForSlot = slotWeekdayMap(weekShape);

  const segments = [
    ...summary.subjects.map((subject) => ({
      key: subject.id,
      label: subject.label,
      minutes: subject.weeklyMinutes,
      bar: SUBJECT_META[subject.id].bar,
    })),
    {
      key: "review",
      label: "Review & month gate",
      minutes: summary.reviewMinutes,
      bar: "bg-neutral-400",
    },
  ];
  const totalForBar = Math.max(1, summary.totalMinutes);
  const barLabel = `Weekly planned time split: ${segments
    .filter((segment) => segment.minutes > 0)
    .map((segment) => `${segment.label} about ${formatRhythmMinutes(segment.minutes)}`)
    .join(", ")}.`;

  const focusLabel = orderedFocusWeekdays(weekShape).map(weekdayShort).join(" · ");
  const restWeekdays: number[] = [];
  for (let slot = focusDays + 2; slot <= 7; slot += 1) {
    restWeekdays.push(weekdayForSlot[slot] ?? slot);
  }
  const gateWeekday = weekdayForSlot[focusDays] ?? focusDays;

  return (
    <section id="rhythm" aria-labelledby="rhythm-heading" className="mt-8 scroll-mt-24">
      <div className="rounded-[26px] border border-line bg-surface/60 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-bold tracking-[0.18em] text-accent uppercase">
              How the week works
            </p>
            <h2
              id="rhythm-heading"
              className="font-display mt-1 text-2xl font-semibold text-ink"
            >
              The weekly rhythm
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink-3">
              {focusDays} focus days a week
              {" · "}~{Math.round(summary.totalMinutes / 60)}h/week
              {" · "}same {summary.tasksCount.toLocaleString("en-US")} tasks, just grouped
              differently.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <span className="chip chip-emerald">
              {mode === "block" ? "Block week" : "Balanced week"}
            </span>
            <Link
              href="/settings#study-week"
              title="Change your study days and focus-day count in Settings"
              className="inline-flex min-h-9 items-center gap-1 rounded-full border border-line-2 bg-surface px-3 text-xs font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              Change days <ArrowUpRight className="size-3.5" aria-hidden />
            </Link>
          </div>
        </div>

        <div className="mt-4">
          <div
            className="flex h-2.5 w-full overflow-hidden rounded-full bg-surface-2"
            role="img"
            aria-label={barLabel}
          >
            {segments
              .filter((segment) => segment.minutes > 0)
              .map((segment) => (
                <span
                  key={segment.key}
                  className={segment.bar}
                  style={{ width: `${(segment.minutes / totalForBar) * 100}%` }}
                />
              ))}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-4">
            <span>
              <strong className="font-semibold text-ink-2">
                ~{formatRhythmMinutes(summary.totalMinutes)} / week
              </strong>{" "}
              planned across subjects + review
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-neutral-400" aria-hidden /> Review &amp;
              month gate
            </span>
          </div>
        </div>

        <ul
          aria-label="Subjects each week"
          className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
        >
          {summary.subjects.map((subject) => {
            const meta = SUBJECT_META[subject.id];
            const Icon = meta.icon;
            const dayNames =
              mode === "block"
                ? subject.days.map((slot) => weekdayShort(weekdayForSlot[slot] ?? slot))
                : subject.days.map((slot) => weekdayShort(slot));
            return (
              <li
                key={subject.id}
                className="flex flex-col rounded-2xl border border-line bg-surface p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                  <span className={`${meta.chip} gap-1`}>
                    <Icon className="size-3.5" aria-hidden /> {subject.label}
                  </span>
                  <span className="text-xs font-semibold whitespace-nowrap text-ink-2 tabular-nums">
                    ~{formatRhythmMinutes(subject.weeklyMinutes)}
                    <span className="font-normal text-ink-4"> / wk</span>
                  </span>
                </div>
                <p className="mt-2.5 flex items-center gap-1.5 text-sm font-semibold text-ink">
                  <CalendarClock className="size-3.5 shrink-0 text-ink-4" aria-hidden />
                  {dayNames.length > 0 ? dayNames.join(" · ") : "Flexible"}
                </p>
                <p className="mt-1 hidden text-xs leading-relaxed text-ink-3 sm:block">
                  {meta.description}
                </p>
              </li>
            );
          })}
        </ul>

        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl border border-dashed border-line-2 bg-surface-2 px-3.5 py-2.5 text-xs text-ink-3">
          <span className="inline-flex items-center gap-1.5">
            <RotateCcw className="size-3.5 shrink-0 text-ink-4" aria-hidden />
            <span>
              <strong className="font-semibold text-ink-2">
                {weekdayLong(weekShape.reviewWeekday)}:
              </strong>{" "}
              Review on normal weeks, rest on deload weeks
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Moon className="size-3.5 shrink-0 text-ink-4" aria-hidden />
            <span>
              <strong className="font-semibold text-ink-2">Rest:</strong>{" "}
              {restWeekdays.length > 0 ? restWeekdays.map(weekdayLong).join(", ") : "None"}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CalendarClock className="size-3.5 shrink-0 text-ink-4" aria-hidden />
            <span>
              <strong className="font-semibold text-ink-2">Month gate:</strong>{" "}
              {weekdayLong(gateWeekday)} of deload weeks
            </span>
          </span>
          <span className="text-ink-4">
            Focus: {focusLabel}
          </span>
        </div>
      </div>
    </section>
  );
}
