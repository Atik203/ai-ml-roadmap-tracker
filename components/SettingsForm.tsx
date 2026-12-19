"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CheckCircle2, Save } from "lucide-react";
import { useSettings } from "@/lib/settings";
import {
  DEFAULT_FOCUS_DAYS,
  DEFAULT_WEEK_SHAPE,
  DEFAULT_WEEK_START,
  FOCUS_DAY_OPTIONS,
  normalizeWeekShape,
  validateWeekShape,
  weekSerial,
  weekdayLong,
  weekdaySerialIndex,
  weekdayShort,
  type FocusDays,
  type ScheduleMode,
} from "@/lib/schedule";
import { DEFAULT_SCHEDULE_MODE } from "@/lib/schedule";
import { localDateStr, parseYmd } from "@/lib/dates";
import { toast } from "sonner";
import SettingsDetails from "./SettingsDetails";

export default function SettingsForm() {
  const { settings, save, ready } = useSettings();
  const [startDate, setStartDate] = useState("");
  const [weeklyHours, setWeeklyHours] = useState("");
  const [ieltsTarget, setIeltsTarget] = useState("");
  const [scheduleMode, setScheduleMode] = useState<ScheduleMode>(DEFAULT_SCHEDULE_MODE);
  const [focusDays, setFocusDays] = useState<FocusDays>(DEFAULT_FOCUS_DAYS);
  const [focusWeekdays, setFocusWeekdays] = useState<number[]>(DEFAULT_WEEK_SHAPE.focusWeekdays);
  const [reviewWeekday, setReviewWeekday] = useState<number>(DEFAULT_WEEK_SHAPE.reviewWeekday);
  const [weekStart, setWeekStart] = useState<number>(DEFAULT_WEEK_START);
  const [dirty, setDirty] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const savedTimer = useRef<number | null>(null);
  const baseId = useId();

  useEffect(() => {
    if (dirty) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync the form from synced settings after mount
    setStartDate(settings.startDate ?? "");
    setWeeklyHours(settings.weeklyHours != null ? String(settings.weeklyHours) : "");
    setIeltsTarget(settings.ieltsTarget != null ? String(settings.ieltsTarget) : "");
    setScheduleMode(settings.scheduleMode);
    setFocusDays(settings.weekShape.focusDays);
    setFocusWeekdays(settings.weekShape.focusWeekdays);
    setReviewWeekday(settings.weekShape.reviewWeekday);
    setWeekStart(settings.weekShape.weekStart ?? DEFAULT_WEEK_START);
  }, [
    settings.startDate,
    settings.weeklyHours,
    settings.ieltsTarget,
    settings.scheduleMode,
    settings.weekShape,
    dirty,
  ]);

  useEffect(() => {
    return () => {
      if (savedTimer.current) window.clearTimeout(savedTimer.current);
    };
  }, []);

  const inputCls =
    "mt-1.5 min-h-11 w-full rounded-xl border border-line-2 bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-ink-4 focus:border-accent focus:ring-2 focus:ring-accent/30 focus:outline-none";

  // Store focus weekdays ascending for stability; order is derived from the
  // week start so a Saturday-start week reads Sat · Sun · Tue · Wed · Thu.
  const storeOrdered = (weekdays: number[], serial: number[]) =>
    weekdays
      .slice()
      .sort((a, b) => serial.indexOf(a) - serial.indexOf(b))
      .slice(0, focusDays)
      .sort((a, b) => a - b);

  const toggleFocusWeekday = (weekday: number) => {
    setDirty(true);
    const serial = weekSerial({ weekStart });
    setFocusWeekdays((current) => {
      if (current.includes(weekday)) return current.filter((d) => d !== weekday);
      return storeOrdered([...current, weekday], serial);
    });
  };

  const changeFocusDays = (count: FocusDays) => {
    setDirty(true);
    setFocusDays(count);
    const serial = weekSerial({ weekStart });
    const ordered = focusWeekdays
      .slice()
      .sort((a, b) => serial.indexOf(a) - serial.indexOf(b))
      .slice(0, count);
    for (const weekday of serial) {
      if (ordered.length >= count) break;
      if (!ordered.includes(weekday)) ordered.push(weekday);
    }
    const nextFocus = ordered.sort((a, b) => a - b);
    setFocusWeekdays(nextFocus);
    const free = serial.filter((weekday) => !nextFocus.includes(weekday));
    // With six focus days there is exactly one free weekday; it has to be the
    // review day even if it sits before the last focus day in week order.
    if (free.length === 1 || nextFocus.includes(reviewWeekday)) {
      setReviewWeekday(free[0] ?? reviewWeekday);
    }
  };

  const serial = weekSerial({ weekStart });
  const orderedFocus = serial.filter((weekday) => focusWeekdays.includes(weekday));
  const lastFocus = orderedFocus[orderedFocus.length - 1] ?? serial[0];
  const lastFocusIndex = weekdaySerialIndex(lastFocus, weekStart);
  const suggestion = serial[(lastFocusIndex + 1) % 7];
  const singleReviewDay = focusDays === 6;
  const reviewChoices = serial.filter(
    (weekday) =>
      !focusWeekdays.includes(weekday) &&
      (singleReviewDay || weekdaySerialIndex(weekday, weekStart) > lastFocusIndex),
  );
  const shownReviewWeekday = reviewChoices.includes(reviewWeekday)
    ? reviewWeekday
    : (reviewChoices[0] ?? reviewWeekday);

  return (
    <form
      aria-label="Study settings"
      className="rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-6"
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        if (startDate && !parseYmd(startDate)) {
          setError("Start date must be a valid calendar date (YYYY-MM-DD).");
          toast.error("Invalid start date");
          return;
        }
        let wh: number | null = null;
        if (weeklyHours.trim() !== "") {
          wh = Number(weeklyHours);
          if (!Number.isFinite(wh) || !Number.isInteger(wh) || wh < 1 || wh > 60) {
            setError("Weekly hours target must be a whole number between 1 and 60.");
            toast.error("Invalid weekly hours target");
            return;
          }
        }
        let it: number | null = null;
        if (ieltsTarget.trim() !== "") {
          it = Number(ieltsTarget);
          if (!Number.isFinite(it) || it < 4 || it > 9 || Math.abs(it * 2 - Math.round(it * 2)) > 1e-9) {
            setError("IELTS target must be between 4.0 and 9.0 in 0.5 steps (e.g. 7.0).");
            toast.error("Invalid IELTS target");
            return;
          }
        }
        const weekShape = normalizeWeekShape({ focusDays, focusWeekdays, reviewWeekday, weekStart });
        const shapeError = validateWeekShape(weekShape);
        if (shapeError) {
          setError(shapeError);
          toast.error("Check your study week", { description: shapeError });
          return;
        }
        save({
          startDate: startDate || null,
          weeklyHours: wh,
          ieltsTarget: it,
          scheduleMode,
          weekShape,
        });
        toast.success("Settings saved", {
          description: "Today’s plan, study week and pace projection updated.",
        });
        setDirty(false);
        setSaved(true);
        if (savedTimer.current) window.clearTimeout(savedTimer.current);
        savedTimer.current = window.setTimeout(() => setSaved(false), 2500);
      }}
    >
      <div className="grid gap-5 sm:grid-cols-3">
        <div id="start-date" className="scroll-mt-28">
          <label htmlFor={`${baseId}-start`} className="block text-sm font-semibold text-ink-2">
            Start date (Day 1 of Week 1)
          </label>
          <input
            id={`${baseId}-start`}
            name="startDate"
            type="date"
            value={startDate}
            aria-describedby={`${baseId}-start-help`}
            onChange={(e) => {
              setStartDate(e.target.value);
              setDirty(true);
            }}
            className={inputCls}
          />
          <p id={`${baseId}-start-help`} className="mt-1 text-xs leading-relaxed text-ink-4">
            First focus day on/after this date.{" "}
            <button
              type="button"
              onClick={() => {
                setStartDate(localDateStr());
                setDirty(true);
              }}
              className="min-h-9 font-semibold text-accent underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              Use today
            </button>
          </p>
          <SettingsDetails className="mt-0.5">
            <p>Your plan starts on the first focus day on/after this date.</p>
          </SettingsDetails>
        </div>
        <div>
          <label htmlFor={`${baseId}-hours`} className="block text-sm font-semibold text-ink-2">
            Weekly hours target
          </label>
          <input
            id={`${baseId}-hours`}
            name="weeklyHours"
            type="number"
            inputMode="numeric"
            min={1}
            max={60}
            step={1}
            value={weeklyHours}
            aria-describedby={`${baseId}-hours-help`}
            onChange={(e) => {
              setWeeklyHours(e.target.value);
              setDirty(true);
            }}
            placeholder="Roadmap default: 22"
            className={inputCls}
          />
          <p id={`${baseId}-hours-help`} className="mt-1 text-xs leading-relaxed text-ink-4">
            1–60 whole hours. Empty = roadmap default (22).
          </p>
          <SettingsDetails className="mt-0.5">
            <p>
              Drives the dashboard finishing projection. The roadmap budgets ~22 h/week; set your
              realistic number. Minimum-viable weeks keep the lab + 1 DSA + 1 speaking recording.
            </p>
          </SettingsDetails>
        </div>
        <div>
          <label htmlFor={`${baseId}-ielts`} className="block text-sm font-semibold text-ink-2">
            IELTS target band (overall)
          </label>
          <input
            id={`${baseId}-ielts`}
            name="ieltsTarget"
            type="number"
            inputMode="decimal"
            min={4}
            max={9}
            step={0.5}
            value={ieltsTarget}
            aria-describedby={`${baseId}-ielts-help`}
            onChange={(e) => {
              setIeltsTarget(e.target.value);
              setDirty(true);
            }}
            placeholder="e.g. 7.0"
            className={inputCls}
          />
          <p id={`${baseId}-ielts-help`} className="mt-1 text-xs leading-relaxed text-ink-4">
            4.0–9.0 in 0.5 steps (e.g. 7.0).
          </p>
          <SettingsDetails className="mt-0.5">
            <p>
              Shown on the IELTS scores card and as the dashed target line on your band trend
              chart. Set it from your Week 1 diagnostic. Writing and Speaking only improve with
              external feedback (Write &amp; Improve / examiner-style review).
            </p>
          </SettingsDetails>
        </div>
      </div>

      <fieldset
        id="study-layout"
        className="mt-6 scroll-mt-28 rounded-2xl border border-line-2 bg-surface-2 p-4"
      >
        <legend className="px-1 text-sm font-semibold text-ink-2">Study-day layout</legend>
        <div className="mt-1 grid gap-2 sm:grid-cols-2">
          <label className="flex min-h-11 cursor-pointer items-start gap-2.5 rounded-xl border border-line-2 bg-surface p-3 transition hover:border-accent focus-within:ring-2 focus-within:ring-accent has-[:checked]:border-accent has-[:checked]:bg-accent-soft">
            <input
              type="radio"
              name="scheduleMode"
              value="block"
              checked={scheduleMode === "block"}
              onChange={() => {
                setScheduleMode("block");
                setDirty(true);
              }}
              className="mt-0.5 size-4 shrink-0 accent-emerald-600"
            />
            <span>
              <span className="block text-sm font-semibold text-ink">
                Block week — 2–3 subjects/day (recommended)
              </span>
              <span className="mt-0.5 block text-xs leading-relaxed text-ink-3">
                AI/ML every day with DSA + IELTS or Software + Core CS.
              </span>
            </span>
          </label>
          <label className="flex min-h-11 cursor-pointer items-start gap-2.5 rounded-xl border border-line-2 bg-surface p-3 transition hover:border-accent focus-within:ring-2 focus-within:ring-accent has-[:checked]:border-accent has-[:checked]:bg-accent-soft">
            <input
              type="radio"
              name="scheduleMode"
              value="balanced"
              checked={scheduleMode === "balanced"}
              onChange={() => {
                setScheduleMode("balanced");
                setDirty(true);
              }}
              className="mt-0.5 size-4 shrink-0 accent-emerald-600"
            />
            <span>
              <span className="block text-sm font-semibold text-ink">
                Balanced week — all tracks daily
              </span>
              <span className="mt-0.5 block text-xs leading-relaxed text-ink-3">
                AI/ML, Software, Core CS, DSA and IELTS every focus day.
              </span>
            </span>
          </label>
        </div>
        <SettingsDetails className="mt-1">
          <ul className="space-y-1">
            <li>
              <span className="font-semibold text-ink-3">Block week:</span> AI/ML every focus day,
              grouped with DSA + IELTS or Software + Core CS. Fewer context switches, deeper blocks.
            </li>
            <li>
              <span className="font-semibold text-ink-3">Balanced week:</span> The original
              layout: AI/ML, Software, Core CS, DSA and IELTS spread across each focus day.
            </li>
          </ul>
          <p className="mt-1">
            Only the day each task appears on changes — all 1,066 tasks, planned minutes, resources,
            prerequisites and your completed work stay the same.
          </p>
        </SettingsDetails>
      </fieldset>

      <fieldset
        id="study-week"
        aria-describedby={`${baseId}-week-help`}
        className="mt-4 scroll-mt-28 rounded-2xl border border-line-2 bg-surface-2 p-4"
      >
        <legend className="px-1 text-sm font-semibold text-ink-2">Study week</legend>
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor={`${baseId}-week-start`} className="text-xs font-semibold text-ink-3">
            Week starts on:
          </label>
          <select
            id={`${baseId}-week-start`}
            name="weekStart"
            value={weekStart}
            onChange={(e) => {
              setWeekStart(Number(e.target.value));
              setDirty(true);
            }}
            className="min-h-11 sm:min-h-9 rounded-full border border-line-2 bg-surface px-3 text-xs font-semibold text-ink-2 focus:border-accent focus:ring-2 focus:ring-accent/30 focus:outline-none"
          >
            {[1, 2, 3, 4, 5, 6, 7].map((weekday) => (
              <option key={weekday} value={weekday}>
                {weekdayLong(weekday)}
              </option>
            ))}
          </select>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-ink-3">Focus days per week:</span>
          {FOCUS_DAY_OPTIONS.map((count) => (
            <label
              key={count}
              className="inline-flex min-h-11 sm:min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-line-2 bg-surface px-3 text-xs font-semibold text-ink-2 transition has-[:checked]:border-accent has-[:checked]:bg-accent-soft has-[:checked]:text-accent"
            >
              <input
                type="radio"
                name="focusDays"
                value={count}
                checked={focusDays === count}
                onChange={() => changeFocusDays(count)}
                className="size-3.5 accent-emerald-600"
              />
              {count}
            </label>
          ))}
        </div>
        <div className="mt-3">
          <span id={`${baseId}-weekdays-label`} className="text-xs font-semibold text-ink-3">
            Focus weekdays ({focusWeekdays.length}/{focusDays})
          </span>
          <div
            role="group"
            aria-labelledby={`${baseId}-weekdays-label`}
            className="mt-1.5 flex flex-wrap gap-1.5"
          >
            {serial.map((weekday) => {
              const label = weekdayShort(weekday);
              const checked = focusWeekdays.includes(weekday);
              return (
                <label
                  key={weekday}
                  className="inline-flex min-h-11 sm:min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-line-2 bg-surface px-3 text-xs font-semibold text-ink-2 transition has-[:checked]:border-accent has-[:checked]:bg-accent-soft has-[:checked]:text-accent"
                >
                  <input
                    type="checkbox"
                    name="focusWeekdays"
                    value={weekday}
                    checked={checked}
                    onChange={() => toggleFocusWeekday(weekday)}
                    className="size-3.5 accent-emerald-600"
                  />
                  {label}
                </label>
              );
            })}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <label htmlFor={`${baseId}-review`} className="text-xs font-semibold text-ink-3">
            Review day:
          </label>
          <select
            id={`${baseId}-review`}
            name="reviewWeekday"
            value={shownReviewWeekday}
            onChange={(e) => {
              setReviewWeekday(Number(e.target.value));
              setDirty(true);
            }}
            className="min-h-11 sm:min-h-9 rounded-full border border-line-2 bg-surface px-3 text-xs font-semibold text-ink-2 focus:border-accent focus:ring-2 focus:ring-accent/30 focus:outline-none"
          >
            {serial.map((weekday) => (
              <option key={weekday} value={weekday} disabled={!reviewChoices.includes(weekday)}>
                {weekdayShort(weekday)}
              </option>
            ))}
          </select>
          {singleReviewDay ? (
            <span className="text-xs text-ink-4">the one remaining weekday — no rest day</span>
          ) : (
            <span className="text-xs text-ink-4">
              after your last focus day ({weekdayLong(lastFocus)}), e.g. {weekdayShort(suggestion)}
            </span>
          )}
        </div>
        <p id={`${baseId}-week-help`} className="mt-2 text-xs leading-relaxed text-ink-4">
          More focus days, shorter days: 6d≈3.5h · 5d≈4h · 4d≈5h · 3d≈6.5h.
        </p>
        <SettingsDetails className="mt-0.5">
          <p>
            The week starts on the day you choose and runs through the following six; focus days
            follow that order. Your focus days carry the same weekly syllabus redistributed across
            the days you pick. More focus days mean shorter days (6 days ≈ 3.5 h/day, 5 days ≈ 4
            h/day, 4 days ≈ 5 h/day, 3 days ≈ 6.5 h/day). With 6 focus days the one remaining weekday
            is your review day and there is no rest day; otherwise the review day follows your last
            focus day in this order and holds review tasks and the monthly gate.
          </p>
        </SettingsDetails>
      </fieldset>

      {error && (
        <p role="alert" className="mt-4 rounded-xl border border-danger/30 bg-danger/5 px-3 py-2 text-sm font-medium text-danger">
          {error}
        </p>
      )}
      <div className="mt-5 flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
        <button
          type="submit"
          disabled={!ready}
          className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-emerald-700 px-4 text-sm font-semibold whitespace-nowrap text-white transition hover:bg-emerald-800 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none disabled:opacity-60"
        >
          <Save className="size-4" aria-hidden /> Save settings
        </button>
        {saved && (
          <span role="status" className="inline-flex items-center gap-1.5 text-sm font-medium text-accent">
            <CheckCircle2 className="size-4" aria-hidden /> Saved
          </span>
        )}
        <span className="text-xs text-ink-4">Syncs to Supabase when logged in; otherwise stays on this device.</span>
      </div>
    </form>
  );
}
