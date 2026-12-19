"use client";

import { useEffect, useId, useRef, useState } from "react";
import { PenLine, Pause, Play, RotateCcw } from "lucide-react";
import { STORAGE_KEYS } from "@/lib/storage-keys";
import SettingsDetails from "./SettingsDetails";

const TASK2_SECONDS = 40 * 60;

/**
 * IELTS Writing Task 2 drill: a 40-minute countdown + live word count with the
 * 250-word floor, draft autosaved to this device so a refresh does not lose it.
 */
export default function IeltsWritingCoach() {
  const [text, setText] = useState("");
  const [left, setLeft] = useState(TASK2_SECONDS);
  const [running, setRunning] = useState(false);
  const [announce, setAnnounce] = useState("");
  const loadedRef = useRef(false);
  const id = useId();

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ieltsDraft);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate a device-only draft after mount (no SSR value)
      if (saved) setText(saved);
    } catch {
      /* ignore */
    }
    loadedRef.current = true;
  }, []);

  useEffect(() => {
    if (!loadedRef.current) return;
    try {
      if (text) localStorage.setItem(STORAGE_KEYS.ieltsDraft, text);
      else localStorage.removeItem(STORAGE_KEYS.ieltsDraft);
    } catch {
      /* ignore */
    }
  }, [text]);

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => {
      if (left <= 1) {
        setLeft(0);
        setRunning(false);
        setAnnounce("Time is up. Stop writing and check your draft against the Task 2 criteria.");
      } else {
        if (left === 301) setAnnounce("Five minutes left.");
        setLeft(left - 1);
      }
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [running, left]);

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const mmss = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
  const finished = left === 0;

  return (
    <section className="rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-6">
      <h2 className="font-display text-xl font-semibold text-ink">Writing Task 2 drill</h2>
      <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-3">
        40-minute countdown, 250-word minimum; draft stays on this device.
      </p>
      <SettingsDetails summary="About the drill" className="mt-0.5 max-w-2xl">
        <p>
          A 40-minute exam-style countdown with a live word count (250-word minimum).
          Write here or in your own editor — the draft is kept on this device only.
        </p>
      </SettingsDetails>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <span
          className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-bold tabular-nums ${
            finished
              ? "bg-danger/10 text-danger"
              : left <= 300
                ? "bg-warn/10 text-warn"
                : "bg-surface-2 text-ink-2"
          }`}
        >
          <span aria-hidden="true">{mmss}</span>
          <span className="sr-only">{finished ? "Time is up" : `${Math.floor(left / 60)} minutes ${left % 60} seconds remaining`}</span>
        </span>
        <button
          type="button"
          disabled={finished}
          onClick={() => {
            setRunning((r) => {
              const next = !r;
              setAnnounce(next ? "Timer started: 40 minutes." : "Timer paused.");
              return next;
            });
          }}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-emerald-700 px-4 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
        >
          {running ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
          {running ? "Pause" : left === TASK2_SECONDS ? "Start 40:00" : "Resume"}
        </button>
        <button
          type="button"
          onClick={() => {
            setRunning(false);
            setLeft(TASK2_SECONDS);
            setAnnounce("Timer reset to 40 minutes.");
          }}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line-2 bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
        >
          <RotateCcw className="size-4" aria-hidden /> Reset
        </button>
        <span
          className={`chip ${words >= 250 ? "chip-emerald" : "chip-neutral"}`}
        >
          <PenLine className="size-3" aria-hidden /> {words} words
          {words >= 250 ? " · 250+ reached" : ` · ${Math.max(0, 250 - words)} to go`}
        </span>
        <span role="status" aria-live="polite" className="sr-only">
          {announce}
        </span>
      </div>

      <label htmlFor={id} className="sr-only">
        Task 2 essay draft
      </label>
      <textarea
        id={id}
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={8}
        placeholder="Paste or write your timed Task 2 essay here (aim for 250–300 words in 40 minutes)…"
        className="mt-4 w-full resize-y rounded-2xl border border-line-2 bg-surface px-3.5 py-3 text-sm leading-relaxed text-ink placeholder:text-ink-4 focus:border-accent focus:ring-2 focus:ring-accent/30 focus:outline-none"
      />
      <p className="mt-2 text-xs text-ink-4">
        Self-check, then get external feedback before logging a band.
      </p>
      <SettingsDetails className="mt-0.5">
        <p>
          Self-check after the timer: answer all parts of the question, one clear position,
          paragraphing, linking words, range + accuracy. Then get external feedback (Write
          &amp; Improve / examiner) before logging a band above.
        </p>
      </SettingsDetails>
    </section>
  );
}
