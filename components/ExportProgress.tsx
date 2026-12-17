"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { STORAGE_KEYS } from "@/lib/storage-keys";
import { normalizeSettingsForBackup } from "@/lib/backup";
import { localDateStr } from "@/lib/dates";

function safeParse(key: string, fallback: unknown): unknown {
  try {
    const raw = localStorage.getItem(key);
    if (raw == null) return fallback;
    return JSON.parse(raw) as unknown;
  } catch {
    return fallback;
  }
}

export default function ExportProgress() {
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function exportJson() {
    try {
      const payload = {
        app: "ai-ml-roadmap-tracker",
        version: 2,
        exportedAt: new Date().toISOString(),
        progress: safeParse(STORAGE_KEYS.progress, {}),
        notes: safeParse(STORAGE_KEYS.notes, {}),
        settings: normalizeSettingsForBackup(safeParse(STORAGE_KEYS.settings, {})),
        reviews: safeParse(STORAGE_KEYS.reviews, {}),
        ieltsScores: safeParse(STORAGE_KEYS.ielts, []),
        activity: safeParse(STORAGE_KEYS.activity, {}),
        focus: safeParse(STORAGE_KEYS.focus, {}),
        weekReviews: safeParse(STORAGE_KEYS.weekReviews, {}),
        bookProgress: safeParse(STORAGE_KEYS.bookProgress, {}),
        projectChecks: safeParse(STORAGE_KEYS.projectChecks, {}),
        projectArtifacts: safeParse(STORAGE_KEYS.projectArtifacts, {}),
        quiz: safeParse(STORAGE_KEYS.quiz, {}),
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `roadmap-progress-${localDateStr()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setError(null);
      setMessage("Backup exported ✓");
      toast.success("Backup exported", { description: "Your JSON backup downloaded." });
      window.setTimeout(() => setMessage(null), 3000);
    } catch {
      setMessage(null);
      setError("Export failed — browser storage could not be read. Nothing was downloaded.");
      toast.error("Export failed", { description: "Browser storage could not be read. Nothing was downloaded." });
    }
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={exportJson}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line-2 bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
      >
        <Download className="size-4" aria-hidden /> Export progress (JSON)
      </button>
      {message && (
        <span role="status" className="text-sm font-medium text-accent">
          {message}
        </span>
      )}
      {error && (
        <span role="status" className="text-sm font-medium text-danger">
          {error}
        </span>
      )}
    </span>
  );
}
