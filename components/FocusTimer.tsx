"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Timer } from "lucide-react";
import { addFocusSeconds } from "@/lib/activity";
import { toast } from "sonner";

/**
 * Attempt-first focus timer for core tasks: one intent (start → work AI-off →
 * pause at zero) without leaving the card. Elapsed focus seconds are logged
 * to the local focus log when paused, finished, or unmounted; the ticking text
 * is aria-hidden and state changes are announced through a polite live region.
 */
export default function FocusTimer({
  minutes,
  taskId,
  taskTitle,
}: {
  minutes: number;
  taskId?: string;
  taskTitle?: string;
}) {
  const totalSec = Math.max(60, Math.min(minutes, 45) * 60);
  const [left, setLeft] = useState(totalSec);
  const [running, setRunning] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const lastTickRef = useRef<number | null>(null);
  const pendingSecondsRef = useRef(0);
  const runningRef = useRef(false);

  const flushFocus = () => {
    if (pendingSecondsRef.current > 0) {
      addFocusSeconds(pendingSecondsRef.current);
      pendingSecondsRef.current = 0;
    }
  };

  useEffect(() => {
    runningRef.current = running;
  }, [running]);

  useEffect(() => {
    if (!running) return;
    lastTickRef.current = Date.now();
    const id = window.setInterval(() => {
      const now = Date.now();
      const elapsed = lastTickRef.current ? Math.round((now - lastTickRef.current) / 1000) : 1;
      lastTickRef.current = now;
      if (elapsed > 0) pendingSecondsRef.current += elapsed;
      setLeft((s) => {
        const next = Math.max(0, s - Math.max(1, elapsed));
        if (next === 0) {
          setRunning(false);
          // Finish is a global transition: the toast announces it once. The
          // inline live region is reserved for in-card start/pause/reset changes.
          toast.success("Focus timer finished", { description: "Take a short break, then log what you verified." });
        }
        return next;
      });
    }, 1000);
    return () => {
      window.clearInterval(id);
      lastTickRef.current = null;
    };
  }, [running]);

  // Log whatever focus time was accumulated when the card unmounts (navigation).
  useEffect(() => {
    return () => {
      flushFocus();
    };
  }, []);

  const mmss = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
  const finished = left === 0;

  const labelBase = taskTitle
    ? `"${taskTitle.length > 48 ? `${taskTitle.slice(0, 45)}…` : taskTitle}"`
    : taskId ?? "task";

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-surface-2 py-0.5 pr-1 pl-2.5 ring-1 ring-line">
      <Timer className="size-3.5 text-ink-4" aria-hidden />
      <span aria-hidden="true" className="text-xs font-semibold text-ink-2 tabular-nums">
        {mmss}
      </span>
      <button
        type="button"
        aria-pressed={running}
        aria-label={
          finished
            ? `Reset focus timer for ${labelBase}`
            : running
              ? `Pause focus timer for ${labelBase}`
              : `Start attempt-first focus timer for ${labelBase} (AI-off)`
        }
        title={
          finished
            ? "Reset timer"
            : running
              ? "Pause"
              : "Start attempt-first focus timer (AI-off, max 45 min)"
        }
        onClick={() => {
          if (finished) {
            setLeft(totalSec);
            setAnnouncement("Focus timer restarted.");
            setRunning(true);
          } else {
            const next = !running;
            setRunning(next);
            if (!next) {
              flushFocus();
              setAnnouncement("Focus timer paused. Time logged.");
            } else {
              setAnnouncement(`Focus timer started for ${totalSec / 60} minutes.`);
            }
          }
        }}
        className="grid size-11 place-items-center rounded-full text-accent transition hover:bg-accent-soft focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none sm:size-8"
      >
        {finished ? (
          <RotateCcw className="size-3.5" aria-hidden />
        ) : running ? (
          <Pause className="size-3.5" aria-hidden />
        ) : (
          <Play className="size-3.5" aria-hidden />
        )}
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </span>
  );
}
