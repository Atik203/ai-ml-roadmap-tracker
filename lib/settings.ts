"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createClient, isSupabaseConfigured } from "./supabase/client";

export type RoadmapSettings = {
  startDate: string | null; // yyyy-mm-dd
  weeklyHours: number | null;
  ieltsTarget: number | null; // overall target band, e.g. 7.0
};

const KEY = "roadmap-settings-v1";
export const SETTINGS_EVENT = "roadmap:settings";

/** Clear device-local settings (called on sign-out; server row unaffected). */
export function clearLocalSettings() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* storage unavailable */
  }
}

function loadLocal(): RoadmapSettings {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return {
      startDate: (raw.startDate as string | null) ?? null,
      weeklyHours: (raw.weeklyHours as number | null) ?? null,
      ieltsTarget: (raw.ieltsTarget as number | null) ?? null,
    };
  } catch {
    return { startDate: null, weeklyHours: null, ieltsTarget: null };
  }
}

export function useSettings() {
  const [settings, setSettings] = useState<RoadmapSettings>({
    startDate: null,
    weeklyHours: null,
    ieltsTarget: null,
  });
  const userIdRef = useRef<string | null>(null);

  useEffect(() => {
    setSettings(loadLocal());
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
        const { data: row } = await supabase
          .from("user_settings")
          .select("start_date,schedule,updated_at")
          .eq("user_id", userId)
          .maybeSingle();
        const localSettings = loadLocal();
        let localTs: string | null = null;
        try {
          localTs = (JSON.parse(localStorage.getItem("roadmap-settings-meta-v1") ?? "{}") as { updatedAt?: string }).updatedAt ?? null;
        } catch {
          localTs = null;
        }
        const remoteTs = (row as { updated_at?: string } | null)?.updated_at ?? null;
        const pushLocal = () => {
          void supabase.from("user_settings").upsert(
            {
              id: userId,
              user_id: userId,
              start_date: localSettings.startDate ? `${localSettings.startDate}T00:00:00.000Z` : null,
              schedule: { weeklyHours: localSettings.weeklyHours, ieltsTarget: localSettings.ieltsTarget },
              updated_at: localTs ?? new Date().toISOString(),
            },
            { onConflict: "user_id" },
          );
        };
        if (row && !(localTs && remoteTs && localTs > remoteTs)) {
          const sched = row.schedule as { weeklyHours?: number; ieltsTarget?: number } | null;
          const next: RoadmapSettings = {
            startDate: row.start_date ? String(row.start_date).slice(0, 10) : null,
            weeklyHours: sched?.weeklyHours ?? null,
            ieltsTarget: sched?.ieltsTarget ?? null,
          };
          localStorage.setItem(KEY, JSON.stringify(next));
          if (remoteTs) {
            try {
              localStorage.setItem("roadmap-settings-meta-v1", JSON.stringify({ updatedAt: remoteTs }));
            } catch {
              /* ignore */
            }
          }
          setSettings(next);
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
    try {
      localStorage.setItem("roadmap-settings-meta-v1", JSON.stringify({ updatedAt: new Date().toISOString() }));
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new Event(SETTINGS_EVENT));
    const userId = userIdRef.current;
    if (isSupabaseConfigured && userId) {
      void createClient()
        .from("user_settings")
        .upsert(
          {
            // id/updated_at are NOT NULL — supply them (DB defaults also exist).
            id: userId,
            user_id: userId,
            start_date: next.startDate ? `${next.startDate}T00:00:00.000Z` : null,
            schedule: { weeklyHours: next.weeklyHours, ieltsTarget: next.ieltsTarget },
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id" },
        )
        .then(({ error }: { error: unknown }) => {
          if (error) console.error("settings sync failed", error);
        });
    }
  }, []);

  return { settings, save };
}
