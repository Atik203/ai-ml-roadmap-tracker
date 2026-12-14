"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createClient, isSupabaseConfigured } from "./supabase/client";

export type TaskStatus = "todo" | "in_progress" | "done";

const KEY = "roadmap-progress-v1";
export const PROGRESS_EVENT = "roadmap:progress";

function loadLocal(): Record<string, TaskStatus> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Record<string, TaskStatus>;
  } catch {
    return {};
  }
}

export function useTaskProgress() {
  const [map, setMap] = useState<Record<string, TaskStatus>>({});
  const userIdRef = useRef<string | null>(null);

  useEffect(() => {
    setMap(loadLocal());
    const onChange = () => setMap(loadLocal());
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
          .select("task_id,status")
          .eq("user_id", userId);
        if (rows?.length) {
          const merged = { ...loadLocal() };
          for (const r of rows) merged[r.task_id] = r.status as TaskStatus;
          localStorage.setItem(KEY, JSON.stringify(merged));
          setMap(merged);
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

  const setStatus = useCallback((taskId: string, status: TaskStatus) => {
    setMap((prev) => {
      const next = { ...prev, [taskId]: status };
      localStorage.setItem(KEY, JSON.stringify(next));
      return next;
    });
    window.dispatchEvent(new Event(PROGRESS_EVENT));
    const userId = userIdRef.current;
    if (isSupabaseConfigured && userId) {
      void createClient()
        .from("task_progress")
        .upsert(
          {
            user_id: userId,
            task_id: taskId,
            status,
            completed_at: status === "done" ? new Date().toISOString() : null,
          },
          { onConflict: "user_id,task_id" },
        )
        .then(({ error }: { error: unknown }) => {
          if (error) console.error("progress sync failed", error);
        });
    }
  }, []);

  return { map, setStatus };
}

export function countByStatus(
  map: Record<string, TaskStatus>,
  ids: string[],
): Record<TaskStatus, number> {
  const out: Record<TaskStatus, number> = { todo: 0, in_progress: 0, done: 0 };
  for (const id of ids) out[map[id] ?? "todo"] += 1;
  return out;
}
