"use client";

import { useEffect, useState } from "react";
import { useSettings } from "./settings";
import { addDaysStr, dayDiffISO, localDateStr, weekStartOfYmd, weekdayOfYmd } from "./dates";
import {
  DEFAULT_FOCUS_DAYS,
  DEFAULT_WEEK_SHAPE,
  normalizeWeekStart,
  weekdaySlotMap,
  type FocusDays,
  type WeekShape,
} from "./schedule";

export type TodayPosition = {
  hasStart: boolean;
  started: boolean;
  finished: boolean;
  elapsed: number;
  week: number | null;
  day: number | null;
  href: string | null;
  today: string;
  /** First focus day on/after the saved start date (null without a start). */
  planStart: string | null;
};

const EMPTY_POSITION = (today: string): TodayPosition => ({
  hasStart: false,
  started: false,
  finished: false,
  elapsed: 0,
  week: null,
  day: null,
  href: null,
  today,
  planStart: null,
});

/**
 * Today's local calendar day, read only after mount. Reading `new Date()`
 * during render is disallowed by Cache Components prerendering (the date
 * would freeze into statically generated HTML), so client islands defer it.
 */
export function useClientToday(): string | null {
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => {
    const update = () => setToday(localDateStr());
    update();
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") update();
    }, 60_000);
    window.addEventListener("focus", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("focus", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return today;
}

/** First date on/after `startDate` whose weekday is one of the focus days. */
export function planAnchor(startDate: string, shape: WeekShape): string {
  for (let offset = 0; offset < 7; offset += 1) {
    const date = addDaysStr(startDate, offset);
    if (shape.focusWeekdays.includes(weekdayOfYmd(date))) return date;
  }
  return startDate;
}

/**
 * Where the learner is on the calendar. Weeks begin on the chosen week start
 * (Monday by default) from the first focus day on/after the start date, and
 * each date maps to its study slot through the learner's chosen focus days in
 * study-week order, review day and rest days.
 */
export function positionForDate(
  startDate: string,
  today: string,
  shape: WeekShape = DEFAULT_WEEK_SHAPE,
  totalWeeks = 32,
): TodayPosition {
  if (today < startDate) {
    return {
      ...EMPTY_POSITION(today),
      hasStart: true,
      elapsed: dayDiffISO(startDate, today),
      planStart: planAnchor(startDate, shape),
    };
  }
  const anchor = planAnchor(startDate, shape);
  if (today < anchor) {
    return { ...EMPTY_POSITION(today), hasStart: true, planStart: anchor };
  }
  const weekStart = weekStartOfYmd(anchor, normalizeWeekStart(shape.weekStart));
  const week = Math.floor(dayDiffISO(weekStart, today) / 7) + 1;
  if (week > totalWeeks) {
    return {
      hasStart: true,
      started: true,
      finished: true,
      elapsed: dayDiffISO(startDate, today),
      week: null,
      day: null,
      href: null,
      today,
      planStart: anchor,
    };
  }
  const slot = weekdaySlotMap(shape)[weekdayOfYmd(today)] ?? 1;
  return {
    hasStart: true,
    started: true,
    finished: false,
    elapsed: dayDiffISO(startDate, today),
    week,
    day: slot,
    href: `/week/${week}#day-${slot}`,
    today,
    planStart: anchor,
  };
}

/** Today's position on the roadmap, derived from Settings → start date. */
export function useTodayPosition(totalWeeks = 32): TodayPosition {
  const { settings, ready } = useSettings();
  const today = useClientToday();
  if (!ready || !today || !settings.startDate) {
    return EMPTY_POSITION(today ?? "");
  }
  return positionForDate(
    settings.startDate,
    today,
    settings.weekShape ?? DEFAULT_WEEK_SHAPE,
    totalWeeks,
  );
}

/** Focus-day count for components that only need it. */
export function useFocusDays(): FocusDays {
  const { settings } = useSettings();
  return settings.weekShape?.focusDays ?? DEFAULT_FOCUS_DAYS;
}
