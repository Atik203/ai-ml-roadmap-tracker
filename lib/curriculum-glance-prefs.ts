"use client";

import { useCallback, useEffect, useState } from "react";
import { EVENTS, STORAGE_KEYS, emit, readJson, writeJson } from "./storage-keys";

/**
 * The "Curriculum at a glance" collapse state is a device-local UI preference,
 * not study data: it stays across sign-out and is intentionally excluded from
 * backups. Mirrors the sidebar-prefs pattern (localStorage + window event +
 * storage event). `explicit` records whether the learner chose a state, so the
 * band can auto-hide only for returning learners who never touched the toggle.
 */
export function useCurriculumGlance() {
  const [collapsed, setCollapsedState] = useState(false);
  const [explicit, setExplicit] = useState(false);

  useEffect(() => {
    const load = () => {
      const raw = readJson<boolean>(STORAGE_KEYS.curriculumGlance, false);
      setCollapsedState(raw === true);
      let stored: string | null = null;
      try {
        stored = localStorage.getItem(STORAGE_KEYS.curriculumGlance);
      } catch {
        /* storage unavailable */
      }
      setExplicit(stored !== null);
    };
    load();
    window.addEventListener(EVENTS.curriculumGlance, load);
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEYS.curriculumGlance) load();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(EVENTS.curriculumGlance, load);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const setCollapsed = useCallback((next: boolean) => {
    writeJson(STORAGE_KEYS.curriculumGlance, next);
    setCollapsedState(next);
    setExplicit(true);
    emit(EVENTS.curriculumGlance);
  }, []);

  return { collapsed, setCollapsed, explicit };
}
