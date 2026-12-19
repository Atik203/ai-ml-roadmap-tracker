"use client";

import { useCallback, useEffect, useState } from "react";
import { EVENTS, STORAGE_KEYS, emit, readJson, writeJson } from "./storage-keys";

/**
 * Desktop sidebar collapse is a device-local UI preference, not study data:
 * it stays across sign-out and is intentionally excluded from backups.
 * Mirrors the view-prefs pattern (localStorage + window event + storage event).
 */
export function useSidebarCollapsed() {
  const [collapsed, setCollapsedState] = useState(false);

  useEffect(() => {
    const load = () => {
      const raw = readJson<boolean>(STORAGE_KEYS.sidebar, false);
      setCollapsedState(raw === true);
    };
    load();
    window.addEventListener(EVENTS.sidebar, load);
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEYS.sidebar) load();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(EVENTS.sidebar, load);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const setCollapsed = useCallback((next: boolean) => {
    writeJson(STORAGE_KEYS.sidebar, next);
    setCollapsedState(next);
    emit(EVENTS.sidebar);
  }, []);

  return { collapsed, setCollapsed };
}
