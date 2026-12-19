"use client";

import { Fragment, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, CalendarClock, CloudUpload } from "lucide-react";
import { useSettings } from "@/lib/settings";
import { useCurriculumGlance } from "@/lib/curriculum-glance-prefs";
import {
  EVIDENCE_RUNGS,
  MONTH_SHORT_NAMES,
  OVERVIEW_COPY,
  PROCESS_LABELS,
  START_DATE_HREF,
  TRACK_LABELS,
} from "@/lib/terminology";

const PROCESS_ICONS = [CalendarClock, BookOpen, CloudUpload] as const;

/**
 * Home-page primer: the eight-month journey, the five parallel tracks and the
 * evidence ladder. Vocabulary lives in lib/terminology.ts (client-safe); the
 * band never reads content JSON. It hides itself for returning learners once a
 * start date exists, unless the learner has explicitly set the toggle.
 */
export default function CurriculumAtGlance() {
  const { settings, ready } = useSettings();
  const { collapsed, setCollapsed, explicit } = useCurriculumGlance();

  useEffect(() => {
    if (ready && !explicit && !!settings.startDate) {
      setCollapsed(true);
    }
  }, [ready, explicit, settings.startDate, setCollapsed]);

  const journey = Object.entries(MONTH_SHORT_NAMES)
    .map(([month, name]) => `M${month} ${name}`)
    .join(" → ");

  return (
    <section
      id="curriculum-glance"
      aria-labelledby="curriculum-glance-heading"
      className="mt-8 scroll-mt-24"
    >
      <div className="rounded-[26px] border border-line bg-surface/60 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-bold tracking-[0.18em] text-accent uppercase">
              {OVERVIEW_COPY.eyebrow}
            </p>
            <h2
              id="curriculum-glance-heading"
              className="font-display mt-1 text-2xl font-semibold text-ink"
            >
              {OVERVIEW_COPY.heading}
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink-3">
              {OVERVIEW_COPY.subtitle}
            </p>
          </div>
          <button
            type="button"
            aria-expanded={!collapsed}
            aria-controls="curriculum-glance-body"
            onClick={() => setCollapsed(!collapsed)}
            className="no-print inline-flex min-h-9 items-center rounded-full border border-line-2 bg-surface px-3 text-xs font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
          >
            {collapsed ? OVERVIEW_COPY.toggleCollapsed : OVERVIEW_COPY.toggleExpanded}
          </button>
        </div>

        <div id="curriculum-glance-body" hidden={collapsed}>
          <p
            aria-label="Eight-month journey"
            className="mt-4 rounded-2xl border border-line bg-surface px-3.5 py-3 text-sm leading-relaxed font-semibold text-ink-2"
          >
            {journey}
          </p>

          <div className="mt-5">
            <h3 className="font-display text-base font-semibold text-ink">
              {OVERVIEW_COPY.legendHeading}
            </h3>
            <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5">
              {TRACK_LABELS.map((label) => (
                <li key={label} className="inline-flex items-start gap-2 text-sm text-ink-2">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
                  {label}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs leading-relaxed text-ink-4">{OVERVIEW_COPY.legendNote}</p>
          </div>

          <div className="mt-5">
            <h3 className="font-display text-base font-semibold text-ink">
              {OVERVIEW_COPY.ladderHeading}
            </h3>
            <ol className="mt-2 flex flex-col gap-2 lg:flex-row lg:items-center">
              {EVIDENCE_RUNGS.map((rung, i) => (
                <Fragment key={rung.href}>
                  <li className="min-w-0 flex-1">
                    <Link
                      href={rung.href}
                      className="flex h-full min-h-11 flex-col justify-center rounded-2xl border border-line bg-surface p-3.5 text-sm leading-relaxed text-ink-2 transition hover:border-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
                    >
                      {rung.text}
                    </Link>
                  </li>
                  {i < EVIDENCE_RUNGS.length - 1 && (
                    <li aria-hidden className="flex shrink-0 justify-center py-0.5 lg:px-1">
                      <ArrowRight className="size-4 rotate-90 text-accent lg:rotate-0" />
                    </li>
                  )}
                </Fragment>
              ))}
            </ol>
          </div>

          {ready && !settings.startDate && (
            <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-line-2 bg-surface-2 px-3.5 py-3">
              <p className="min-w-0 flex-1 text-sm leading-relaxed text-ink-2">
                {OVERVIEW_COPY.ctaLead}
              </p>
              <Link
                href={START_DATE_HREF}
                className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-emerald-700 px-4 text-sm font-semibold whitespace-nowrap text-white transition hover:bg-emerald-800 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
              >
                {OVERVIEW_COPY.ctaLabel} <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          )}

          <ol
            aria-label="How the plan works"
            className="mt-5 flex flex-wrap items-center gap-2"
          >
            {PROCESS_LABELS.map((label, i) => {
              const Icon = PROCESS_ICONS[i];
              return (
                <Fragment key={label}>
                  {i > 0 && (
                    <li aria-hidden className="shrink-0">
                      <ArrowRight className="size-4 text-ink-4" />
                    </li>
                  )}
                  <li className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-xs font-semibold text-ink-2">
                    <Icon className="size-4 text-accent" aria-hidden /> {label}
                  </li>
                </Fragment>
              );
            })}
          </ol>

          <p className="mt-3 text-xs leading-relaxed text-ink-4">{OVERVIEW_COPY.footer}</p>
        </div>
      </div>
    </section>
  );
}
