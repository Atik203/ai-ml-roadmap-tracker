"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Play } from "lucide-react";

function videoId(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtu.be")) return u.pathname.slice(1) || null;
    if (u.hostname.includes("youtube.com") && u.pathname.startsWith("/embed/")) {
      return u.pathname.split("/")[2] || null;
    }
    if (u.hostname.includes("youtube.com") && u.pathname.startsWith("/shorts/")) {
      return u.pathname.split("/")[2] || null;
    }
    if (u.hostname.includes("youtube.com") && u.pathname.startsWith("/live/")) {
      return u.pathname.split("/")[2] || null;
    }
    return u.searchParams.get("v");
  } catch {
    return null;
  }
}

function playlistId(url: string): string | null {
  try {
    return new URL(url).searchParams.get("list");
  } catch {
    return null;
  }
}

function fmtHms(s: number | null): string | null {
  if (s == null) return null;
  return `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

/**
 * Click-to-play YouTube preview (thumbnail facade — no player loads until the
 * learner opts in, so week pages stay fast). Once opened, the privacy-enhanced
 * nocookie embed starts at the resource's segment startSec when set, and focus
 * moves into the player so keyboard users are not dropped to the page top.
 */
export default function YoutubeEmbed({
  url,
  label,
  startSec,
  endSec,
}: {
  url: string;
  label: string;
  startSec: number | null;
  endSec: number | null;
}) {
  const [playing, setPlaying] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const id = videoId(url);
  const list = playlistId(url);

  useEffect(() => {
    if (playing) iframeRef.current?.focus();
  }, [playing]);

  if (!id) {
    // Playlist-only links (no single video id) get an honest external link
    // instead of silently disappearing from the task's resources.
    if (!list) return null;
    return (
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line-2 px-3 py-1 text-xs font-medium text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
      >
        <Play className="size-3.5 text-red-600" aria-hidden /> Playlist: {label}
        <ArrowUpRight className="size-3" aria-hidden />
        <span className="sr-only">(opens in a new tab on YouTube)</span>
      </a>
    );
  }

  const range =
    startSec != null
      ? endSec != null
        ? `${fmtHms(startSec)}–${fmtHms(endSec)}`
        : `from ${fmtHms(startSec)}`
      : null;
  const watchUrl = `${url}${startSec && startSec > 0 ? `${url.includes("?") ? "&" : "?"}t=${startSec}s` : ""}`;

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-line bg-neutral-950 shadow-sm">
      {playing ? (
        <div className="relative aspect-video w-full">
          <iframe
            ref={iframeRef}
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0${startSec && startSec > 0 ? `&start=${startSec}` : ""}${endSec && endSec > 0 ? `&end=${endSec}` : ""}`}
            title={label}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            loading="lazy"
          />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`Watch here: ${label}`}
          className="group relative block aspect-video w-full cursor-pointer overflow-hidden focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- yt thumbnail, lazy by design */}
          <img
            src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
            alt=""
            width={480}
            height={360}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover opacity-90 transition duration-300 group-hover:scale-[1.02] group-hover:opacity-100"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" aria-hidden />
          <span
            className="absolute top-1/2 left-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-red-600 text-white shadow-xl transition group-hover:scale-110 group-hover:bg-red-500"
            aria-hidden
          >
            <Play className="ml-0.5 size-6 fill-current" />
          </span>
          <span className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-2 p-3.5 text-left">
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-white">{label}</span>
              <span className="mt-0.5 block text-xs text-white/75">
                Watch here{range ? ` · segment ${range}` : ""} — or open on YouTube below
              </span>
            </span>
          </span>
        </button>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5">
        <span className="text-xs font-medium text-white/70">
          YouTube{range ? ` · ${range}` : ""}
        </span>
        <a
          href={watchUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-9 items-center gap-1 rounded-full px-2 text-xs font-semibold text-emerald-300 transition hover:text-emerald-200 focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none"
        >
          Watch on YouTube <ArrowUpRight className="size-3.5" aria-hidden />
          <span className="sr-only">(opens in new tab)</span>
        </a>
      </div>
    </div>
  );
}
