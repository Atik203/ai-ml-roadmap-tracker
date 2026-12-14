"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarClock, Hourglass, Timer } from "lucide-react";
import { useTaskProgress } from "@/lib/progress";
import { useSettings } from "@/lib/settings";
import { EVENTS, STORAGE_KEYS, readJson } from "@/lib/storage-keys";
import { sumTrailingDays, type FocusLog } from "@/lib/activity";
import { addDaysStr, formatDuration, formatPrettyDate } from "@/lib/dates";
import { useClientToday } from "@/lib/today";

const DEFAULT_WEEKLY_HOURS = 22;

/**
 * Pace projection + focus time. Uses the real weekly-hours target from
 * Settings (default 22 h/week), the remaining planned minutes of open tasks,
 * and the focus log written by the task timers.
 */
export default function PaceCard({
  tasks,
}: {
  tasks: { id: string; plannedMinutes: number }[];
}) {
  const { map } = useTaskProgress();
  const { settings, ready } = useSettings();
  const [focus, setFocus] = useState<FocusLog>({});

  useEffect(() => {
    const load = () => {
      const raw = readJson<unknown>(STORAGE_KEYS.focus, {});
      setFocus(raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as FocusLog) : {});
    };
    load();
    window.addEventListener(EVENTS.focus, load);
    window.addEventListener("storage", load);
    window.addEventListener(EVENTS.progress, load);
    return () => {
      window.removeEventListener(EVENTS.focus, load);
      window.removeEventListener("storage", load);
      window.removeEventListener(EVENTS.progress, load);
    };
  }, []);

  const today = useClientToday();
  const model = useMemo(() => {
    if (!today) {
      return {
        done: 0,
        known: 0,
        open: 0,
        remainingHours: 0,
        targetHours: DEFAULT_WEEKLY_HOURS,
        weeksLeft: 0,
        finishDate: today ?? "",
        focusWeek: 0,
        focusToday: 0,
        isDefaultTarget: true,
      };
    }
    let done = 0;
    let known = 0;
    let open = 0;
    let remainingMinutes = 0;
    for (const t of tasks) {
      const s = map[t.id] ?? "todo";
      if (s === "done") done += 1;
      else if (s === "skipped") known += 1;
      else {
        open += 1;
        remainingMinutes += t.plannedMinutes;
      }
    }
    const targetHours = settings.weeklyHours ?? DEFAULT_WEEKLY_HOURS;
    const weeksLeft = remainingMinutes > 0 ? Math.max(1, Math.ceil(remainingMinutes / (targetHours * 60))) : 0;
    const finishDate = addDaysStr(today, weeksLeft * 7);
    const focusWeek = sumTrailingDays(focus, 7, today);
    const focusToday = focus[today] ?? 0;
    return {
      done,
      known,
      open,
      remainingHours: remainingMinutes / 60,
      targetHours,
      weeksLeft,
      finishDate,
      focusWeek,
      focusToday,
      isDefaultTarget: settings.weeklyHours == null,
    };
  }, [tasks, map, settings.weeklyHours, focus, today]);

  return (
    <section className="flex flex-col rounded-3xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(16,24,20,0.05)] sm:p-6">
      <div>
        <p className="text-[11px] font-bold tracking-[0.18em] text-accent uppercase">Pace</p>
        <h3 className="font-display mt-1 text-xl font-semibold text-ink">Finishing projection</h3>
      </div>

      <div className="mt-4 flex-1">
        {!ready || !today ? (
          <div className="animate-pulse space-y-2" aria-hidden="true">
            <div className="h-8 w-32 rounded bg-surface-2" />
            <div className="h-3 w-48 rounded bg-surface-2" />
          </div>
        ) : model.weeksLeft === 0 ? (
          <p className="font-display text-2xl font-semibold text-ink">Plan complete 🎉</p>
        ) : (
          <>
            <p className="font-display text-3xl leading-none font-semibold text-ink tabular-nums">
              ~{model.weeksLeft} week{model.weeksLeft === 1 ? "" : "s"} left
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink-3">
              {Math.round(model.remainingHours)} h of planned study across {model.open} open
              task{model.open === 1 ? "" : "s"}.
            </p>
          </>
        )}

        <dl className="mt-4 space-y-2.5 text-sm">
          <div className="flex items-start gap-2">
            <Hourglass className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
            <div>
              <dt className="sr-only">Weekly target</dt>
              <dd className="text-ink-2">
                <span className="font-semibold tabular-nums">{model.targetHours} h/week</span>{" "}
                <span className="text-ink-4">
                  {model.isDefaultTarget ? "roadmap default — set your own in Settings" : "your weekly target"}
                </span>
              </dd>
            </div>
          </div>
          {model.weeksLeft > 0 && (
            <div className="flex items-start gap-2">
              <CalendarClock className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
              <div>
                <dt className="sr-only">Projected finish</dt>
                <dd className="text-ink-2">
                  Projected finish{" "}
                  <span className="font-semibold">{formatPrettyDate(model.finishDate)}</span>
                </dd>
                <dd className="mt-0.5 text-xs leading-relaxed text-ink-4">
                  A pace estimate from today, not a deadline. Change your weekly target in{" "}
                  <a href="/settings" className="font-medium text-accent underline-offset-2 hover:underline">
                    Settings
                  </a>
                  .
                </dd>
              </div>
            </div>
          )}
        </dl>
      </div>

      <div className="mt-4 rounded-2xl bg-surface-2 px-3.5 py-3">
        <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-ink-4 uppercase">
          <Timer className="size-3.5" aria-hidden /> Focus logged
        </p>
        <p className="mt-1 text-sm text-ink-2">
          <span className="font-semibold tabular-nums">{formatDuration(model.focusWeek)}</span>{" "}
          in the last 7 days
          <span className="text-ink-4"> · </span>
          <span className="tabular-nums">{formatDuration(model.focusToday)}</span>{" "}
          <span className="text-ink-4">today</span>
        </p>
        <p className="mt-0.5 text-[11px] text-ink-4">
          Logged automatically by the attempt-first focus timer on task cards.
        </p>
      </div>
    </section>
  );
}
