"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createClient, isSupabaseConfigured } from "./supabase/client";

export type TaskStatus = "todo" | "in_progress" | "done" | "skipped";

export type TaskNote = {
  attempt?: string;
  verified?: string;
  known?: boolean;
  knownEvidence?: string;
};

const PROGRESS_KEY = "roadmap-progress-v1";
const NOTES_KEY = "roadmap-notes-v1";
const META_KEY = "roadmap-progress-meta-v1"; // taskId -> last local edit ISO timestamp (for LWW merge)
export const PROGRESS_EVENT = "roadmap:progress";
export const SYNC_EVENT = "roadmap:sync";

// Shared sync singleton: every useTaskProgress() instance used to run its own
// pull; now one in-flight pull per user is shared, the session user id is
// shared for upserts, and failed writes queue for one retry on the next sync.
let sharedUserId: string | null = null;
let syncInFlight: { userId: string; promise: Promise<void> } | null = null;
let syncStatus: "synced" | "pending" | "failed" = "synced";
const failedWrites: { taskId: string; status: TaskStatus; note: TaskNote | undefined }[] = [];
// Review writes use dsa_attempts with problem_slug := taskId (roadmap id, by design —
// see prisma/schema.prisma note). Same fire-and-forget + one-retry-per-sync pattern.
type FailedReviewWrite =
  | { op: "upsert"; taskId: string; label: string; due: string; ts: string }
  | { op: "delete"; taskId: string; ts: string };
const failedReviewWrites: FailedReviewWrite[] = [];

export function getSyncStatus(): "synced" | "pending" | "failed" {
  return syncStatus;
}

function setSyncStatus(s: "synced" | "pending" | "failed") {
  syncStatus = s;
  try {
    window.dispatchEvent(new Event(SYNC_EVENT));
  } catch {
    /* non-DOM environment */
  }
}

/**
 * Clear device-local progress (called on sign-out so the next user on a shared
 * browser starts clean). Server rows are unaffected and return on that
 * account's next login sync.
 */
export function clearLocalProgress() {
  try {
    localStorage.removeItem(PROGRESS_KEY);
    localStorage.removeItem(NOTES_KEY);
    localStorage.removeItem(META_KEY);
    localStorage.removeItem(REVIEW_KEY);
    localStorage.removeItem(REVIEW_META_KEY);
    localStorage.removeItem("roadmap-ielts-scores-v1");
    window.dispatchEvent(new Event(REVIEW_EVENT));
  } catch {
    /* storage unavailable */
  }
}

const VALID_STATUSES: TaskStatus[] = ["todo", "in_progress", "done", "skipped"];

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

function loadMeta(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(META_KEY) ?? "{}") as Record<string, string>;
  } catch {
    return {};
  }
}

const REVIEW_KEY = "roadmap-dsa-review-v1";
const REVIEW_META_KEY = "roadmap-dsa-review-meta-v1"; // taskId -> ISO edit ts (+ "__owner") for LWW/tombstones

function loadReviewMeta(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(REVIEW_META_KEY) ?? "{}") as Record<string, string>;
  } catch {
    return {};
  }
}

function stampReviewMeta(taskId: string, ts: string) {
  try {
    const meta = loadReviewMeta();
    meta[taskId] = ts;
    if (sharedUserId) meta["__owner"] = sharedUserId;
    localStorage.setItem(REVIEW_META_KEY, JSON.stringify(meta));
  } catch {
    /* storage unavailable */
  }
}
export const REVIEW_EVENT = "roadmap:reviews";

export type ReviewEntry = { due: string; label: string };

export function loadReviews(): Record<string, ReviewEntry> {
  try {
    return JSON.parse(localStorage.getItem(REVIEW_KEY) ?? "{}") as Record<string, ReviewEntry>;
  } catch {
    return {};
  }
}

/** Schedule a +14-day spaced re-solve (matches the Day-6 two-week re-solve pattern). */
export function scheduleReview(taskId: string, label: string) {
  const ts = new Date().toISOString();
  try {
    const reviews = loadReviews();
    const due = new Date();
    due.setDate(due.getDate() + 14);
    const dueStr = due.toISOString().slice(0, 10);
    reviews[taskId] = { due: dueStr, label };
    localStorage.setItem(REVIEW_KEY, JSON.stringify(reviews));
    stampReviewMeta(taskId, ts);
    window.dispatchEvent(new Event(REVIEW_EVENT));
    const userId = sharedUserId;
    if (isSupabaseConfigured && userId) {
      setSyncStatus("pending");
      void createClient()
        .from("dsa_attempts")
        .upsert(
          {
            id: `${userId}:${taskId}`,
            user_id: userId,
            problem_slug: taskId,
            status: "done",
            confidence: null,
            failure_mode: null,
            next_review: `${dueStr}T00:00:00.000Z`,
            updated_at: ts,
          },
          { onConflict: "user_id,problem_slug" },
        )
        .then(({ error }: { error: unknown }) => {
          if (error) {
            console.error("review sync failed", error);
            failedReviewWrites.push({ op: "upsert", taskId, label, due: dueStr, ts });
            setSyncStatus("failed");
          } else {
            setSyncStatus("synced");
          }
        });
    }
  } catch {
    /* storage unavailable */
  }
}

export function clearReview(taskId: string) {
  const ts = new Date().toISOString();
  try {
    const reviews = loadReviews();
    stampReviewMeta(taskId, ts); // tombstone: deletes the remote row even if absent locally
    if (taskId in reviews) {
      delete reviews[taskId];
      localStorage.setItem(REVIEW_KEY, JSON.stringify(reviews));
    }
    window.dispatchEvent(new Event(REVIEW_EVENT));
    const userId = sharedUserId;
    if (isSupabaseConfigured && userId) {
      setSyncStatus("pending");
      void createClient()
        .from("dsa_attempts")
        .delete()
        .eq("user_id", userId)
        .eq("problem_slug", taskId)
        .then(({ error }: { error: unknown }) => {
          if (error) {
            console.error("review delete sync failed", error);
            failedReviewWrites.push({ op: "delete", taskId, ts });
            setSyncStatus("failed");
          } else {
            setSyncStatus("synced");
          }
        });
    }
  } catch {
    /* storage unavailable */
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
        sharedUserId = userId;
        userIdRef.current = userId;
        if (!userId) return;
        const inFlight = syncInFlight;
        if (inFlight !== null && inFlight.userId === userId) return inFlight.promise;
        const run = (async () => {

        // Paginated pull (PostgREST caps a single response; a full 1,059-task
        // completion would otherwise silently truncate).
        type Row = { task_id: string; status: string; note: unknown; updated_at: string | null };
        const rows: Row[] = [];
        const PAGE = 1000;
        for (let from = 0; ; from += PAGE) {
          const { data: page, error } = await supabase
            .from("task_progress")
            .select("task_id,status,note,updated_at")
            .eq("user_id", userId)
            .order("updated_at", { ascending: true })
            .range(from, from + PAGE - 1);
          if (error || !page?.length) break;
          rows.push(...(page as unknown as Row[]));
          if (page.length < PAGE) break;
        }
        if (!rows.length && !Object.keys(loadProgress()).length && !Object.keys(loadReviews()).length) return;

        // Owner guard: if this browser's stored progress belongs to a different
        // account (shared device, sign-out never tapped), discard it before merge.
        let meta = loadMeta();
        const storedOwner = meta["__owner"];
        if (storedOwner && storedOwner !== userId) {
          localStorage.removeItem(PROGRESS_KEY);
          localStorage.removeItem(NOTES_KEY);
          localStorage.removeItem(REVIEW_KEY);
          localStorage.removeItem(REVIEW_META_KEY);
          meta = {};
        }
        const localMap = loadProgress();
        const localNotes = loadNotes();
        const mergedMap = { ...localMap };
        const mergedNotes = { ...localNotes };
        const nextMeta = { ...meta };
        nextMeta["__owner"] = userId;
        const remoteById = new Map(rows.map((r) => [r.task_id, r]));

        for (const r of rows) {
          const localTs = meta[r.task_id];
          // Last-write-wins: a newer local edit is never overwritten by a stale remote row.
          if (localTs && r.updated_at && localTs > r.updated_at) continue;
          const s = r.status as TaskStatus;
          mergedMap[r.task_id] = VALID_STATUSES.includes(s) ? s : "todo";
          const n = parseNote(r.note);
          if (n) mergedNotes[r.task_id] = n;
          if (r.updated_at) nextMeta[r.task_id] = r.updated_at;
        }

        localStorage.setItem(PROGRESS_KEY, JSON.stringify(mergedMap));
        localStorage.setItem(NOTES_KEY, JSON.stringify(mergedNotes));
        localStorage.setItem(META_KEY, JSON.stringify(nextMeta));
        setMap(mergedMap);
        setNotes(mergedNotes);

        // DSA review pull-merge (dsa_attempts.problem_slug stores the roadmap taskId).
        let reviewMeta = loadReviewMeta();
        if (storedOwner && storedOwner !== userId) reviewMeta = {};
        const localReviews = loadReviews();
        const mergedReviews = { ...localReviews };
        const nextReviewMeta = { ...reviewMeta };
        nextReviewMeta["__owner"] = userId;
        type RevRow = { problem_slug: string; next_review: string | null; updated_at: string | null; status: string };
        const revRows: RevRow[] = [];
        for (let from = 0; ; from += PAGE) {
          const { data: page, error } = await supabase
            .from("dsa_attempts")
            .select("problem_slug,next_review,updated_at,status")
            .eq("user_id", userId)
            .order("updated_at", { ascending: true })
            .range(from, from + PAGE - 1);
          if (error || !page?.length) break;
          revRows.push(...(page as unknown as RevRow[]));
          if (page.length < PAGE) break;
        }
        const remoteRevById = new Map(revRows.map((r) => [r.problem_slug, r]));
        for (const r of revRows) {
          const localTs = reviewMeta[r.problem_slug];
          if (localTs && r.updated_at && localTs > r.updated_at) continue;
          if (r.next_review && r.status === "done") {
            mergedReviews[r.problem_slug] = {
              due: r.next_review.slice(0, 10),
              label: mergedReviews[r.problem_slug]?.label ?? r.problem_slug,
            };
          } else {
            delete mergedReviews[r.problem_slug];
          }
          if (r.updated_at) nextReviewMeta[r.problem_slug] = r.updated_at;
        }
        localStorage.setItem(REVIEW_KEY, JSON.stringify(mergedReviews));
        localStorage.setItem(REVIEW_META_KEY, JSON.stringify(nextReviewMeta));
        window.dispatchEvent(new Event(REVIEW_EVENT));

        // Push local-only / local-newer rows so a first login (or a second
        // device's offline edits) actually reaches the server.
        const nowIso = new Date().toISOString();
        const toPush = Object.entries(localMap)
          .filter(([id]) => {
            const r = remoteById.get(id);
            if (!r) return true;
            const localTs = meta[id];
            return !!(localTs && (!r.updated_at || localTs > r.updated_at));
          })
          .map(([id, status]) => ({
            id: `${userId}:${id}`,
            user_id: userId,
            task_id: id,
            status,
            completed_at: status === "done" ? (meta[id] ?? nowIso) : null,
            note: localNotes[id] ? JSON.stringify(localNotes[id]) : null,
            updated_at: meta[id] ?? nowIso,
          }));
        if (toPush.length) {
          const { error } = await supabase
            .from("task_progress")
            .upsert(toPush, { onConflict: "user_id,task_id" });
          if (error) console.error("progress push (login sync) failed", error);
        }
        // Push local-only/newer reviews; delete tombstoned remote rows.
        const revToPush = Object.entries(localReviews)
          .filter(([id]) => {
            const r = remoteRevById.get(id);
            if (!r) return true;
            const lts = reviewMeta[id];
            return !!(lts && (!r.updated_at || lts > r.updated_at));
          })
          .map(([id, e]) => ({
            id: `${userId}:${id}`,
            user_id: userId,
            problem_slug: id,
            status: "done",
            confidence: null,
            failure_mode: null,
            next_review: `${e.due}T00:00:00.000Z`,
            updated_at: reviewMeta[id] ?? nowIso,
          }));
        if (revToPush.length) {
          const { error } = await supabase
            .from("dsa_attempts")
            .upsert(revToPush, { onConflict: "user_id,problem_slug" });
          if (error) console.error("review push (login sync) failed", error);
        }
        for (const [tid, ts] of Object.entries(reviewMeta)) {
          if (tid === "__owner" || tid in localReviews) continue;
          const r = remoteRevById.get(tid);
          if (r && (!r.updated_at || ts >= r.updated_at)) {
            const { error } = await supabase
              .from("dsa_attempts")
              .delete()
              .eq("user_id", userId)
              .eq("problem_slug", tid);
            if (error) console.error("review tombstone delete failed", error);
          }
        }
        // Flush failed review writes (one retry per sync, same pattern as progress).
        if (failedReviewWrites.length) {
          const fw = [...failedReviewWrites];
          failedReviewWrites.length = 0;
          let revErr = false;
          for (const w of fw) {
            if (w.op === "upsert") {
              const { error } = await supabase.from("dsa_attempts").upsert(
                {
                  id: `${userId}:${w.taskId}`,
                  user_id: userId,
                  problem_slug: w.taskId,
                  status: "done",
                  confidence: null,
                  failure_mode: null,
                  next_review: `${w.due}T00:00:00.000Z`,
                  updated_at: w.ts,
                },
                { onConflict: "user_id,problem_slug" },
              );
              if (error) revErr = true;
            } else {
              const { error } = await supabase
                .from("dsa_attempts")
                .delete()
                .eq("user_id", userId)
                .eq("problem_slug", w.taskId);
              if (error) revErr = true;
            }
          }
          if (revErr) {
            failedReviewWrites.push(...fw);
            setSyncStatus("failed");
          } else {
            setSyncStatus("synced");
          }
        }
        // Flush writes that failed earlier (e.g. offline) — one retry per sync.
        if (failedWrites.length) {
          const fw = [...failedWrites];
          failedWrites.length = 0;
          const now = new Date().toISOString();
          const { error } = await supabase.from("task_progress").upsert(
            fw.map((w) => ({
              id: `${userId}:${w.taskId}`,
              user_id: userId,
              task_id: w.taskId,
              status: w.status,
              completed_at: w.status === "done" ? now : null,
              note: w.note ? JSON.stringify(w.note) : null,
              updated_at: now,
            })),
            { onConflict: "user_id,task_id" },
          );
          if (error) {
            failedWrites.push(...fw);
            setSyncStatus("failed");
            console.error("progress retry failed", error);
          } else {
            setSyncStatus("synced");
          }
        }
        })();
        syncInFlight = { userId, promise: run };
        try {
          await run;
        } finally {
          if (syncInFlight?.promise === run) syncInFlight = null;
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

  const persist = useCallback(
    (nextMap: Record<string, TaskStatus>, nextNotes: Record<string, TaskNote>, changedId?: string) => {
      // Synchronous localStorage writes BEFORE any state update / event dispatch,
      // so every hook instance re-reading localStorage sees fresh state (P0 fix).
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(nextMap));
      localStorage.setItem(NOTES_KEY, JSON.stringify(nextNotes));
      if (changedId) {
        const meta = loadMeta();
        meta[changedId] = new Date().toISOString();
        if (userIdRef.current) meta["__owner"] = userIdRef.current;
        localStorage.setItem(META_KEY, JSON.stringify(meta));
      }
      setMap(nextMap);
      setNotes(nextNotes);
      window.dispatchEvent(new Event(PROGRESS_EVENT));
    },
    [],
  );

  const upsert = useCallback((taskId: string, status: TaskStatus, note: TaskNote | undefined) => {
    const userId = sharedUserId ?? userIdRef.current;
    if (!isSupabaseConfigured || !userId) return;
    setSyncStatus("pending");
    void createClient()
      .from("task_progress")
      .upsert(
        {
          // id/updated_at are NOT NULL: supply a deterministic PK + timestamp
          // (DB also has defaults via migration 20261214120200 — belt and braces).
          id: `${userId}:${taskId}`,
          user_id: userId,
          task_id: taskId,
          status,
          completed_at: status === "done" ? new Date().toISOString() : null,
          note: note ? JSON.stringify(note) : null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,task_id" },
      )
      .then(({ error }: { error: unknown }) => {
        if (error) {
          console.error("progress sync failed", error);
          failedWrites.push({ taskId, status, note });
          setSyncStatus("failed");
        } else {
          setSyncStatus("synced");
        }
      });
  }, []);

  const setStatus = useCallback(
    (taskId: string, status: TaskStatus) => {
      const nextMap = { ...loadProgress(), [taskId]: status };
      const nextNotes = loadNotes();
      persist(nextMap, nextNotes, taskId);
      upsert(taskId, status, nextNotes[taskId]);
    },
    [persist, upsert],
  );

  const saveNote = useCallback(
    (taskId: string, note: TaskNote) => {
      const nextNotes = { ...loadNotes(), [taskId]: note };
      const nextMap = loadProgress();
      persist(nextMap, nextNotes, taskId);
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
    // "done" counts only genuine Done. Known/skipped is reported separately so
    // rings can show e.g. "87% done · 12% known" instead of a fake ~100%.
    out[VALID_STATUSES.includes(s) ? s : "todo"] += 1;
  }
  return out;
}

/** Covered = done + known (genuinely finished or proven already-mastered). */
export function countCompleted(
  map: Record<string, TaskStatus>,
  ids: string[],
): number {
  const c = countByStatus(map, ids);
  return c.done + c.skipped;
}
