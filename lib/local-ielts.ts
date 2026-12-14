"use client";

import { useEffect, useState } from "react";
import { EVENTS, emit } from "./storage-keys";

export const LOCAL_IELTS_KEY = "roadmap-local-ielts-v1";
export const LOCAL_IELTS_EVENT = "roadmap:local-ielts";
export const DEFAULT_LOCAL_IELTS_ROOT = "X:\\IELTS Advantage";
export const LOCAL_IELTS_INDEX_FILE = "course-index.html";
export const LOCAL_IELTS_GENERATOR_PATH = "scripts/build_local_ielts_index.py";

export type LocalIeltsSettings = { enabled: boolean; root: string };
export type IeltsLocalSkill =
  | "writing-t2"
  | "writing-t1"
  | "speaking"
  | "listening"
  | "reading"
  | "grammar"
  | "vocabulary"
  | "pronunciation"
  | "general";

export const IELTS_LOCAL_MODULES: Record<
  Exclude<IeltsLocalSkill, "general">,
  { label: string; relPath: string }
> = {
  "writing-t2": {
    label: "Writing Academy — Task 2",
    relPath: "11. IELTS Writing Academy VIP 2.0 PLUS\\02- Task 2",
  },
  "writing-t1": {
    label: "Writing Academy — Task 1 Academic",
    relPath: "11. IELTS Writing Academy VIP 2.0 PLUS\\03- Task 1 Academic",
  },
  speaking: { label: "Speaking Academy", relPath: "9. IELTS Speaking Academy VIP 2.0" },
  listening: { label: "Listening Academy", relPath: "6. IELTS Listening Academy VIP 2.0" },
  reading: { label: "Reading Academy", relPath: "8. IELTS Reading Academy VIP 2.0" },
  grammar: { label: "Grammar Course", relPath: "5. IELTS Grammar Course VIP 2.0" },
  vocabulary: { label: "Vocabulary Course", relPath: "10. IELTS Vocabulary Course VIP 2.0" },
  pronunciation: { label: "Pronunciation Course", relPath: "7. IELTS Pronunciation Course VIP 2.0" },
};

function defaultSettings(): LocalIeltsSettings {
  return { enabled: false, root: DEFAULT_LOCAL_IELTS_ROOT };
}

export function loadLocalIeltsSettings(): LocalIeltsSettings {
  try {
    const raw = JSON.parse(localStorage.getItem(LOCAL_IELTS_KEY) ?? "{}") as Partial<LocalIeltsSettings>;
    return {
      enabled: raw.enabled === true,
      root:
        typeof raw.root === "string" && raw.root.trim()
          ? raw.root.trim()
          : DEFAULT_LOCAL_IELTS_ROOT,
    };
  } catch {
    return defaultSettings();
  }
}

export function saveLocalIeltsSettings(next: LocalIeltsSettings): void {
  try {
    localStorage.setItem(LOCAL_IELTS_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  emit(LOCAL_IELTS_EVENT);
}

export function useLocalIeltsSettings() {
  const [settings, setSettings] = useState<LocalIeltsSettings>(defaultSettings);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const load = () => {
      setSettings(loadLocalIeltsSettings());
      setReady(true);
    };
    load();
    window.addEventListener(LOCAL_IELTS_EVENT, load);
    window.addEventListener(EVENTS.settings, load);
    window.addEventListener("storage", load);
    return () => {
      window.removeEventListener(LOCAL_IELTS_EVENT, load);
      window.removeEventListener(EVENTS.settings, load);
      window.removeEventListener("storage", load);
    };
  }, []);

  return {
    settings,
    ready,
    update: (next: LocalIeltsSettings) => {
      saveLocalIeltsSettings(next);
      setSettings(next);
      setReady(true);
    },
  };
}

/** Convert a Windows path (file or folder) into a file:// URL with encoded segments. */
export function pathToFileUrl(path: string): string {
  const normalized = path.replace(/\\/g, "/").replace(/\/+$/, "");
  const parts = normalized.split("/").filter(Boolean);
  if (parts.length === 0) return "file:///";
  return `file:///${parts.map((p) => encodeURIComponent(p).replace(/%3A$/i, ":")).join("/")}`;
}

export function localCoursePath(root: string, relPath?: string): string {
  if (!relPath) return root.replace(/[\\/]+$/, "");
  return `${root.replace(/[\\/]+$/, "")}\\${relPath.replace(/^[\\/]+/, "")}`;
}

export function localCourseFileUrl(root: string, relPath?: string): string {
  return pathToFileUrl(localCoursePath(root, relPath));
}

/** `.url` (Windows Internet Shortcut) text for a local folder/file or the generated index. */
export function buildUrlShortcut(targetFileUrl: string): string {
  return `[InternetShortcut]\r\nURL=${targetFileUrl}\r\n`;
}

export function downloadTextFile(filename: string, text: string, mime = "text/plain;charset=utf-8"): void {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function copyLocalPath(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

/** Infer the IELTS skill from a task title/details, for module shortcuts. */
export function skillFromIeltsTask(title: string, details?: string): IeltsLocalSkill {
  const s = `${title} ${details ?? ""}`.toLowerCase();
  if (/\bwriting\s*(task\s*)?2\b|\btask 2\b|\bwriting t2\b|essay/.test(s)) return "writing-t2";
  if (/\bwriting\s*(task\s*)?1\b|\btask 1\b|\bwriting t1\b|chart|graph|process diagram|map/.test(s)) {
    return "writing-t1";
  }
  if (s.includes("speaking") || s.includes("interview")) return "speaking";
  if (s.includes("listening")) return "listening";
  if (s.includes("reading") || s.includes("passage") || s.includes("true/false")) return "reading";
  if (s.includes("grammar") || s.includes("sentence") || s.includes("tense")) return "grammar";
  if (s.includes("vocabulary") || s.includes("lexical") || s.includes("collocation")) return "vocabulary";
  if (s.includes("pronunciation") || s.includes("accent") || s.includes("phoneme")) return "pronunciation";
  return "general";
}
