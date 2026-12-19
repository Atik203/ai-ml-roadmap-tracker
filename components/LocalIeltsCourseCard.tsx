"use client";

import { useId, useState } from "react";
import {
  Copy,
  ExternalLink,
  FolderOpen,
  Globe2,
  HardDrive,
  RefreshCw,
  Video,
} from "lucide-react";
import { toast } from "sonner";
import { GITHUB_REPO } from "@/lib/repo";
import SettingsDetails from "./SettingsDetails";
import {
  DEFAULT_LOCAL_IELTS_ROOT,
  IELTS_LOCAL_MODULES,
  LOCAL_IELTS_GENERATOR_PATH,
  LOCAL_IELTS_INDEX_FILE,
  buildLocalBridgeLauncher,
  buildUrlShortcut,
  copyLocalPath,
  downloadTextFile,
  localCourseFileUrl,
  localCoursePath,
  localIeltsBridgeUrl,
  useLocalIeltsSettings,
} from "@/lib/local-ielts";

/**
 * Settings card for the owner's private IELTS Advantage download. Off by
 * default: other users never see file shortcuts. Only local paths are stored
 * in this browser; the media/PDFs are never uploaded or committed.
 */
export default function LocalIeltsCourseCard() {
  const { settings, ready, update } = useLocalIeltsSettings();
  const [rootDraft, setRootDraft] = useState(settings.root);
  const [msg, setMsg] = useState<string | null>(null);
  const baseId = useId();

  if (!ready) {
    return (
      <section id="ielts-local" className="rounded-3xl border border-line bg-surface p-5 sm:p-6">
        <div className="h-5 w-48 animate-pulse rounded bg-surface-2" aria-hidden />
        <span className="sr-only" role="status">Loading local course settings…</span>
      </section>
    );
  }

  const root = settings.root;
  const indexPath = localCoursePath(root, LOCAL_IELTS_INDEX_FILE);
  const indexUrl = localCourseFileUrl(root, LOCAL_IELTS_INDEX_FILE);
  const bridgeIndexUrl = localIeltsBridgeUrl(LOCAL_IELTS_INDEX_FILE);
  const folderUrl = localCourseFileUrl(root);
  const enabled = settings.enabled;

  const copy = async (text: string, label: string) => {
    const ok = await copyLocalPath(text);
    setMsg(ok ? `${label} copied ✓` : "Copy failed — select the path manually.");
    if (ok) toast.success(`${label} copied`);
    else toast.error("Copy failed", { description: "Select the path and copy it manually." });
  };

  const shortcut = (targetUrl: string, filename: string, label: string) => {
    downloadTextFile(filename, buildUrlShortcut(targetUrl), "application/internet-shortcut");
    setMsg(`${label} shortcut downloaded — double-click it in Downloads.`);
    toast.success(`${label} shortcut downloaded`, { description: "Double-click it in Downloads to open." });
  };

  const downloadBridgeLauncher = () => {
    downloadTextFile(
      "Start-IELTS-Advantage-bridge.bat",
      buildLocalBridgeLauncher(root),
      "application/bat",
    );
    setMsg("Bridge launcher downloaded — double-click it once.");
    toast.success("Bridge launcher downloaded", {
      description: "Double-click the .bat once; Windows may ask for permission.",
    });
  };

  const openBridge = () => {
    setMsg("Opening the local bridge in this tab — use Back to return.");
  };

  return (
    <section
      id="ielts-local"
      aria-labelledby={`${baseId}-title`}
      className="scroll-mt-28 rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-accent uppercase">
            <HardDrive className="size-3.5" aria-hidden /> Optional · owner-only files
          </p>
          <h2 id={`${baseId}-title`} className="font-display mt-1 text-xl font-semibold text-ink">
            IELTS Advantage (local copy)
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-3">
            Optional shortcuts to local course files; nothing is uploaded or synced.
          </p>
          <SettingsDetails summary="About the local IELTS library" className="mt-0.5 max-w-2xl">
            <p>
              If you downloaded the IELTS Advantage VIP course on this PC, enable local shortcuts
              to open its Writing, Speaking, Listening, Reading, Grammar, Vocabulary and
              Pronunciation modules. <span className="text-ink-4">Files stay on this device — they are
              never uploaded, synced or committed to the public repo.</span> Off by default, so other
              learners never see broken local links.
            </p>
          </SettingsDetails>
        </div>
        <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-line-2 bg-surface px-4 text-xs font-semibold text-ink-2 transition hover:border-accent focus-within:ring-2 focus-within:ring-accent">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => {
              update({ ...settings, enabled: e.target.checked });
              setRootDraft(settings.root);
              setMsg(null);
            }}
            className="size-4 accent-emerald-600"
          />
          Enable on this device
        </label>
      </div>

      {!enabled ? (
        <div className="mt-4 rounded-2xl border border-dashed border-line-2 bg-surface-2 px-4 py-3">
          <p className="text-xs leading-relaxed text-ink-3">
            Course not enabled — turn on only on a device that has the files.
          </p>
          <SettingsDetails summary="What enabling does" className="mt-0.5">
            <p>
              The course is not bundled. When enabled, the 22 curated IELTS anchor tasks show a small
              “IELTS Advantage · local” chip in their resources, and this card can download the local
              bridge, folder/index shortcuts or copy paths into Explorer. Do not enable this on a device
              that does not have the files.
            </p>
          </SettingsDetails>
        </div>
      ) : (
        <>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end">
            <label htmlFor={`${baseId}-root`} className="block flex-1 text-xs font-semibold text-ink-2">
              Local course root folder
              <input
                id={`${baseId}-root`}
                name="ielts-local-root"
                type="text"
                value={rootDraft}
                onChange={(e) => setRootDraft(e.target.value)}
                onBlur={() => {
                  if (rootDraft.trim() && rootDraft.trim() !== settings.root) {
                    update({ ...settings, root: rootDraft.trim() });
                  }
                }}
                placeholder={DEFAULT_LOCAL_IELTS_ROOT}
                className="mt-1.5 block min-h-11 w-full rounded-xl border border-line-2 bg-surface px-3 text-sm text-ink focus:border-accent focus:ring-2 focus:ring-accent/30 focus:outline-none"
              />
            </label>
            <button
              type="button"
              onClick={() => {
                const nextRoot = rootDraft.trim() || DEFAULT_LOCAL_IELTS_ROOT;
                update({ ...settings, root: nextRoot });
                setRootDraft(nextRoot);
                setMsg("Root folder saved ✓");
              }}
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-emerald-700 px-4 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              Save root
            </button>
          </div>
          <p className="mt-1.5 break-all text-xs text-ink-4">
            Default: {DEFAULT_LOCAL_IELTS_ROOT} · index: {indexPath}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={downloadBridgeLauncher}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-emerald-700 px-4 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              <Globe2 className="size-4" aria-hidden /> Bridge launcher (.bat)
            </button>
            <a
              href={bridgeIndexUrl}
              onClick={openBridge}
              title="Opens the local bridge in this tab — start the bridge launcher first; use Back to return"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line-2 bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              <Video className="size-4" aria-hidden /> Open index (bridge)
            </a>
            <button
              type="button"
              onClick={() => void copy(root, "Course folder path")}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line-2 bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              <Copy className="size-4" aria-hidden /> Copy folder path
            </button>
            <button
              type="button"
              onClick={() => shortcut(folderUrl, "IELTS-Advantage-folder.url", "Folder")}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line-2 bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              <FolderOpen className="size-4" aria-hidden /> Folder shortcut (.url)
            </button>
            <a
              href={indexUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line-2 bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
              title="Direct file link; browsers may block it. Use the bridge or the .url shortcut."
            >
              <Video className="size-4" aria-hidden /> File index
            </a>
            <button
              type="button"
              onClick={() => shortcut(indexUrl, "IELTS-Advantage-index.url", "Index")}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line-2 bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              Index shortcut (.url)
            </button>
            <a
              href={`${GITHUB_REPO}/blob/main/${LOCAL_IELTS_GENERATOR_PATH}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line-2 bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              <RefreshCw className="size-4" aria-hidden /> Index generator
              <ExternalLink className="size-3" aria-hidden />
            </a>
          </div>

          <div className="mt-3 rounded-2xl border border-dashed border-line-2 bg-surface-2 px-4 py-3">
            <p className="text-xs leading-relaxed text-ink-3">
              Double-click the launcher once per session to open local files.
            </p>
            <SettingsDetails summary="Why a bridge?" className="mt-0.5">
              <p>
                A hosted HTTPS page cannot
                open <code>file://</code> paths directly. Download <strong>Bridge launcher (.bat)</strong>,
                double-click it once per session, then use the bridge links — they serve the course on
                <code>127.0.0.1</code> only. The <code>.url</code> shortcuts and copy-path buttons keep
                working without the bridge. The bridge reads local files only; nothing is uploaded.
              </p>
            </SettingsDetails>
          </div>

          <div className="mt-2 rounded-2xl border border-dashed border-line-2 bg-surface-2 px-4 py-3">
            <p className="text-xs leading-relaxed text-ink-3">
              <strong className="text-ink-2">Index setup:</strong> run the generator once for the
              searchable index and VLC playlists.
            </p>
            <SettingsDetails summary="Index setup command" className="mt-0.5">
              <p>
                <strong className="text-ink-2">Index setup:</strong> run{" "}
                <code>python scripts/build_local_ielts_index.py --root &quot;{DEFAULT_LOCAL_IELTS_ROOT}&quot;</code>{" "}
                once to create the searchable <code>{LOCAL_IELTS_INDEX_FILE}</code> and VLC playlists.
                If the bridge is running, opening the index uses HTTP; otherwise the file shortcut opens
                it locally.
              </p>
            </SettingsDetails>
          </div>

          <div className="mt-5">
            <h3 className="text-xs font-bold tracking-wide text-ink-4 uppercase">Module shortcuts</h3>
            <ul className="mt-2 divide-y divide-line rounded-2xl border border-line">
              {Object.entries(IELTS_LOCAL_MODULES).map(([key, moduleInfo]) => {
                const modulePath = localCoursePath(root, moduleInfo.relPath);
                const moduleFileUrl = localCourseFileUrl(root, moduleInfo.relPath);
                const moduleBridgeUrl = `${localIeltsBridgeUrl(moduleInfo.relPath)}/`;
                return (
                  <li key={key} className="flex flex-wrap items-center gap-2 px-3 py-2.5">
                    <span className="min-w-40 flex-1 text-sm font-medium text-ink-2">{moduleInfo.label}</span>
                    <button
                      type="button"
                      onClick={() => void copy(modulePath, `${moduleInfo.label} path`)}
                      className="inline-flex min-h-9 items-center gap-1 rounded-full border border-line-2 px-3 text-xs font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
                    >
                      <Copy className="size-3" aria-hidden /> Copy
                    </button>
                    <a
                      href={moduleBridgeUrl}
                      title="Opens through the local bridge (start the launcher first); use Back to return"
                      className="inline-flex min-h-9 items-center gap-1 rounded-full border border-line-2 px-3 text-xs font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
                    >
                      Open
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        shortcut(moduleFileUrl, `IELTS-Advantage-${key}.url`, moduleInfo.label)
                      }
                      className="inline-flex min-h-9 items-center gap-1 rounded-full border border-line-2 px-3 text-xs font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
                    >
                      .url
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {msg && (
            <p role="status" className="mt-3 text-sm font-medium text-accent">
              {msg}
            </p>
          )}
        </>
      )}
    </section>
  );
}
