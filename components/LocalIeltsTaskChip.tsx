"use client";

import { useId, useState } from "react";
import { ArrowUpRight, Copy, FolderOpen, HardDrive, Link2, Play, X } from "lucide-react";
import { toast } from "sonner";
import Modal from "./Modal";
import {
  IELTS_LOCAL_TASK_MAP,
  LOCAL_IELTS_INDEX_FILE,
  buildUrlShortcut,
  copyLocalPath,
  downloadTextFile,
  localCourseFileUrl,
  localCoursePath,
  localIeltsBridgeUrl,
  useLocalIeltsSettings,
} from "@/lib/local-ielts";

/**
 * Optional owner-only shortcut for the 22 curated IELTS anchor tasks. Hidden
 * unless the learner explicitly enabled their local IELTS Advantage library in
 * Settings; other users never see local file paths. Nothing is uploaded.
 */
export default function LocalIeltsTaskChip({
  taskId,
  title,
}: {
  taskId: string;
  title: string;
}) {
  const { settings, ready } = useLocalIeltsSettings();
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const titleId = useId();

  const entry = IELTS_LOCAL_TASK_MAP[taskId];
  if (!ready || !settings.enabled || !entry) return null;

  const root = settings.root;
  const indexPath = localCoursePath(root, LOCAL_IELTS_INDEX_FILE);
  const indexFileUrl = localCourseFileUrl(root, LOCAL_IELTS_INDEX_FILE);
  const indexBridgeUrl = localIeltsBridgeUrl(LOCAL_IELTS_INDEX_FILE);
  const lessonPath = localCoursePath(root, entry.relPath);
  const lessonFileUrl = localCourseFileUrl(root, entry.relPath);
  const lessonBridgeUrl = localIeltsBridgeUrl(entry.relPath);
  const folderRel = entry.relPath.split("\\").slice(0, -1).join("\\");
  const folderPath = localCoursePath(root, folderRel);
  const folderBridgeUrl = `${localIeltsBridgeUrl(folderRel)}/`;
  const ext = (entry.relPath.split(".").pop() ?? "").toLowerCase();
  const format = ext === "pdf" ? "PDF" : ext === "docx" ? "DOCX" : ext === "ts" ? "TS video" : "video";

  const downloadShortcut = (targetUrl: string, filename: string) => {
    downloadTextFile(
      filename,
      buildUrlShortcut(targetUrl),
      "application/internet-shortcut",
    );
    setMsg("Shortcut downloaded — double-click it in Downloads to open.");
    toast.success("Shortcut downloaded", { description: "Double-click it in Downloads." });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-full border border-dashed border-accent/50 bg-accent-soft px-3 text-xs font-semibold text-accent transition hover:border-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
        title="Open your local IELTS Advantage lesson (owner-only; never uploaded)"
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
                <HardDrive className="size-3.5" aria-hidden /> Local lesson · owner-only
              </p>
              <h3 id={titleId} className="mt-1 text-base font-semibold text-ink">
                {entry.title}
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
            This file exists only on this device; nothing is uploaded or included in the
            public repo. The roadmap task is <span className="font-medium text-ink-2">{title}</span>.
          </p>

          <div className="mt-4 rounded-2xl border border-line bg-surface-2 p-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="chip chip-neutral">{format}</span>
              <span className="text-xs font-semibold text-ink-2">{entry.title}</span>
            </div>
            <p className="mt-1.5 break-all text-[11px] leading-relaxed text-ink-4">{lessonPath}</p>
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <a
              href={lessonBridgeUrl}
              title="Opens through the local bridge in this tab — start the bridge launcher in Settings first; use Back to return"
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-emerald-700 px-4 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              <Play className="size-4" aria-hidden /> Open lesson
            </a>
            <button
              type="button"
              onClick={() =>
                downloadShortcut(lessonFileUrl, `IELTS-Advantage-${taskId}.url`)
              }
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-line-2 bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              Lesson shortcut (.url)
            </button>
            <button
              type="button"
              onClick={async () => {
                const ok = await copyLocalPath(lessonPath);
                setMsg(ok ? "Lesson path copied ✓" : "Copy failed — select the path above.");
                if (ok) toast.success("Lesson path copied");
                else toast.error("Copy failed");
              }}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-line-2 bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              <Copy className="size-4" aria-hidden /> Copy lesson path
            </button>
            <a
              href={folderBridgeUrl}
              title="Opens the module folder through the local bridge in this tab; use Back to return"
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-line-2 bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              <FolderOpen className="size-4" aria-hidden /> Open module folder
            </a>
            <a
              href={indexBridgeUrl}
              title="Opens the searchable course index through the local bridge in this tab; use Back to return"
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-line-2 bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              <Link2 className="size-4" aria-hidden /> Full course index
            </a>
            <button
              type="button"
              onClick={() =>
                downloadShortcut(indexFileUrl, "IELTS-Advantage-index.url")
              }
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-line-2 bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              Index shortcut (.url)
            </button>
            <a
              href="/settings#ielts-local"
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-line-2 bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none sm:col-span-2"
            >
              Manage local course <ArrowUpRight className="size-3.5" aria-hidden />
            </a>
          </div>

          <p className="mt-3 text-[11px] leading-relaxed text-ink-4">
            “Open” uses the local bridge at <code>127.0.0.1:8765</code>; start the bridge launcher
            from Settings → IELTS once per session. If it is not running, double-click the
            downloaded <strong>.url</strong> shortcut or paste the copied path into Explorer/VLC.
            The generated <code>{LOCAL_IELTS_INDEX_FILE}</code> lists every lesson and PDF with a
            search box.
          </p>
          {msg && (
            <p role="status" className="mt-2 text-xs font-medium text-accent">
              {msg}
            </p>
          )}
          <p className="mt-2 break-all text-[10px] text-ink-4">
            Module: {folderPath} · Index: {indexPath}
          </p>
        </Modal>
      )}
    </>
  );
}
