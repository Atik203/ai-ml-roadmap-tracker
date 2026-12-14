"use client";

import { useState } from "react";
import { Download } from "lucide-react";

function safeParse(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "{}");
  } catch {
    return { _corrupt: true, key };
  }
}

export default function ExportProgress() {
  const [error, setError] = useState<string | null>(null);

  function exportJson() {
    try {
      const payload = {
        exportedAt: new Date().toISOString(),
        progress: safeParse("roadmap-progress-v1"),
        notes: safeParse("roadmap-notes-v1"),
        settings: safeParse("roadmap-settings-v1"),
      reviews: safeParse("roadmap-dsa-review-v1"),
      reviewMeta: safeParse("roadmap-dsa-review-meta-v1"),
      ieltsScores: safeParse("roadmap-ielts-scores-v1"),
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `roadmap-progress-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setError(null);
    } catch {
      setError("Export failed — browser storage could not be read. Nothing was downloaded.");
    }
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={exportJson}
        className="inline-flex items-center gap-1.5 rounded-full border border-neutral-300 bg-white px-4 py-2 text-sm font-semibold text-neutral-700 transition hover:border-emerald-600 hover:text-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none"
      >
        <Download className="size-4" aria-hidden /> Export progress (JSON)
      </button>
      {error && (
        <span role="status" className="text-sm font-medium text-red-700">
          {error}
        </span>
      )}
    </span>
  );
}
