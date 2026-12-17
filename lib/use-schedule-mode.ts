"use client";

import { useEffect, useState } from "react";
import { DEFAULT_SCHEDULE_MODE, normalizeScheduleMode, type ScheduleMode } from "./schedule";
import { EVENTS, STORAGE_KEYS, readJson } from "./storage-keys";

type StoredSettings = { scheduleMode?: unknown };

/**
 * Active study-day layout from device settings. Starts at the default
 * ("block") so SSR/static HTML matches the default layout, then reads
 * localStorage after mount and follows settings changes across tabs.
 */
export function useScheduleMode(): { mode: ScheduleMode; ready: boolean } {
  const [mode, setMode] = useState<ScheduleMode>(DEFAULT_SCHEDULE_MODE);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const load = () => {
      const stored = readJson<StoredSettings>(STORAGE_KEYS.settings, {});
      setMode(normalizeScheduleMode(stored.scheduleMode));
      setReady(true);
    };
    load();
    window.addEventListener(EVENTS.settings, load);
    window.addEventListener("storage", load);
    return () => {
      window.removeEventListener(EVENTS.settings, load);
      window.removeEventListener("storage", load);
    };
  }, []);

  return { mode, ready };
}
