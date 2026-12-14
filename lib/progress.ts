"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createClient, isSupabaseConfigured } from "./supabase/client";
import { EVENTS, STORAGE_KEYS, USER_DATA_KEYS, emit, readJson, removeKeys, writeJson } from "./storage-keys";
import { addDaysStr, localDateStr } from "./dates";
import { recordActivity } from "./activity";

export type TaskStatus = "todo" | "in_progress" | "done" | "skipped";

export type TaskNote = {
  attempt?: string;
  verified?: string;
  known?: boolean;
  knownEvidence?: string;
};

const PROGRESS_KEY = STORAGE_KEYS.progress;
const NOTES_KEY = STORAGE_KEYS.notes;
const META_KEY = STORAGE_KEYS.progressMeta;
export const PROGRESS_EVENT = EVENTS.progress;
export const SYNC_EVENT = EVENTS.sync;

const REVIEW_KEY = STORAGE_KEYS.reviews;
const REVIEW_META_KEY = STORAGE_KEYS.reviewMeta;
export const REVIEW_EVENT = EVENTS.reviews;

const VALID_STATUSES: TaskStatus[] = ["todo", "in_progress", "done", "skipped"];

export type ReviewGrade = "again" | "hard" | "good" | "easy";
export type ReviewEntry = {
  due: string; // local calendar day, YYYY-MM-DD
  label: string;
  /** Index into REVIEW_INTERVALS; 3 = the default +14-day re-solve. */
  step?: number;
  reps?: number;
  lastGrade?: ReviewGrade;
};

/** Interval ladder in days: index = step. */
export const REVIEW_INTERVALS = [1, 3, 7, 14, 30, 60, 90] as const;
export const DEFAULT_REVIEW_STEP = 3;

type ProgressQueueEntry = { taskId: string; status: TaskStatus; note: TaskNote | undefined; ts: string };
type ReviewQueueEntry =
  | {
      op: "upsert";
      taskId: string;
      label: string;
      due: string;
      step: number;
      reps: number;
      lastGrade?: ReviewGrade;
      ts: string;
    }
  | { op: "delete"; taskId: string; ts: string };

// ---------------------------------------------------------------------------
// Persistent offline outbox + shared sync singleton
// ---------------------------------------------------------------------------
let sharedUserId: string | null = null;
let syncInFlight: { userId: string; promise: Promise<void> } | null = null;
let syncStatus: "synced" | "pending" | "failed" = "synced";
let activeSyncRunner: (() => void) | null = null;
let globalHooksAttached = false;

function loadProgressQueue(): ProgressQueueEntry[] {
  const raw = readJson<unknown>(STORAGE_KEYS.progressQueue, []);
  return Array.isArray(raw) ? (raw as ProgressQueueEntry[]).filter((e) => e && typeof e.taskId === "string") : [];
}
function saveProgressQueue(queue: ProgressQueueEntry[]) {
  writeJson(STORAGE_KEYS.progressQueue, queue);
}
function enqueueProgress(entry: ProgressQueueEntry) {
  const queue = loadProgressQueue().filter((e) => e.taskId !== entry.taskId);
  queue.push(entry);
  saveProgressQueue(queue);
}
function dropQueuedProgress(taskId: string, upToTs: string) {
  const queue = loadProgressQueue().filter((e) => !(e.taskId === taskId && e.ts <= upToTs));
  saveProgressQueue(queue);
}

function loadReviewQueue(): ReviewQueueEntry[] {
  const raw = readJson<unknown>(STORAGE_KEYS.reviewQueue, []);
  return Array.isArray(raw) ? (raw as ReviewQueueEntry[]).filter((e) => e && typeof e.taskId === "string") : [];
}
function saveReviewQueue(queue: ReviewQueueEntry[]) {
  writeJson(STORAGE_KEYS.reviewQueue, queue);
}
function enqueueReview(entry: ReviewQueueEntry) {
  const queue = loadReviewQueue().filter((e) => e.taskId !== entry.taskId);
  queue.push(entry);
  saveReviewQueue(queue);
}
function dropQueuedReview(taskId: string, upToTs: string) {
  const queue = loadReviewQueue().filter((e) => !(e.taskId === taskId && e.ts <= upToTs));
  saveReviewQueue(queue);
}

export function getSyncStatus(): "synced" | "pending" | "failed" {
  return syncStatus;
}

function setSyncStatus(s: "synced" | "pending" | "failed") {
  syncStatus = s;
  emit(SYNC_EVENT);
}

/** Ask the mounted progress hook to run a sync now (used after import / back online). */
export function requestSync(): void {
  activeSyncRunner?.();
}

function attachGlobalSyncHooks() {
  if (globalHooksAttached || typeof window === "undefined") return;
  globalHooksAttached = true;
  window.addEventListener("online", () => {
    activeSyncRunner?.();
  });
  window.addEventListener("offline", () => {
    emit(SYNC_EVENT);
  });
  // Retry failed writes while the tab stays open — not only on the next page view.
  window.setInterval(() => {
    if (typeof navigator === "undefined" || !navigator.onLine) return;
    if (syncStatus === "failed" || loadProgressQueue().length > 0 || loadReviewQueue().length > 0) {
      activeSyncRunner?.();
    }
  }, 15_000);
}

/**
 * Clear device-local study data (called on sign-out so the next user on a
 * shared browser starts clean). Server rows are unaffected and return on that
 * account's next login sync. Device preferences (theme, density) are kept.
 */
export function clearLocalProgress() {
  removeKeys(USER_DATA_KEYS);
  sharedUserId = null;
  for (const ev of Object.values(EVENTS)) emit(ev);
  setSyncStatus("synced");
}

function loadProgress(): Record<string, TaskStatus> {
  const raw = readJson<unknown>(PROGRESS_KEY, {});
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  return raw as Record<string, TaskStatus>;
}

function loadNotes(): Record<string, TaskNote> {
  const raw = readJson<unknown>(NOTES_KEY, {});
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  return raw as Record<string, TaskNote>;
}

function loadMeta(): Record<string, string> {
  const raw = readJson<unknown>(META_KEY, {});
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  return raw as Record<string, string>;
}

function loadReviewMeta(): Record<string, string> {
  const raw = readJson<unknown>(REVIEW_META_KEY, {});
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  return raw as Record<string, string>;
}

function stampReviewMeta(taskId: string, ts: string) {
  try {
    const meta = loadReviewMeta();
    meta[taskId] = ts;
    if (sharedUserId) meta["__owner"] = sharedUserId;
    writeJson(REVIEW_META_KEY, meta);
  } catch {
    /* storage unavailable */
  }
}

export function loadReviews(): Record<string, ReviewEntry> {
  const raw = readJson<unknown>(REVIEW_KEY, {});
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  return raw as Record<string, ReviewEntry>;
}

/** Preview what each grade would schedule, without touching storage. */
export function previewReview(
  entry: Pick<ReviewEntry, "step">,
  grade: ReviewGrade,
  today: string = localDateStr(),
): { step: number; intervalDays: number; due: string } {
  const current = entry.step ?? DEFAULT_REVIEW_STEP;
  const maxStep = REVIEW_INTERVALS.length - 1;
  let next: number;
  switch (grade) {
    case "again":
      next = 0;
      break;
    case "hard":
      next = Math.max(0, Math.min(current, maxStep));
      break;
    case "good":
      next = Math.min(current + 1, maxStep);
      break;
    case "easy":
      next = Math.min(current + 2, maxStep);
      break;
  }
  const intervalDays = REVIEW_INTERVALS[next];
  return { step: next, intervalDays, due: addDaysStr(today, intervalDays) };
}

function pushReviewUpsert(
  userId: string,
  taskId: string,
  entry: { label: string; due: string; step: number; reps: number; lastGrade?: ReviewGrade },
  ts: string,
) {
  setSyncStatus("pending");
  const queued: ReviewQueueEntry = { op: "upsert", taskId, ...entry, ts };
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    enqueueReview(queued);
    setSyncStatus("failed");
    return;
  }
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
        next_review: `${entry.due}T00:00:00.000Z`,
        updated_at: ts,
      },
      { onConflict: "user_id,problem_slug" },
    )
    .then(({ error }: { error: unknown }) => {
      if (error) {
        console.error("review sync failed", error);
        enqueueReview(queued);
        setSyncStatus("failed");
      } else {
        dropQueuedReview(taskId, ts);
        setSyncStatus("synced");
      }
    });
}

/** Schedule a +14-day spaced re-solve (matches the Day-6 two-week re-solve pattern). */
export function scheduleReview(taskId: string, label: string) {
  const ts = new Date().toISOString();
  try {
    const reviews = loadReviews();
    const due = addDaysStr(localDateStr(), REVIEW_INTERVALS[DEFAULT_REVIEW_STEP]);
    const entry: ReviewEntry = { due, label, step: DEFAULT_REVIEW_STEP, reps: 0 };
    reviews[taskId] = entry;
    writeJson(REVIEW_KEY, reviews);
    stampReviewMeta(taskId, ts);
    emit(REVIEW_EVENT);
    const userId = sharedUserId;
    if (isSupabaseConfigured && userId) {
      pushReviewUpsert(userId, taskId, { label, due, step: DEFAULT_REVIEW_STEP, reps: 0 }, ts);
    }
  } catch {
    /* storage unavailable */
  }
}

/**
 * Grade a due re-solve: Again → +1d, Hard → same interval, Good → next step,
 * Easy → skip a step. Updates the due date and syncs next_review to dsa_attempts.
 */
export function gradeReview(taskId: string, grade: ReviewGrade): ReviewEntry | null {
  const ts = new Date().toISOString();
  try {
    const reviews = loadReviews();
    const existing = reviews[taskId];
    if (!existing) return null;
    const step = existing.step ?? DEFAULT_REVIEW_STEP;
    const preview = previewReview({ step }, grade);
    const entry: ReviewEntry = {
      ...existing,
      due: preview.due,
      step: preview.step,
      reps: (existing.reps ?? 0) + 1,
      lastGrade: grade,
    };
    reviews[taskId] = entry;
    writeJson(REVIEW_KEY, reviews);
    stampReviewMeta(taskId, ts);
    emit(REVIEW_EVENT);
    const userId = sharedUserId;
    if (isSupabaseConfigured && userId) {
      pushReviewUpsert(
        userId,
        taskId,
        {
          label: entry.label,
          due: entry.due,
          step: entry.step ?? DEFAULT_REVIEW_STEP,
          reps: entry.reps ?? 0,
          lastGrade: grade,
        },
        ts,
      );
    }
    return entry;
  } catch {
    return null;
  }
}

export function clearReview(taskId: string) {
  const ts = new Date().toISOString();
  try {
    const reviews = loadReviews();
    stampReviewMeta(taskId, ts); // tombstone: deletes the remote row even if absent locally
    if (taskId in reviews) {
      delete reviews[taskId];
      writeJson(REVIEW_KEY, reviews);
    }
    emit(REVIEW_EVENT);
    const userId = sharedUserId;
    if (isSupabaseConfigured && userId) {
      setSyncStatus("pending");
      const queued: ReviewQueueEntry = { op: "delete", taskId, ts };
      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        enqueueReview(queued);
        setSyncStatus("failed");
        return;
      }
      void createClient()
        .from("dsa_attempts")
        .delete()
        .eq("user_id", userId)
        .eq("problem_slug", taskId)
        .then(({ error }: { error: unknown }) => {
          if (error) {
            console.error("review delete sync failed", error);
            enqueueReview(queued);
            setSyncStatus("failed");
          } else {
            dropQueuedReview(taskId, ts);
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
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate the device store after mount; this effect also wires the singleton sync engine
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
          if (typeof navigator !== "undefined" && navigator.onLine === false) {
            setSyncStatus("failed");
            return;
          }
          let hadError = false;
          const hadQueues = loadProgressQueue().length > 0 || loadReviewQueue().length > 0;
          if (Object.keys(loadProgress()).length || Object.keys(loadReviews()).length || hadQueues) {
            setSyncStatus("pending");
          }

          // Paginated pull (PostgREST caps a single response; a full 1,066-task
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
            if (error) {
              hadError = true;
              break;
            }
            if (!page?.length) break;
            rows.push(...(page as unknown as Row[]));
            if (page.length < PAGE) break;
          }
          if (hadError) {
            setSyncStatus("failed");
            return;
          }
          if (
            !rows.length &&
            !Object.keys(loadProgress()).length &&
            !Object.keys(loadReviews()).length &&
            !loadProgressQueue().length &&
            !loadReviewQueue().length
          ) {
            setSyncStatus("synced");
            return;
          }

          // Owner guard: if this browser's stored progress belongs to a different
          // account (shared device, sign-out never tapped), discard it before merge.
          let meta = loadMeta();
          const storedOwner = meta["__owner"];
          let clearedForOwner = false;
          if (storedOwner && storedOwner !== userId) {
            removeKeys([PROGRESS_KEY, NOTES_KEY, REVIEW_KEY, REVIEW_META_KEY, STORAGE_KEYS.progressQueue, STORAGE_KEYS.reviewQueue]);
            meta = {};
            clearedForOwner = true;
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

          try {
            localStorage.setItem(PROGRESS_KEY, JSON.stringify(mergedMap));
            localStorage.setItem(NOTES_KEY, JSON.stringify(mergedNotes));
            localStorage.setItem(META_KEY, JSON.stringify(nextMeta));
          } catch {
            hadError = true;
          }
          setMap(mergedMap);
          setNotes(mergedNotes);

          // DSA review pull-merge (dsa_attempts.problem_slug stores the roadmap taskId).
          let reviewMeta = loadReviewMeta();
          if (clearedForOwner) reviewMeta = {};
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
            if (error) {
              hadError = true;
              break;
            }
            if (!page?.length) break;
            revRows.push(...(page as unknown as RevRow[]));
            if (page.length < PAGE) break;
          }
          if (hadError) {
            setSyncStatus("failed");
            return;
          }
          const remoteRevById = new Map(revRows.map((r) => [r.problem_slug, r]));
          for (const r of revRows) {
            const localTs = reviewMeta[r.problem_slug];
            if (localTs && r.updated_at && localTs > r.updated_at) continue;
            if (r.next_review && r.status === "done") {
              const existing = mergedReviews[r.problem_slug];
              mergedReviews[r.problem_slug] = {
                due: r.next_review.slice(0, 10),
                label: existing?.label ?? r.problem_slug,
                step: existing?.step ?? DEFAULT_REVIEW_STEP,
                reps: existing?.reps ?? 0,
                lastGrade: existing?.lastGrade,
              };
            } else {
              delete mergedReviews[r.problem_slug];
            }
            if (r.updated_at) nextReviewMeta[r.problem_slug] = r.updated_at;
          }
          writeJson(REVIEW_KEY, mergedReviews);
          writeJson(REVIEW_META_KEY, nextReviewMeta);
          emit(REVIEW_EVENT);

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
            if (error) {
              console.error("progress push (login sync) failed", error);
              hadError = true;
            }
          }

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
            if (error) {
              console.error("review push (login sync) failed", error);
              hadError = true;
            }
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
              if (error) {
                console.error("review tombstone delete failed", error);
                hadError = true;
              }
            }
          }

          // Flush persistent outboxes. Entries older than the latest local edit
          // timestamp are dropped: that newer edit already wrote (or will write)
          // the server, so replaying the older payload would clobber it.
          const curReviewMeta = loadReviewMeta();
          const queuedReviews = loadReviewQueue();
          if (queuedReviews.length) {
            const latestByTask = new Map<string, ReviewQueueEntry>();
            for (const q of queuedReviews) {
              const prev = latestByTask.get(q.taskId);
              if (!prev || q.ts > prev.ts) latestByTask.set(q.taskId, q);
            }
            const fresh = [...latestByTask.values()].filter((q) => q.ts >= (curReviewMeta[q.taskId] ?? ""));
            const stillFailed: ReviewQueueEntry[] = [];
            for (const w of fresh) {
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
                if (error) stillFailed.push(w);
              } else {
                const { error } = await supabase
                  .from("dsa_attempts")
                  .delete()
                  .eq("user_id", userId)
                  .eq("problem_slug", w.taskId);
                if (error) stillFailed.push(w);
              }
            }
            saveReviewQueue(stillFailed);
            if (stillFailed.length) hadError = true;
          }

          const curMeta = loadMeta();
          const queuedProgress = loadProgressQueue();
          if (queuedProgress.length) {
            const latestByTask = new Map<string, ProgressQueueEntry>();
            for (const q of queuedProgress) {
              const prev = latestByTask.get(q.taskId);
              if (!prev || q.ts > prev.ts) latestByTask.set(q.taskId, q);
            }
            const fresh = [...latestByTask.values()].filter((q) => q.ts >= (curMeta[q.taskId] ?? ""));
            if (fresh.length) {
              const { error } = await supabase.from("task_progress").upsert(
                fresh.map((w) => ({
                  id: `${userId}:${w.taskId}`,
                  user_id: userId,
                  task_id: w.taskId,
                  status: w.status,
                  completed_at: w.status === "done" ? w.ts : null,
                  note: w.note ? JSON.stringify(w.note) : null,
                  updated_at: w.ts,
                })),
                { onConflict: "user_id,task_id" },
              );
              if (error) {
                hadError = true;
                saveProgressQueue(fresh);
              } else {
                saveProgressQueue([]);
              }
            } else {
              saveProgressQueue([]);
            }
          }

          setSyncStatus(hadError ? "failed" : "synced");
        })();
        syncInFlight = { userId, promise: run };
        try {
          await run;
        } finally {
          if (syncInFlight?.promise === run) syncInFlight = null;
        }
      };
      const runner = () => void sync();
      activeSyncRunner = runner;
      attachGlobalSyncHooks();
      void sync();
      sub = supabase.auth.onAuthStateChange(() => void sync()).data.subscription;
      return () => {
        window.removeEventListener(PROGRESS_EVENT, onChange);
        window.removeEventListener("storage", onChange);
        sub?.unsubscribe();
        if (activeSyncRunner === runner) activeSyncRunner = null;
      };
    }
    return () => {
      window.removeEventListener(PROGRESS_EVENT, onChange);
      window.removeEventListener("storage", onChange);
      sub?.unsubscribe();
    };
  }, []);

  const persist = useCallback(
    (nextMap: Record<string, TaskStatus>, nextNotes: Record<string, TaskNote>, changedId?: string): string => {
      // Synchronous localStorage writes BEFORE any state update / event dispatch,
      // so every hook instance re-reading localStorage sees fresh state (P0 fix).
      const ts = new Date().toISOString();
      try {
        localStorage.setItem(PROGRESS_KEY, JSON.stringify(nextMap));
        localStorage.setItem(NOTES_KEY, JSON.stringify(nextNotes));
        if (changedId) {
          const meta = loadMeta();
          meta[changedId] = ts;
          if (userIdRef.current) meta["__owner"] = userIdRef.current;
          localStorage.setItem(META_KEY, JSON.stringify(meta));
        }
      } catch {
        /* storage unavailable */
      }
      setMap(nextMap);
      setNotes(nextNotes);
      emit(PROGRESS_EVENT);
      return ts;
    },
    [],
  );

  const upsert = useCallback((taskId: string, status: TaskStatus, note: TaskNote | undefined, ts: string) => {
    const userId = sharedUserId ?? userIdRef.current;
    if (!isSupabaseConfigured || !userId) return;
    const queued: ProgressQueueEntry = { taskId, status, note, ts };
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      enqueueProgress(queued);
      setSyncStatus("failed");
      return;
    }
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
          completed_at: status === "done" ? ts : null,
          note: note ? JSON.stringify(note) : null,
          updated_at: ts,
        },
        { onConflict: "user_id,task_id" },
      )
      .then(({ error }: { error: unknown }) => {
        if (error) {
          console.error("progress sync failed", error);
          enqueueProgress(queued);
          setSyncStatus("failed");
        } else {
          dropQueuedProgress(taskId, ts);
          setSyncStatus("synced");
        }
      });
  }, []);

  const setStatus = useCallback(
    (taskId: string, status: TaskStatus) => {
      const prevMap = loadProgress();
      const prevStatus = prevMap[taskId] ?? "todo";
      const nextMap = { ...prevMap, [taskId]: status };
      const nextNotes = loadNotes();
      const ts = persist(nextMap, nextNotes, taskId);
      if ((status === "done" || status === "skipped") && prevStatus !== "done" && prevStatus !== "skipped") {
        recordActivity();
      }
      upsert(taskId, status, nextNotes[taskId], ts);
    },
    [persist, upsert],
  );

  const setStatusWithNote = useCallback(
    (taskId: string, status: TaskStatus, note: TaskNote) => {
      const prevMap = loadProgress();
      const prevStatus = prevMap[taskId] ?? "todo";
      const nextMap = { ...prevMap, [taskId]: status };
      const nextNotes = { ...loadNotes(), [taskId]: note };
      const ts = persist(nextMap, nextNotes, taskId);
      if ((status === "done" || status === "skipped") && prevStatus !== "done" && prevStatus !== "skipped") {
        recordActivity();
      }
      upsert(taskId, status, note, ts);
    },
    [persist, upsert],
  );

  const saveNote = useCallback(
    (taskId: string, note: TaskNote) => {
      const nextNotes = { ...loadNotes(), [taskId]: note };
      const nextMap = loadProgress();
      const ts = persist(nextMap, nextNotes, taskId);
      const status = nextMap[taskId] ?? "todo";
      upsert(taskId, status, note, ts);
    },
    [persist, upsert],
  );

  return { map, notes, setStatus, setStatusWithNote, saveNote };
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
