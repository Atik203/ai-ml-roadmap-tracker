"use client";

import { useId, useState } from "react";
import { ArrowUpRight, Copy, FolderOpen, HardDrive, Link2, X } from "lucide-react";
import Modal from "./Modal";
import {
  IELTS_LOCAL_MODULES,
  LOCAL_IELTS_INDEX_FILE,
  buildUrlShortcut,
  copyLocalPath,
  downloadTextFile,
  localCourseFileUrl,
  localCoursePath,
  skillFromIeltsTask,
  useLocalIeltsSettings,
} from "@/lib/local-ielts";

/**
 * Optional owner-only local-course chip for IELTS tasks. Hidden unless the
 * learner explicitly enabled their local IELTS Advantage library in Settings;
 * other users never see local file paths. The local files are never uploaded.
 */
export default function LocalIeltsTaskChip({
  title,
  details,
}: {
  title: string;
  details?: string;
}) {
  const { settings, ready } = useLocalIeltsSettings();
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const titleId = useId();

  if (!ready || !settings.enabled) return null;

  const skill = skillFromIeltsTask(title, details);
  const moduleInfo = skill === "general" ? null : IELTS_LOCAL_MODULES[skill];
  const root = settings.root;
  const indexPath = localCoursePath(root, LOCAL_IELTS_INDEX_FILE);
  const indexUrl = localCourseFileUrl(root, LOCAL_IELTS_INDEX_FILE);
  const modulePath = moduleInfo ? localCoursePath(root, moduleInfo.relPath) : root;
  const moduleUrl = moduleInfo ? localCourseFileUrl(root, moduleInfo.relPath) : localCourseFileUrl(root);
  const label = moduleInfo?.label ?? "IELTS Advantage course";

  const downloadShortcut = (targetUrl: string, filename: string) => {
    downloadTextFile(
      filename,
      buildUrlShortcut(targetUrl),
      "application/internet-shortcut",
    );
    setMsg("Shortcut downloaded — double-click it in Downloads to open.");
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-full border border-dashed border-accent/50 bg-accent-soft px-3 text-xs font-semibold text-accent transition hover:border-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
        title="Open your local IELTS Advantage course (owner-only files; never uploaded)"
      >
        <HardDrive className="size-3.5" aria-hidden /> IELTS Advantage · local
      </button>

      {open && (
        <Modal
          labelledBy={titleId}
          onClose={() => {
            setOpen(false);
            setMsg(null);
          }}
          className="max-w-lg"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-accent uppercase">
                <HardDrive className="size-3.5" aria-hidden /> Local course · owner-only
              </p>
              <h3 id={titleId} className="mt-1 text-base font-semibold text-ink">
                IELTS Advantage — {label}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setMsg(null);
              }}
              aria-label="Close local course dialog"
              className="grid size-11 shrink-0 place-items-center rounded-lg text-ink-4 transition hover:bg-surface-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-ink-3">
            These files exist only on this device; nothing is uploaded or included in the
            public repo. Other learners keep the normal web resources.
          </p>

          <div className="mt-4 rounded-2xl border border-line bg-surface-2 p-3.5">
            <p className="text-xs font-semibold text-ink-2">{label}</p>
            <p className="mt-1 break-all text-[11px] leading-relaxed text-ink-4">{modulePath}</p>
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <a
              href={moduleUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-emerald-700 px-4 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              <FolderOpen className="size-4" aria-hidden /> Open module
            </a>
            <a
              href={indexUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-line-2 bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              <Link2 className="size-4" aria-hidden /> Open course index
            </a>
            <button
              type="button"
              onClick={() =>
                downloadShortcut(moduleUrl, "IELTS-Advantage-module.url")
              }
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-line-2 bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              Module shortcut (.url)
            </button>
            <button
              type="button"
              onClick={() =>
                downloadShortcut(indexUrl, "IELTS-Advantage-index.url")
              }
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-line-2 bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              Index shortcut (.url)
            </button>
            <button
              type="button"
              onClick={async () => {
                const ok = await copyLocalPath(modulePath);
                setMsg(ok ? "Module path copied ✓" : "Copy failed — select the path above.");
              }}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-line-2 bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              <Copy className="size-4" aria-hidden /> Copy module path
            </button>
            <a
              href="/settings#ielts-local"
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-line-2 bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              Manage local course <ArrowUpRight className="size-3.5" aria-hidden />
            </a>
          </div>

          <p className="mt-3 text-[11px] leading-relaxed text-ink-4">
            Browsers often block <code>file://</code> links from a website. If “Open” does
            nothing, double-click the downloaded <strong>.url</strong> shortcut or paste the
            copied path into Explorer. The generated <code>{LOCAL_IELTS_INDEX_FILE}</code> lists
            every lesson and PDF with a search box.
          </p>
          {msg && (
            <p role="status" className="mt-2 text-xs font-medium text-accent">
              {msg}
            </p>
          )}
          <p className="mt-2 break-all text-[10px] text-ink-4">Index: {indexPath}</p>
        </Modal>
      )}
    </>
  );
}
