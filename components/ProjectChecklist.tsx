"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CheckCircle2, Link2 } from "lucide-react";
import {
  isSafeArtifactUrl,
  loadProjectArtifacts,
  loadProjectChecks,
  saveProjectArtifact,
  toggleProjectCheck,
} from "@/lib/project-progress";
import { EVENTS } from "@/lib/storage-keys";

export type ProjectItem = {
  key: string;
  label: string;
  tag?: string;
  /** Optional DOM id so other surfaces can deep-link straight to this row. */
  anchorId?: string;
};

const DEFAULT_ARTIFACT_HINT =
  "Link one artifact a reviewer can open: a repo with a README and clean-checkout steps, a live demo, or a written report. A folder of drafts is not evidence.";

/**
 * Tickable milestone / deliverable list for a Tier 1 or Tier 2 project, plus
 * an optional https artifact link. Stored locally (roadmap-project-* keys) and
 * included in JSON + Markdown exports.
 */
export default function ProjectChecklist({
  projectId,
  items,
  tone = "light",
  artifactLabel = "Artifact link (repo, demo or report)",
  artifactPlaceholder = "https://github.com/you/your-artifact",
  artifactHint = DEFAULT_ARTIFACT_HINT,
}: {
  projectId: string;
  items: ProjectItem[];
  tone?: "light" | "dark";
  artifactLabel?: string;
  artifactPlaceholder?: string;
  artifactHint?: string;
}) {
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const [savedUrl, setSavedUrl] = useState("");
  const [urlDraft, setUrlDraft] = useState("");
  const [urlError, setUrlError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);
  const dirtyUrlRef = useRef(false);
  const baseId = useId();

  useEffect(() => {
    const load = () => {
      setChecks(loadProjectChecks());
      const arts = loadProjectArtifacts();
      setSavedUrl(arts[projectId] ?? "");
      if (!dirtyUrlRef.current) setUrlDraft(arts[projectId] ?? "");
    };
    load();
    window.addEventListener(EVENTS.projects, load);
    window.addEventListener("storage", load);
    return () => {
      window.removeEventListener(EVENTS.projects, load);
      window.removeEventListener("storage", load);
    };
  }, [projectId]);

  const done = items.filter((i) => checks[`${projectId}:${i.key}`]).length;
  const dark = tone === "dark";

  const saveUrl = () => {
    const clean = urlDraft.trim();
    if (clean) {
      try {
        const parsed = new URL(clean);
        if (parsed.protocol !== "https:") throw new Error("protocol");
      } catch {
        setUrlError("Enter a full https:// link (or leave empty to clear it).");
        return;
      }
    }
    setUrlError(null);
    saveProjectArtifact(projectId, clean);
    setSavedUrl(clean);
    dirtyUrlRef.current = false;
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 2000);
  };

  return (
    <div className="mt-4">
      <div className="flex items-center justify-between gap-2 text-xs font-semibold tracking-wide uppercase">
        <span className={dark ? "text-white/60" : "text-ink-4"}>Checklist</span>
        <span className={`tabular-nums ${dark ? "text-emerald-300" : "text-accent"}`}>
          {done}/{items.length} done
        </span>
      </div>
      <ul className={`mt-2 space-y-1 ${dark ? "" : ""}`}>
        {items.map((item) => {
          const key = `${projectId}:${item.key}`;
          const checked = checks[key] === true;
          const inputId = `${baseId}-${item.key}`;
          return (
            <li key={item.key} id={item.anchorId} className="scroll-mt-28">
              <label
                htmlFor={inputId}
                className={`flex cursor-pointer items-start gap-2.5 rounded-xl px-2.5 py-2 text-sm leading-relaxed transition ${
                  dark
                    ? "text-white/80 hover:bg-white/5"
                    : "text-ink-2 hover:bg-surface-2"
                }`}
              >
                <input
                  id={inputId}
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleProjectCheck(key)}
                  className="mt-0.5 size-4 shrink-0 accent-emerald-600"
                />
                <span className={`min-w-0 flex-1 ${checked ? (dark ? "text-white/45 line-through" : "text-ink-4 line-through") : ""}`}>
                  {item.tag && (
                    <span className={`mr-2 font-bold ${dark ? "text-emerald-300" : "text-accent"}`}>{item.tag}</span>
                  )}
                  {item.label}
                  {checked && <CheckCircle2 className="ml-1.5 inline size-3.5 opacity-70" aria-hidden />}
                </span>
              </label>
            </li>
          );
        })}
      </ul>

      <form
        className="mt-3 flex flex-wrap items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          saveUrl();
        }}
      >
        <label className="min-w-48 flex-1 text-xs font-semibold" htmlFor={`${baseId}-artifact`}>
          <span className={dark ? "text-white/70" : "text-ink-2"}>{artifactLabel}</span>
          <input
            id={`${baseId}-artifact`}
            name={`artifact-${projectId}`}
            type="url"
            inputMode="url"
            autoComplete="off"
            value={urlDraft}
            aria-invalid={urlError ? true : undefined}
            aria-describedby={`${baseId}-artifact-hint${urlError ? ` ${baseId}-artifact-error` : ""}`}
            onChange={(e) => {
              dirtyUrlRef.current = true;
              setUrlDraft(e.target.value);
              if (urlError) setUrlError(null);
            }}
            placeholder={artifactPlaceholder}
            className={`mt-1.5 block min-h-11 w-full rounded-xl border px-3 py-2 text-sm focus:border-accent focus:ring-2 focus:ring-accent/30 focus:outline-none ${
              dark
                ? "border-white/15 bg-white/5 text-white placeholder:text-white/40"
                : "border-line-2 bg-surface text-ink placeholder:text-ink-4"
            }`}
          />
        </label>
        <button
          type="submit"
          className={`inline-flex min-h-11 items-center rounded-full px-4 text-xs font-semibold transition focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none ${
            dark
              ? "bg-emerald-500 text-emerald-950 hover:bg-emerald-400"
              : "border border-line-2 bg-surface text-ink-2 hover:border-accent hover:text-accent"
          }`}
        >
          Save link
        </button>
        {savedUrl && isSafeArtifactUrl(savedUrl) && (
          <a
            href={savedUrl}
            target="_blank"
            rel="noreferrer"
            className={`inline-flex min-h-11 max-w-full items-center gap-1.5 truncate rounded-full px-3 text-xs font-semibold underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none ${
              dark ? "text-emerald-300" : "text-accent"
            }`}
          >
            <Link2 className="size-3.5 shrink-0" aria-hidden /> Open artifact
            <span className="sr-only">(opens in new tab)</span>
          </a>
        )}
        {justSaved && (
          <span role="status" className={`text-xs font-medium ${dark ? "text-emerald-300" : "text-accent"}`}>
            Link saved ✓
          </span>
        )}
        {urlError && (
          <span id={`${baseId}-artifact-error`} role="alert" className={`w-full text-xs font-medium ${dark ? "text-amber-300" : "text-danger"}`}>
            {urlError}
          </span>
        )}
        <p
          id={`${baseId}-artifact-hint`}
          className={`mt-1 basis-full text-xs leading-relaxed ${dark ? "text-white/65" : "text-ink-4"}`}
        >
          {artifactHint}
        </p>
      </form>
    </div>
  );
}
