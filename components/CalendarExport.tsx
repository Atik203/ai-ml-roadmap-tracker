"use client";

import { useState } from "react";
import { CalendarPlus } from "lucide-react";
import { toast } from "sonner";
import { useSettings } from "@/lib/settings";
import { useScheduleMode } from "@/lib/use-schedule-mode";
import { useTodayPosition } from "@/lib/today";
import { addDaysStr, parseYmd, weekStartOfYmd } from "@/lib/dates";
import {
  compareScheduledTasks,
  layoutIndex,
  normalizeWeekStart,
  slotWeekdayMap,
  weekdaySerialIndex,
  type WeekShape,
} from "@/lib/schedule";
import { buildScheduleIcs, type CalendarDay } from "@/lib/ics";
import type { SearchIndex } from "@/lib/search-types";

/**
 * Downloads the plan as an .ics calendar (all-day events, one per study
 * day, with that day's task list in the notes). Dates follow the start date
 * and the learner's chosen focus weekdays.
 */
export default function CalendarExport() {
  const { settings, ready } = useSettings();
  const { mode } = useScheduleMode();
  const pos = useTodayPosition();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function exportIcs() {
    setMsg(null);
    setError(null);
    if (!ready) return;
    if (!settings.startDate || !parseYmd(settings.startDate)) {
      setError("Set a valid start date above first — the calendar is built from it.");
      toast.error("Set a start date first", { description: "The calendar is built from your start date in Settings." });
      return;
    }
    setBusy(true);
    const toastId = toast.loading("Building calendar…");
    try {
      const res = await fetch("/search-index");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const index = (await res.json()) as SearchIndex;
      const themeByWeek = new Map(index.weeks.map((w) => [w.week, w.theme]));
      const focusDays = settings.weekShape?.focusDays ?? 5;
      const shape: WeekShape = settings.weekShape;
      const weekStart = normalizeWeekStart(shape.weekStart);
      const anchorWeekStart = weekStartOfYmd(pos.planStart ?? settings.startDate, weekStart);
      const weekdayForSlot = slotWeekdayMap(shape);
      const byDay = new Map<string, CalendarDay>();
      const orderedTasks = [...index.tasks]
        .filter((t) => t.type !== "rest")
        .sort((a, b) => a.week - b.week || compareScheduledTasks(a, b, mode, focusDays));
      for (const t of orderedTasks) {
        const slot = mode === "block" ? t.blockDays?.[layoutIndex(focusDays)] ?? t.day : t.day;
        const weekday = weekdayForSlot[slot] ?? slot;
        const date = addDaysStr(
          anchorWeekStart,
          (t.week - 1) * 7 + weekdaySerialIndex(weekday, weekStart),
        );
        const key = `${t.week}:${slot}`;
        const existing = byDay.get(key);
        if (existing) existing.titles.push({ title: t.title, minutes: t.minutes });
        else {
          byDay.set(key, {
            week: t.week,
            day: slot,
            date,
            theme: themeByWeek.get(t.week) ?? `Week ${t.week}`,
            titles: [{ title: t.title, minutes: t.minutes }],
          });
        }
      }
      const days = [...byDay.values()].sort((a, b) => a.date.localeCompare(b.date) || a.day - b.day);
      const ics = buildScheduleIcs(days);
      const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ai-ml-roadmap-schedule-${settings.startDate}.ics`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMsg(`Calendar exported ✓ ${days.length} all-day study events starting ${settings.startDate}.`);
      toast.success("Calendar exported", { id: toastId, description: `${days.length} all-day events starting ${settings.startDate}.` });
    } catch {
      setError("Could not build the calendar (.ics) right now. Check your connection and retry.");
      toast.error("Calendar export failed", { id: toastId, description: "Check your connection and retry." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={() => void exportIcs()}
        disabled={busy}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line-2 bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none disabled:cursor-wait disabled:opacity-60"
      >
        <CalendarPlus className="size-4" aria-hidden /> {busy ? "Building calendar…" : "Export schedule (.ics)"}
      </button>
      <div className="min-w-48 flex-1">
        {msg && (
          <p role="status" className="text-sm font-medium text-accent">
            {msg}
          </p>
        )}
        {error && (
          <p role="alert" className="text-sm font-medium text-danger">
            {error}
          </p>
        )}
        {!msg && !error && (
          <p className="text-xs leading-relaxed text-ink-4">
            Imports into Google Calendar / Apple Calendar / Outlook as all-day events with
            each day’s tasks in the notes.
            {pos.started && pos.week
              ? ` You are on Week ${pos.week}, Day ${pos.day} of this schedule.`
              : " Set your start date above to anchor the dates."}
          </p>
        )}
      </div>
    </div>
  );
}
