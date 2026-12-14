"use client";

import { useEffect, useState } from "react";
import { EVENTS, emit } from "./storage-keys";

export const LOCAL_IELTS_KEY = "roadmap-local-ielts-v1";
export const LOCAL_IELTS_EVENT = "roadmap:local-ielts";
export const DEFAULT_LOCAL_IELTS_ROOT = "X:\\IELTS Advantage";
export const LOCAL_IELTS_INDEX_FILE = "course-index.html";
export const LOCAL_IELTS_GENERATOR_PATH = "scripts/build_local_ielts_index.py";
export const LOCAL_IELTS_BRIDGE_PORT = 8765;
export const LOCAL_IELTS_BRIDGE_BASE = `http://127.0.0.1:${LOCAL_IELTS_BRIDGE_PORT}`;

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

/**
 * Curated task-level shortcuts into the private course. Only these 22 anchor
 * tasks show a local chip when enabled; the Settings card exposes the rest.
 * Paths are relative to the local course root and are metadata only.
 */
export const IELTS_LOCAL_TASK_MAP: Record<string, { title: string; relPath: string }> = {
  "m1-w1-d4-ielts-writing-t2": {
    title: "Task 2 — Module 3: How to Think Like an Examiner",
    relPath: "11. IELTS Writing Academy VIP 2.0 PLUS\\02- Task 2\\05- Task 2- Module 3- How to Think Like an Examiner.ts",
  },
  "m1-w1-d1-ielts-writing-t1": {
    title: "Task 1 Academic — Module 2: Question Types and Marking Criteria",
    relPath: "11. IELTS Writing Academy VIP 2.0 PLUS\\03- Task 1 Academic\\01- Task 1 AC- Module 2- Question Types and Marking Criteria.ts",
  },
  "m1-w1-d5-ielts-speaking": {
    title: "Speaking — Module 2: How to Think Like an Examiner",
    relPath: "9. IELTS Speaking Academy VIP 2.0\\03- Marking Criteria\\01- Module 2- How to Think Like an Examiner.ts",
  },
  "m2-w5-d1-ielts-writing-t1": {
    title: "Task 1 Academic — Module 11: Process Questions",
    relPath: "11. IELTS Writing Academy VIP 2.0 PLUS\\03- Task 1 Academic\\19- Task 1 AC- Module 11- Process Questions.ts",
  },
  "m2-w6-d1-ielts-writing-t1": {
    title: "Task 1 Academic — Module 12: Maps Questions",
    relPath: "11. IELTS Writing Academy VIP 2.0 PLUS\\03- Task 1 Academic\\21- Task 1 AC- Module 12- Maps Questions.ts",
  },
  "m2-w5-d4-ielts-writing-t2": {
    title: "Task 2 — Module 2: Understand and Analyse ANY Task 2 Question",
    relPath: "11. IELTS Writing Academy VIP 2.0 PLUS\\02- Task 2\\03- Task 2- Module 2- Understand and Analyse ANY Task 2 Question.ts",
  },
  "m3-w9-d5-ielts-speaking": {
    title: "Speaking — Module 4: My Unique Part 2 Strategy",
    relPath: "9. IELTS Speaking Academy VIP 2.0\\04. Parts 1, 2 and 3\\03- Module 4- My Unique Part 2 Strategy.ts",
  },
  "m3-w9-d4-ielts-writing-t2": {
    title: "Task 2 — Module 10: Problems/Causes and Solutions",
    relPath: "11. IELTS Writing Academy VIP 2.0 PLUS\\02- Task 2\\19- Task 2- Module 10- ProblemsCauses and Solutions UPDATED.ts",
  },
  "m4-w14-d1-ielts-writing-t1": {
    title: "Task 1 Academic — Module 9: Multiple Graphs",
    relPath: "11. IELTS Writing Academy VIP 2.0 PLUS\\03- Task 1 Academic\\15- Task 1 AC- Module 9- Multiple Graphs.ts",
  },
  "m4-w16-d2-ielts-listening": {
    title: "Listening — Practice Test A",
    relPath: "6. IELTS Listening Academy VIP 2.0\\04. VIP Bonuses\\03. IELTS Advantage Practice Listening Tests\\Listening_Test_A_1_.pdf",
  },
  "m4-w16-d5-ielts-speaking": {
    title: "Speaking — Mock Test, Session 1",
    relPath: "9. IELTS Speaking Academy VIP 2.0\\08. Mock Speaking Tests\\01- Session 1.ts",
  },
  "m5-w17-d5-ielts-speaking": {
    title: "Speaking — Module 5: Everything About Part 3",
    relPath: "9. IELTS Speaking Academy VIP 2.0\\04. Parts 1, 2 and 3\\05- Module 5- Everything You Need to Know About Part 3.ts",
  },
  "m5-w17-d4-ielts-writing-t2": {
    title: "Task 2 — Module 6: Main Body Paragraphs",
    relPath: "11. IELTS Writing Academy VIP 2.0 PLUS\\02- Task 2\\11- Task 2- Module 6- Main Body Paragraphs UPDATED.ts",
  },
  "m5-w18-d3-ielts-reading": {
    title: "Reading — Matching Headings",
    relPath: "8. IELTS Reading Academy VIP 2.0\\02- The Question Types\\04- Matching Headings.ts",
  },
  "m6-w21-d4-ielts-writing-t2": {
    title: "Grammar — Marking Criteria, Common Errors & Proofreading",
    relPath: "5. IELTS Grammar Course VIP 2.0\\01. Grammar for IELTS\\01- Marking Criteria, Common Errors and Proofreading.ts",
  },
  "m6-w23-d5-ielts-speaking": {
    title: "Vocabulary — Live Lesson: Technology",
    relPath: "10. IELTS Vocabulary Course VIP 2.0\\05. More Topic-Specific Vocabulary Lessons\\Live Vocabulary Lesson - July 19th 2021 - Technology.docx",
  },
  "m6-w24-d1-ielts-writing-t1": {
    title: "Task 1 Academic — Module 8: Pie Charts and Tables",
    relPath: "11. IELTS Writing Academy VIP 2.0 PLUS\\03- Task 1 Academic\\13- Task 1 AC- Module 8- Pie Charts and Tables.ts",
  },
  "m7-w25-d4-ielts-writing-t2": {
    title: "Writing — 52 Task 2 Practice Questions (PDF)",
    relPath: "11. IELTS Writing Academy VIP 2.0 PLUS\\05- VIP Bonuses\\02. IELTS Advantage Practice Writing Tests\\IELTS_Advantage_Task_2_Practice_Questions.pdf",
  },
  "m7-w28-d1-ielts-writing-t1": {
    title: "Task 1 Academic — Module 4: Planning, Structure & Key Features",
    relPath: "11. IELTS Writing Academy VIP 2.0 PLUS\\03- Task 1 Academic\\05-  Task 1 AC- Module 4- Planning, Structure and Identifying Key Features.ts",
  },
  "m7-w27-d5-ielts-speaking": {
    title: "Pronunciation — Sentences and Pronunciation Features",
    relPath: "7. IELTS Pronunciation Course VIP 2.0\\02. The Fundamentals\\06- Sentences and Pronunciation Features.ts",
  },
  "m8-w31-d5-ielts-speaking": {
    title: "Speaking — Module 10: Practice and Final Test Day",
    relPath: "9. IELTS Speaking Academy VIP 2.0\\06. Final Thoughts\\01- Module 10- Practice and Final Test Day.ts",
  },
  "m8-w32-d3-ielts-reading": {
    title: "Reading — Practice Reading Test 1 (with key)",
    relPath: "8. IELTS Reading Academy VIP 2.0\\03- Bonus\\01- IELTS Advantage Practice Reading Tests\\Reading_Test_1.pdf",
  },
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

/** URL served by the optional local bridge (`python -m http.server`). */
export function localIeltsBridgeUrl(relPath?: string): string {
  const clean = (relPath ?? "").replace(/\\/g, "/").replace(/^\/+/, "").replace(/\/+$/, "");
  if (!clean) return `${LOCAL_IELTS_BRIDGE_BASE}/`;
  const encoded = clean.split("/").map((part) => encodeURIComponent(part)).join("/");
  return `${LOCAL_IELTS_BRIDGE_BASE}/${encoded}`;
}

/**
 * A double-clickable Windows launcher that serves the course on loopback and
 * opens the generated index. The hosted app cannot start processes, so this is
 * the reliable one-time-per-session step for opening lessons in a browser.
 */
export function buildLocalBridgeLauncher(root: string): string {
  const safeRoot = root.replace(/"/g, '\\"');
  return [
    "@echo off",
    "title IELTS Advantage local bridge",
    "where python >nul 2>nul",
    "if errorlevel 1 (",
    "  echo Python 3 is required. Install it from python.org and try again.",
    "  pause",
    "  exit /b 1",
    ")",
    `start "IELTS Advantage bridge" cmd /k python -m http.server ${LOCAL_IELTS_BRIDGE_PORT} --bind 127.0.0.1 --directory "${safeRoot}"`,
    "timeout /t 2 /nobreak >nul",
    `start "" "${LOCAL_IELTS_BRIDGE_BASE}/${LOCAL_IELTS_INDEX_FILE}"`,
  ].join("\r\n") + "\r\n";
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
