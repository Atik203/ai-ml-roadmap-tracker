"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createClient, isSupabaseConfigured } from "./supabase/client";

export type TaskStatus = "todo" | "in_progress" | "done" | "skipped";

export type TaskNote = {
  attempt?: string;
  verified?: string;
  known?: boolean;
};

const PROGRESS_KEY = "roadmap-progress-v1";
const NOTES_KEY = "roadmap-notes-v1";
export const PROGRESS_EVENT = "roadmap:progress";

function loadProgress(): Record<string, TaskStatus> {
  try {
    return JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? "{}") as Record<string, TaskStatus>;
  } catch {
    return {};
  }
}

function loadNotes(): Record<string, TaskNote> {
  try {
    return JSON.parse(localStorage.getItem(NOTES_KEY) ?? "{}") as Record<string, TaskNote>;
  } catch {
    return {};
  }
}

function parseNote(raw: unknown): TaskNote | null {
  if (!raw) return null;
  if (typeof raw === "object") return raw as TaskNote;
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw) as TaskNote;
    } catch {
      return { attempt: raw };
    }
  }
  return null;
}

export function useTaskProgress() {
  const [map, setMap] = useState<Record<string, TaskStatus>>({});
  const [notes, setNotes] = useState<Record<string, TaskNote>>({});
  const userIdRef = useRef<string | null>(null);

  useEffect(() => {
    setMap(loadProgress());
    setNotes(loadNotes());
    const onChange = () => {
      setMap(loadProgress());
      setNotes(loadNotes());
    };
    window.addEventListener(PROGRESS_EVENT, onChange);
    window.addEventListener("storage", onChange);

    let sub: { unsubscribe: () => void } | undefined;
    if (isSupabaseConfigured) {
      const supabase = createClient();
      const sync = async () => {
        const { data } = await supabase.auth.getSession();
        const userId = data.session?.user?.id ?? null;
        userIdRef.current = userId;
        if (!userId) return;
        const { data: rows } = await supabase
          .from("task_progress")
          .select("task_id,status,note")
          .eq("user_id", userId);
        if (rows?.length) {
          const mergedMap = { ...loadProgress() };
          const mergedNotes = { ...loadNotes() };
          for (const r of rows) {
            mergedMap[r.task_id] = r.status as TaskStatus;
            const n = parseNote(r.note);
            if (n) mergedNotes[r.task_id] = n;
          }
          localStorage.setItem(PROGRESS_KEY, JSON.stringify(mergedMap));
          localStorage.setItem(NOTES_KEY, JSON.stringify(mergedNotes));
          setMap(mergedMap);
          setNotes(mergedNotes);
        }
      };
      void sync();
      sub = supabase.auth.onAuthStateChange(() => void sync()).data.subscription;
    }
    return () => {
      window.removeEventListener(PROGRESS_EVENT, onChange);
      window.removeEventListener("storage", onChange);
      sub?.unsubscribe();
    };
  }, []);

  const persist = useCallback((nextMap: Record<string, TaskStatus>, nextNotes: Record<string, TaskNote>) => {
    // Synchronous localStorage writes BEFORE any state update / event dispatch,
    // so every hook instance re-reading localStorage sees fresh state (P0 fix).
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(nextMap));
    localStorage.setItem(NOTES_KEY, JSON.stringify(nextNotes));
    setMap(nextMap);
    setNotes(nextNotes);
    window.dispatchEvent(new Event(PROGRESS_EVENT));
  }, []);

  const upsert = useCallback((taskId: string, status: TaskStatus, note: TaskNote | undefined) => {
    const userId = userIdRef.current;
    if (!isSupabaseConfigured || !userId) return;
    void createClient()
      .from("task_progress")
      .upsert(
        {
          user_id: userId,
          task_id: taskId,
          status,
          completed_at: status === "done" ? new Date().toISOString() : null,
          note: note ? JSON.stringify(note) : null,
        },
        { onConflict: "user_id,task_id" },
      )
      .then(({ error }: { error: unknown }) => {
        if (error) console.error("progress sync failed", error);
      });
  }, []);

  const setStatus = useCallback(
    (taskId: string, status: TaskStatus) => {
      const nextMap = { ...loadProgress(), [taskId]: status };
      const nextNotes = loadNotes();
      persist(nextMap, nextNotes);
      upsert(taskId, status, nextNotes[taskId]);
    },
    [persist, upsert],
  );

  const saveNote = useCallback(
    (taskId: string, note: TaskNote) => {
      const nextNotes = { ...loadNotes(), [taskId]: note };
      const nextMap = loadProgress();
      persist(nextMap, nextNotes);
      const status = nextMap[taskId] ?? "todo";
      upsert(taskId, status, note);
    },
    [persist, upsert],
  );

  return { map, notes, setStatus, saveNote };
}

export function countByStatus(
  map: Record<string, TaskStatus>,
  ids: string[],
): Record<TaskStatus, number> {
  const out: Record<TaskStatus, number> = { todo: 0, in_progress: 0, done: 0, skipped: 0 };
  for (const id of ids) {
    const s = map[id] ?? "todo";
    out[s] += 1;
    if (s === "skipped") out.done += 1; // "done" counts completed = done + known everywhere
  }
  return out;
}

/** Completed = done + known/skipped (topics already mastered, marked Known). */
export function countCompleted(
  map: Record<string, TaskStatus>,
  ids: string[],
): number {
  const c = countByStatus(map, ids);
  return c.done + c.skipped;
}
