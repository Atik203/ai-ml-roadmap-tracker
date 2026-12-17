"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_FOCUS_DAYS,
  DEFAULT_SCHEDULE_MODE,
  DEFAULT_WEEK_SHAPE,
  normalizeScheduleMode,
  normalizeWeekShape,
  type FocusDays,
  type ScheduleMode,
  type WeekShape,
} from "./schedule";
import { EVENTS, STORAGE_KEYS, readJson } from "./storage-keys";

type StoredSettings = { scheduleMode?: unknown; weekShape?: unknown; focusDays?: unknown };

export type StudyLayout = {
  mode: ScheduleMode;
  focusDays: FocusDays;
  weekShape: WeekShape;
  ready: boolean;
};

/**
 * Active study layout from device settings: Block/Balanced, focus-day count,
 * chosen focus weekdays and review day. Starts at the defaults so static HTML
 * matches the default layout, then reads localStorage after mount and follows
 * settings changes across tabs.
 */
export function useStudyLayout(): StudyLayout {
  const [layout, setLayout] = useState<StudyLayout>({
    mode: DEFAULT_SCHEDULE_MODE,
    focusDays: DEFAULT_FOCUS_DAYS,
    weekShape: DEFAULT_WEEK_SHAPE,
    ready: false,
  });

  useEffect(() => {
    const load = () => {
      const stored = readJson<StoredSettings>(STORAGE_KEYS.settings, {});
      const weekShape = normalizeWeekShape(stored.weekShape);
      setLayout({
        mode: normalizeScheduleMode(stored.scheduleMode),
        focusDays: weekShape.focusDays,
        weekShape,
        ready: true,
      });
    };
    load();
    window.addEventListener(EVENTS.settings, load);
    window.addEventListener("storage", load);
    return () => {
      window.removeEventListener(EVENTS.settings, load);
      window.removeEventListener("storage", load);
    };
  }, []);

  return layout;
}

/** Backwards-compatible subset used by components that only need the layout mode. */
export function useScheduleMode(): { mode: ScheduleMode; ready: boolean } {
  const { mode, ready } = useStudyLayout();
  return { mode, ready };
}
