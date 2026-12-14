"use client";

import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import { PROGRESS_EVENT } from "@/lib/progress";
import { SETTINGS_EVENT } from "@/lib/settings";

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/**
 * Restore a junction export (see ExportProgress): writes progress, reflection
 * notes and settings back to local storage and broadcasts change events so
 * every mounted hook refreshes. Server sync (when logged in) then reconciles.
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
      return;
    }
    if (!isPlainObject(payload) || !isPlainObject(payload.progress)) {
      setIsError(true);
      setMessage("Not a roadmap backup (missing progress object) — nothing was imported.");
      return;
    }
    const ok = window.confirm(
      "Import this backup? It replaces the progress, notes and settings currently stored on this device.",
    );
    if (!ok) return;
    try {
      localStorage.setItem("roadmap-progress-v1", JSON.stringify(payload.progress));
      if (isPlainObject(payload.notes)) {
        localStorage.setItem("roadmap-notes-v1", JSON.stringify(payload.notes));
      }
      if (isPlainObject(payload.settings)) {
        localStorage.setItem("roadmap-settings-v1", JSON.stringify(payload.settings));
      }
      if (isPlainObject(payload.reviews)) {
        localStorage.setItem("roadmap-dsa-review-v1", JSON.stringify(payload.reviews));
      }
      if (isPlainObject(payload.reviewMeta)) {
        localStorage.setItem("roadmap-dsa-review-meta-v1", JSON.stringify(payload.reviewMeta));
      }
      if (Array.isArray(payload.ieltsScores)) {
        localStorage.setItem("roadmap-ielts-scores-v1", JSON.stringify(payload.ieltsScores));
      }
      window.dispatchEvent(new Event(PROGRESS_EVENT));
      window.dispatchEvent(new Event(SETTINGS_EVENT));
      setMessage("Imported ✓ — refresh any open week pages if counts look stale.");
    } catch {
      setIsError(true);
      setMessage("Import failed — browser storage could not be written.");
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
        className="inline-flex items-center gap-1.5 rounded-full border border-neutral-300 bg-white px-4 py-2 text-sm font-semibold text-neutral-700 transition hover:border-emerald-600 hover:text-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none"
      >
        <Upload className="size-4" aria-hidden /> Import progress (JSON)
      </button>
      {message && (
        <span role="status" className={isError ? "text-sm font-medium text-red-700" : "text-sm font-medium text-emerald-700"}>
          {message}
        </span>
      )}
    </span>
  );
}
