"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createClient, isSupabaseConfigured } from "./supabase/client";
import { EVENTS, STORAGE_KEYS, emit, removeKeys } from "./storage-keys";
import {
  DEFAULT_SCHEDULE_MODE,
  DEFAULT_WEEK_SHAPE,
  normalizeScheduleMode,
  normalizeWeekShape,
  type ScheduleMode,
  type WeekShape,
} from "./schedule";

export type RoadmapSettings = {
  startDate: string | null; // yyyy-mm-dd
  weeklyHours: number | null;
  ieltsTarget: number | null; // overall target band, e.g. 7.0
  scheduleMode: ScheduleMode;
  /** Focus-day count, chosen weekdays and review day. */
  weekShape: WeekShape;
};

type SettingsMeta = { updatedAt?: string; owner?: string };

const KEY = STORAGE_KEYS.settings;
const META_KEY = STORAGE_KEYS.settingsMeta;
export const SETTINGS_EVENT = EVENTS.settings;

function readMeta(): SettingsMeta {
  try {
    const raw = JSON.parse(localStorage.getItem(META_KEY) ?? "{}") as SettingsMeta;
    return raw && typeof raw === "object" ? raw : {};
  } catch {
    return {};
  }
}

function writeMeta(meta: SettingsMeta) {
  try {
    localStorage.setItem(META_KEY, JSON.stringify(meta));
  } catch {
    /* ignore */
  }
}

/** Clear device-local settings + their sync metadata (called on sign-out). */
export function clearLocalSettings() {
  removeKeys([KEY, META_KEY]);
}

function loadLocal(): RoadmapSettings {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<RoadmapSettings>;
    return {
      startDate: typeof raw.startDate === "string" ? raw.startDate : null,
      weeklyHours: typeof raw.weeklyHours === "number" ? raw.weeklyHours : null,
      ieltsTarget: typeof raw.ieltsTarget === "number" ? raw.ieltsTarget : null,
      scheduleMode: normalizeScheduleMode(raw.scheduleMode),
      weekShape: normalizeWeekShape(raw.weekShape),
    };
  } catch {
    return {
      startDate: null,
      weeklyHours: null,
      ieltsTarget: null,
      scheduleMode: DEFAULT_SCHEDULE_MODE,
      weekShape: DEFAULT_WEEK_SHAPE,
    };
  }
}

export function useSettings() {
  const [settings, setSettings] = useState<RoadmapSettings>({
    startDate: null,
    weeklyHours: null,
    ieltsTarget: null,
    scheduleMode: DEFAULT_SCHEDULE_MODE,
    weekShape: DEFAULT_WEEK_SHAPE,
  });
  const [ready, setReady] = useState(false);
  const userIdRef = useRef<string | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate synced settings after mount (no SSR value)
    setSettings(loadLocal());
    setReady(true);
    const onChange = () => setSettings(loadLocal());
    window.addEventListener(SETTINGS_EVENT, onChange);
    window.addEventListener("storage", onChange);

    let sub: { unsubscribe: () => void } | undefined;
    if (isSupabaseConfigured) {
      const supabase = createClient();
      const sync = async () => {
        const { data } = await supabase.auth.getSession();
        const userId = data.session?.user?.id ?? null;
        userIdRef.current = userId;
        if (!userId) return;
        if (typeof navigator !== "undefined" && navigator.onLine === false) return;

        // Owner guard: never push the previous account's device-local settings
        // into a different account's row.
        let meta = readMeta();
        if (meta.owner && meta.owner !== userId) {
          removeKeys([KEY, META_KEY]);
          meta = {};
          setSettings(loadLocal());
        }

        const { data: row } = await supabase
          .from("user_settings")
          .select("start_date,schedule,updated_at")
          .eq("user_id", userId)
          .maybeSingle();
        const localSettings = loadLocal();
        const localTs = meta.updatedAt ?? null;
        const remoteTs = (row as { updated_at?: string } | null)?.updated_at ?? null;
        const pushLocal = () => {
          void supabase.from("user_settings").upsert(
            {
              id: userId,
              user_id: userId,
              start_date: localSettings.startDate ? `${localSettings.startDate}T00:00:00.000Z` : null,
              schedule: {
                weeklyHours: localSettings.weeklyHours,
                ieltsTarget: localSettings.ieltsTarget,
                scheduleMode: localSettings.scheduleMode,
                weekShape: localSettings.weekShape,
              },
              updated_at: localTs ?? new Date().toISOString(),
            },
            { onConflict: "user_id" },
          );
          writeMeta({ updatedAt: localTs ?? new Date().toISOString(), owner: userId });
        };
        if (row && !(localTs && remoteTs && localTs > remoteTs)) {
          const sched = row.schedule as
            | {
                weeklyHours?: number;
                ieltsTarget?: number;
                scheduleMode?: unknown;
                weekShape?: unknown;
              }
            | null;
          const next: RoadmapSettings = {
            startDate: row.start_date ? String(row.start_date).slice(0, 10) : null,
            weeklyHours: typeof sched?.weeklyHours === "number" ? sched.weeklyHours : null,
            ieltsTarget: typeof sched?.ieltsTarget === "number" ? sched.ieltsTarget : null,
            scheduleMode: normalizeScheduleMode(sched?.scheduleMode),
            weekShape: normalizeWeekShape(sched?.weekShape),
          };
          localStorage.setItem(KEY, JSON.stringify(next));
          if (remoteTs) writeMeta({ updatedAt: remoteTs, owner: userId });
          setSettings(next);
          emit(SETTINGS_EVENT);
        } else if (localTs) {
          // Local settings are newer (or no remote row yet): push, don't overwrite.
          pushLocal();
        }
      };
      void sync();
      sub = supabase.auth.onAuthStateChange(() => void sync()).data.subscription;
    }
    return () => {
      window.removeEventListener(SETTINGS_EVENT, onChange);
      window.removeEventListener("storage", onChange);
      sub?.unsubscribe();
    };
  }, []);

  const save = useCallback((next: RoadmapSettings) => {
    setSettings(next);
    localStorage.setItem(KEY, JSON.stringify(next));
    const prev = readMeta();
    writeMeta({ updatedAt: new Date().toISOString(), owner: userIdRef.current ?? prev.owner });
    emit(SETTINGS_EVENT);
    const userId = userIdRef.current;
    if (isSupabaseConfigured && userId) {
      void createClient()
        .from("user_settings")
        .upsert(
          {
            id: userId,
            user_id: userId,
            start_date: next.startDate ? `${next.startDate}T00:00:00.000Z` : null,
            schedule: {
              weeklyHours: next.weeklyHours,
              ieltsTarget: next.ieltsTarget,
              scheduleMode: next.scheduleMode,
              weekShape: next.weekShape,
            },
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id" },
        )
        .then(({ error }: { error: unknown }) => {
          if (error) console.error("settings sync failed", error);
        });
    }
  }, []);

  return { settings, save, ready };
}
