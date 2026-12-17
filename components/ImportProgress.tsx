"use client";

import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import { toast } from "sonner";
import { EVENTS, STORAGE_KEYS, emit } from "@/lib/storage-keys";
import { requestSync, type TaskStatus } from "@/lib/progress";
import { parseYmd } from "@/lib/dates";
import { normalizeScheduleMode, normalizeWeekShape } from "@/lib/schedule";

const VALID_STATUSES: TaskStatus[] = ["todo", "in_progress", "done", "skipped"];

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function readMetaOwner(key: string): string | undefined {
  try {
    const raw = JSON.parse(localStorage.getItem(key) ?? "{}") as { owner?: unknown };
    return typeof raw.owner === "string" ? raw.owner : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Restore an export (see ExportProgress): writes progress, notes, settings,
 * reviews, scores, activity, books/projects and week reviews back to local
 * storage, stamps sync metadata so the imported state wins LWW merges and
 * pushes to Supabase, and broadcasts events to every mounted hook.
 */
export default function ImportProgress() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  async function onFile(file: File) {
    setMessage(null);
    setIsError(false);
    let payload: unknown;
    try {
      payload = JSON.parse(await file.text());
    } catch {
      setIsError(true);
      setMessage("That file is not valid JSON — nothing was imported.");
      toast.error("Import failed", { description: "That file is not valid JSON." });
      return;
    }
    if (!isPlainObject(payload) || !isPlainObject(payload.progress)) {
      setIsError(true);
      setMessage("Not a roadmap backup (missing progress object) — nothing was imported.");
      toast.error("Import failed", { description: "Not a roadmap backup — missing progress object." });
      return;
    }
    const ok = window.confirm(
      "Import this backup? It replaces the progress, notes, settings, reviews, scores and study logs currently stored on this device.",
    );
    if (!ok) return;
    try {
      const now = new Date().toISOString();
      const progress: Record<string, TaskStatus> = {};
      for (const [id, status] of Object.entries(payload.progress)) {
        if (typeof status === "string" && (VALID_STATUSES as string[]).includes(status)) {
          progress[id] = status as TaskStatus;
        }
      }
      localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(progress));
      const notes = isPlainObject(payload.notes) ? payload.notes : {};
      localStorage.setItem(STORAGE_KEYS.notes, JSON.stringify(notes));

      // Stamp every imported task as locally edited "now" so remote pull-merge
      // does not replace it with older server rows, and login sync pushes it.
      const progressMeta: Record<string, string> = {};
      for (const id of Object.keys(progress)) progressMeta[id] = now;
      const prevOwner = readMetaOwner(STORAGE_KEYS.progressMeta);
      if (prevOwner) progressMeta["__owner"] = prevOwner;
      localStorage.setItem(STORAGE_KEYS.progressMeta, JSON.stringify(progressMeta));

      // Settings (sanitised).
      const rawSettings = isPlainObject(payload.settings) ? payload.settings : {};
      const startDate =
        typeof rawSettings.startDate === "string" && parseYmd(rawSettings.startDate)
          ? rawSettings.startDate
          : null;
      const weeklyHours =
        typeof rawSettings.weeklyHours === "number" && rawSettings.weeklyHours >= 1 && rawSettings.weeklyHours <= 60
          ? rawSettings.weeklyHours
          : null;
      const ieltsTarget =
        typeof rawSettings.ieltsTarget === "number" && rawSettings.ieltsTarget >= 4 && rawSettings.ieltsTarget <= 9
          ? rawSettings.ieltsTarget
          : null;
      const scheduleMode = normalizeScheduleMode(rawSettings.scheduleMode);
      const weekShape = normalizeWeekShape(rawSettings.weekShape);
      const nextSettings = { startDate, weeklyHours, ieltsTarget, scheduleMode, weekShape };
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(nextSettings));
      const settingsOwner = readMetaOwner(STORAGE_KEYS.settingsMeta);
      localStorage.setItem(
        STORAGE_KEYS.settingsMeta,
        JSON.stringify({ updatedAt: now, ...(settingsOwner ? { owner: settingsOwner } : {}) }),
      );

      // DSA spaced reviews + fresh LWW timestamps.
      let reviewCount = 0;
      if (isPlainObject(payload.reviews)) {
        const reviews: Record<string, unknown> = {};
        const reviewMeta: Record<string, string> = {};
        for (const [taskId, raw] of Object.entries(payload.reviews)) {
          if (!isPlainObject(raw) || typeof raw.due !== "string" || !parseYmd(raw.due.slice(0, 10))) continue;
          const due = raw.due.slice(0, 10);
          reviews[taskId] = {
            due,
            label: typeof raw.label === "string" && raw.label ? raw.label : taskId,
            step: typeof raw.step === "number" ? raw.step : 3,
            reps: typeof raw.reps === "number" ? raw.reps : 0,
            ...(typeof raw.lastGrade === "string" ? { lastGrade: raw.lastGrade } : {}),
          };
          reviewMeta[taskId] = now;
          reviewCount += 1;
        }
        const reviewOwner = readMetaOwner(STORAGE_KEYS.reviewMeta);
        if (reviewOwner) reviewMeta["__owner"] = reviewOwner;
        localStorage.setItem(STORAGE_KEYS.reviews, JSON.stringify(reviews));
        localStorage.setItem(STORAGE_KEYS.reviewMeta, JSON.stringify(reviewMeta));
      } else if (payload.reviews === undefined) {
        // Older backups did not include reviews: leave existing reviews intact.
      }

      let scoreCount = 0;
      if (Array.isArray(payload.ieltsScores)) {
        const scores = payload.ieltsScores.filter(
          (e): e is Record<string, unknown> =>
            isPlainObject(e) &&
            typeof e.week === "number" &&
            e.week >= 1 &&
            e.week <= 32 &&
            typeof e.skill === "string" &&
            typeof e.band === "number" &&
            e.band >= 3 &&
            e.band <= 9,
        );
        scoreCount = scores.length;
        localStorage.setItem(STORAGE_KEYS.ielts, JSON.stringify(scores));
      }

      const copyObject = (key: string, value: unknown) => {
        if (isPlainObject(value)) localStorage.setItem(key, JSON.stringify(value));
      };
      copyObject(STORAGE_KEYS.activity, payload.activity);
      copyObject(STORAGE_KEYS.focus, payload.focus);
      copyObject(STORAGE_KEYS.weekReviews, payload.weekReviews);
      copyObject(STORAGE_KEYS.bookProgress, payload.bookProgress);
      copyObject(STORAGE_KEYS.projectChecks, payload.projectChecks);
      copyObject(STORAGE_KEYS.projectArtifacts, payload.projectArtifacts);
      copyObject(STORAGE_KEYS.quiz, payload.quiz);

      for (const ev of Object.values(EVENTS)) emit(ev);
      requestSync();

      const taskCount = Object.keys(progress).length;
      const noteCount = Object.keys(notes).length;
      const summary = `${taskCount} task status${taskCount === 1 ? "" : "es"} · ${noteCount} note${noteCount === 1 ? "" : "s"} · ${reviewCount} review${reviewCount === 1 ? "" : "s"} · ${scoreCount} IELTS score${scoreCount === 1 ? "" : "s"}`;
      setMessage(`Imported ✓ ${summary}. Sync will push if you are signed in.`);
      toast.success("Backup imported", { description: `${summary}. Sync will push when signed in.` });
    } catch {
      setIsError(true);
      setMessage("Import failed — browser storage could not be written.");
      toast.error("Import failed", { description: "Browser storage could not be written." });
    }
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-3">
      <input
        ref={inputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        aria-label="Choose a roadmap backup JSON file to import"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void onFile(f);
          e.target.value = "";
        }}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line-2 bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
      >
        <Upload className="size-4" aria-hidden /> Import progress (JSON)
      </button>
      {message && (
        <span
          role="status"
          className={isError ? "text-sm font-medium text-danger" : "text-sm font-medium text-accent"}
        >
          {message}
        </span>
      )}
    </span>
  );
}
