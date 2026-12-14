"use client";

import { useEffect, useState } from "react";
import { useSettings } from "./settings";
import { dayDiffISO, localDateStr } from "./dates";

export type TodayPosition = {
  hasStart: boolean;
  started: boolean;
  finished: boolean;
  elapsed: number;
  week: number | null;
  day: number | null;
  href: string | null;
  today: string;
};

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

/**
 * Where the learner is on the calendar, derived from Settings → start date.
 * Dates are computed with local calendar helpers (DST-safe via UTC math).
 */
export function useTodayPosition(totalWeeks = 32): TodayPosition {
  const { settings, ready } = useSettings();
  const today = useClientToday();
  if (!ready || !today || !settings.startDate) {
    return { hasStart: false, started: false, finished: false, elapsed: 0, week: null, day: null, href: null, today: today ?? "" };
  }
  const elapsed = dayDiffISO(settings.startDate, today);
  if (elapsed < 0) {
    return { hasStart: true, started: false, finished: false, elapsed, week: null, day: null, href: null, today };
  }
  const week = Math.floor(elapsed / 7) + 1;
  if (week > totalWeeks) {
    return { hasStart: true, started: true, finished: true, elapsed, week: null, day: null, href: null, today };
  }
  const day = (elapsed % 7) + 1;
  return {
    hasStart: true,
    started: true,
    finished: false,
    elapsed,
    week,
    day,
    href: `/week/${week}#day-${day}`,
    today,
  };
}
