"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Timer } from "lucide-react";

/**
 * Attempt-first focus timer for core tasks: a single intent (start → work
 * AI-off → pause at zero) without leaving the card. Display-only countdown;
 * the time text is aria-hidden so screen readers are not spammed each second.
 */
export default function FocusTimer({ minutes }: { minutes: number }) {
  const totalSec = Math.max(60, Math.min(minutes, 45) * 60);
  const [left, setLeft] = useState(totalSec);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!running) return;
    intervalRef.current = setInterval(() => {
      setLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running]);

  const mmss = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
  const finished = left === 0;

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 py-0.5 pr-1.5 pl-2.5 ring-1 ring-neutral-200">
      <Timer className="size-3.5 text-neutral-500" aria-hidden />
      <span aria-hidden="true" className="text-xs font-semibold text-neutral-700 tabular-nums">
        {mmss}
      </span>
      <button
        type="button"
        aria-label={
          finished
            ? "Focus timer finished — reset timer"
            : running
              ? "Pause focus timer"
              : "Start focus timer (attempt-first, AI-off)"
        }
        title={finished ? "Reset timer" : running ? "Pause" : "Start attempt-first focus timer (AI-off)"}
        onClick={() => {
          if (finished) {
            setLeft(totalSec);
            setRunning(true);
          } else {
            setRunning((r) => !r);
          }
        }}
        className="grid size-7 place-items-center rounded-full text-emerald-800 transition hover:bg-emerald-100 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none"
      >
        {finished ? (
          <RotateCcw className="size-3.5" aria-hidden />
        ) : running ? (
          <Pause className="size-3.5" aria-hidden />
        ) : (
          <Play className="size-3.5" aria-hidden />
        )}
      </button>
    </span>
  );
}
