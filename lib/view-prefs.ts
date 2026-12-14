"use client";

import { useCallback, useEffect, useState } from "react";
import { EVENTS, STORAGE_KEYS, emit, readJson, writeJson } from "./storage-keys";

export type Density = "comfortable" | "compact";
export type ViewPrefs = { density: Density; hideDone: boolean };

const DEFAULT_PREFS: ViewPrefs = { density: "comfortable", hideDone: false };

function applyViewPrefs(p: ViewPrefs) {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.density = p.density;
  document.documentElement.dataset.hideDone = p.hideDone ? "true" : "false";
}

function readPrefs(): ViewPrefs {
  const raw = readJson<Partial<ViewPrefs>>(STORAGE_KEYS.view, {});
  return {
    density: raw.density === "compact" ? "compact" : "comfortable",
    hideDone: raw.hideDone === true,
  };
}

export function useViewPrefs() {
  const [prefs, setPrefs] = useState<ViewPrefs>(DEFAULT_PREFS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const load = () => {
      const p = readPrefs();
      setPrefs(p);
      applyViewPrefs(p);
      setReady(true);
    };
    load();
    window.addEventListener(EVENTS.view, load);
    window.addEventListener("storage", load);
    return () => {
      window.removeEventListener(EVENTS.view, load);
      window.removeEventListener("storage", load);
    };
  }, []);

  const update = useCallback((patch: Partial<ViewPrefs>) => {
    const next: ViewPrefs = { ...readPrefs(), ...patch };
    writeJson(STORAGE_KEYS.view, next);
    applyViewPrefs(next);
    setPrefs(next);
    emit(EVENTS.view);
  }, []);

  return { prefs, ready, update };
}

export type Theme = "light" | "dark";

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const current = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the inline theme script already set the DOM; mirror it after mount
    setThemeState(current);
    setMounted(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEYS.theme) return;
      if (e.newValue === "light" || e.newValue === "dark") {
        document.documentElement.dataset.theme = e.newValue;
        setThemeState(e.newValue);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const setTheme = useCallback((next: Theme) => {
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(STORAGE_KEYS.theme, next);
    } catch {
      /* ignore */
    }
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  return { theme, mounted, setTheme, toggleTheme };
}
