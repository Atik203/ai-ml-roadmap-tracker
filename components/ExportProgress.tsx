"use client";

import { Download } from "lucide-react";

export default function ExportProgress() {
  function exportJson() {
    const payload = {
      exportedAt: new Date().toISOString(),
      progress: JSON.parse(localStorage.getItem("roadmap-progress-v1") ?? "{}"),
      settings: JSON.parse(localStorage.getItem("roadmap-settings-v1") ?? "{}"),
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
  }

  return (
    <button
      type="button"
      onClick={exportJson}
      className="inline-flex items-center gap-1.5 rounded-full border border-neutral-300 bg-white px-4 py-2 text-sm font-semibold text-neutral-700 transition hover:border-emerald-600 hover:text-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none"
    >
      <Download className="size-4" aria-hidden /> Export progress (JSON)
    </button>
  );
}
