"use client";

import Link from "next/link";
import { ArrowRight, CalendarClock } from "lucide-react";
import { useSettings } from "@/lib/settings";
import { useTodayPosition } from "@/lib/today";

type Stat = { value: string; label: string };

/**
 * Home hero. Before a start date is set it is the full marketing hero; once a
 * learner has started it collapses to a slim status band so Today's plan is
 * the first thing on the page.
 */
export default function HomeHero({
  stats,
  weeksLabel,
  themes,
}: {
  stats: Stat[];
  weeksLabel: string;
  themes: Record<number, string>;
}) {
  const { settings, ready } = useSettings();
  const pos = useTodayPosition();
  const started = ready && !!settings.startDate;

  return (
    <section className="animate-rise bg-grid-dark relative overflow-hidden rounded-[28px] bg-[#0b130f] px-6 py-6 text-[#f3efe4] sm:px-10 sm:py-8">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 -right-32 size-96 rounded-full bg-emerald-500/15 blur-3xl"
      />
      <div className="relative flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <div className="min-w-0">
          <p className="text-[11px] font-bold tracking-[0.22em] text-emerald-300 uppercase">
            {started && pos.started && pos.week
              ? `Week ${pos.week} · Day ${pos.day ?? 1}${themes[pos.week] ? ` · ${themes[pos.week]}` : ""}`
              : weeksLabel}
          </p>
          <h1 className="font-display mt-2 max-w-2xl text-2xl leading-tight font-semibold text-balance sm:text-3xl">
            {started
              ? "Pick up where you left off."
              : "Know where you stand. Then move, day by day."}
          </h1>
          <p className="mt-1.5 hidden max-w-2xl text-sm leading-relaxed text-white/60 sm:block">
            {started
              ? "Your today list, momentum and catch-up plan are right below."
              : "Every roadmap item broken into timed daily tasks — theory, exact book sections, labs, DSA and IELTS."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {started && pos.started && pos.week ? (
            <>
              <Link
                href={pos.href ?? `/week/${pos.week}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-emerald-500 px-5 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-400 focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none"
              >
                Continue today <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link
                href={`/week/${pos.week}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 px-5 text-sm font-medium text-white/80 transition hover:border-white/40 hover:text-white focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none"
              >
                Open week {pos.week}
              </Link>
            </>
          ) : (
            <>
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
            </>
          )}
        </div>
      </div>
      {started && pos.hasStart && !pos.started && pos.planStart && (
        <p className="relative mt-3 flex items-center gap-1.5 text-xs text-white/60">
          <CalendarClock className="size-3.5" aria-hidden /> Your first focus day is{" "}
          {pos.planStart}. Preview Week 1 meanwhile.
        </p>
      )}
      <dl className="relative mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-white/10 ring-1 ring-white/10 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-white/[0.04] px-4 py-3">
            <dt className="mt-0.5 block text-[11px] font-medium tracking-wide text-white/65 uppercase">
              {s.label}
            </dt>
            <dd className="font-display text-xl font-semibold tabular-nums">{s.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
