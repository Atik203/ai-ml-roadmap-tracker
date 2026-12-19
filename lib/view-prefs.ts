"use client";

import { useCallback, useEffect, useState } from "react";
import { EVENTS, STORAGE_KEYS, emit, readJson, writeJson } from "./storage-keys";

export type Density = "comfortable" | "compact";
export type ViewPrefs = { density: Density; hideDone: boolean; todayOnly: boolean };

const DEFAULT_PREFS: ViewPrefs = { density: "compact", hideDone: false, todayOnly: false };

// Nodes compact mode removes from layout. Moving focus out of them first keeps
// keyboard focus on a visible control instead of letting it fall back to <body>.
const COMPACT_HIDDEN_SELECTORS = [
  ".task-details",
  ".task-bookref",
  ".task-substeps",
  ".task-checklist",
  ".task-timer",
  ".task-lab",
  ".task-resources",
  ".task-ielts",
  ".task-chip-extra",
  ".task-minutes",
  ".task-reflection",
  ".day-secondary",
];

function focusTarget(el: HTMLElement | null): boolean {
  if (!el) return false;
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus();
  return document.activeElement === el;
}

function moveFocusBeforeCompact(): void {
  if (typeof document === "undefined") return;
  const active = document.activeElement as HTMLElement | null;
  if (!active || active === document.body || typeof active.closest !== "function") return;
  if (!COMPACT_HIDDEN_SELECTORS.some((selector) => active.closest(selector))) return;

  const card = active.closest("article, a[href^='#day-']") as HTMLElement | null;
  const inCard = (selector: string) =>
    card ? (card.querySelector<HTMLElement>(selector) ?? null) : null;

  // Prefer the primary status control (its active option), then the heading.
  const toggle = "button[aria-label^='Mark ']";
  if (
    focusTarget(inCard(`${toggle}[tabindex='0']`)) ||
    focusTarget(inCard(toggle)) ||
    focusTarget(inCard("h3, .font-display"))
  ) {
    return;
  }
  focusTarget(document.querySelector<HTMLElement>(`${toggle}[tabindex='0']`));
  focusTarget(document.querySelector<HTMLElement>("h1"));
}

function applyViewPrefs(p: ViewPrefs) {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.density = p.density;
  document.documentElement.dataset.hideDone = p.hideDone ? "true" : "false";
  document.documentElement.dataset.todayOnly = p.todayOnly ? "true" : "false";
}

function readPrefs(): ViewPrefs {
  const raw = readJson<Partial<ViewPrefs>>(STORAGE_KEYS.view, {});
  return {
    density:
      raw.density === "comfortable" || raw.density === "compact"
        ? raw.density
        : DEFAULT_PREFS.density,
    hideDone: raw.hideDone === true,
    todayOnly: raw.todayOnly === true,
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
    if (patch.density === "compact") moveFocusBeforeCompact();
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
