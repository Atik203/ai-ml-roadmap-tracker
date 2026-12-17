"use client";

import { useState } from "react";
import { FileText } from "lucide-react";
import { toast } from "sonner";
import { STORAGE_KEYS, readJson } from "@/lib/storage-keys";
import { useScheduleMode } from "@/lib/use-schedule-mode";
import { localDateStr, formatDuration, parseYmd } from "@/lib/dates";
import type { SearchIndex } from "@/lib/search-types";

type ProgressMap = Record<string, string>;
type NotesMap = Record<string, { attempt?: string; verified?: string; known?: boolean; knownEvidence?: string }>;
type ReviewsMap = Record<string, { due: string; label: string; step?: number }>;
type Scores = { week: number; skill: string; band: number; source?: string }[];
type WeekReview = { wins?: string; blockers?: string; next?: string; updatedAt?: string };
type BookProgress = Record<string, { chapters?: string[]; done?: boolean }>;
type ProjectChecks = Record<string, boolean>;
type ProjectArtifacts = Record<string, string>;

const SKILL_LABELS: Record<string, string> = {
  listening: "Listening",
  reading: "Reading",
  "writing-t1": "Writing Task 1",
  "writing-t2": "Writing Task 2",
  speaking: "Speaking",
  overall: "Overall",
};

function oneLine(v: string | undefined): string {
  return (v ?? "").replace(/\s+/g, " ").trim();
}

function mdCell(v: string | undefined): string {
  return oneLine(v).replace(/\|/g, "\\|") || "—";
}

function sum(values: number[]): number {
  return values.reduce((a, b) => a + b, 0);
}

/**
 * Markdown / Obsidian study log: settings, week-by-week progress, completed
 * tasks with reflections, weekly reviews, IELTS scores, book + project
 * trackers, DSA reviews and the last 14 days of focus time.
 */
export default function ExportMarkdown() {
  const { mode } = useScheduleMode();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function exportMarkdown() {
    setBusy(true);
    setMsg(null);
    setError(null);
    const toastId = toast.loading("Building study log…");
    try {
      const res = await fetch("/search-index");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const index = (await res.json()) as SearchIndex;
      const progress = readJson<ProgressMap>(STORAGE_KEYS.progress, {});
      const notes = readJson<NotesMap>(STORAGE_KEYS.notes, {});
      const settings = readJson<{ startDate?: string | null; weeklyHours?: number | null; ieltsTarget?: number | null }>(
        STORAGE_KEYS.settings,
        {},
      );
      const reviews = readJson<ReviewsMap>(STORAGE_KEYS.reviews, {});
      const scores = readJson<Scores>(STORAGE_KEYS.ielts, []);
      const weekReviews = readJson<Record<string, WeekReview>>(STORAGE_KEYS.weekReviews, {});
      const books = readJson<BookProgress>(STORAGE_KEYS.bookProgress, {});
      const projectChecks = readJson<ProjectChecks>(STORAGE_KEYS.projectChecks, {});
      const artifacts = readJson<ProjectArtifacts>(STORAGE_KEYS.projectArtifacts, {});
      const focus = readJson<Record<string, number>>(STORAGE_KEYS.focus, {});
      const activity = readJson<Record<string, number>>(STORAGE_KEYS.activity, {});

      const taskById = new Map(index.tasks.map((t) => [t.id, t]));
      const taskStatus = (id: string): string => (progress[id] && progress[id] !== "todo" ? progress[id] : "todo");
      const scheduledDay = (t: SearchIndex["tasks"][number]) =>
        mode === "block" ? (t.blockDay ?? t.day) : t.day;

      let done = 0;
      let known = 0;
      let doing = 0;
      for (const t of index.tasks) {
        const s = taskStatus(t.id);
        if (s === "done") done += 1;
        else if (s === "skipped") known += 1;
        else if (s === "in_progress") doing += 1;
      }

      const lines: string[] = [];
      lines.push("# AI/ML Engineer Roadmap — Study Log", "");
      lines.push(`Exported: ${new Date().toLocaleString("en-US")}`);
      lines.push("");
      lines.push("## Settings");
      lines.push(`- Start date: ${settings.startDate && parseYmd(settings.startDate) ? settings.startDate : "not set"}`);
      lines.push(`- Weekly hours target: ${settings.weeklyHours ?? "not set (roadmap default 22 h/week)"}`);
      lines.push(`- IELTS target band: ${settings.ieltsTarget != null ? settings.ieltsTarget.toFixed(1) : "not set"}`);
      lines.push(`- Schedule layout: ${mode === "block" ? "Block week (3 subjects/day)" : "Balanced week (all tracks daily)"}`);
      lines.push("");
      lines.push("## Progress");
      lines.push(`- **Done:** ${done} / ${index.tasks.length}`);
      lines.push(`- **Known (proven, counted separately):** ${known}`);
      lines.push(`- **In progress:** ${doing}`);
      const activeDays = Object.entries(activity).filter(([, n]) => n > 0).length;
      lines.push(`- **Active study days logged:** ${activeDays}`);
      const focusTotal = sum(Object.values(focus).filter((n) => typeof n === "number"));
      lines.push(`- **Focus time logged (all time):** ${formatDuration(focusTotal)}`);
      lines.push("");

      // Week-by-week progress (only weeks with any recorded activity)
      lines.push("### Week-by-week progress");
      lines.push("");
      lines.push("| Week | Theme | Done | Known | In progress | Total |");
      lines.push("|---:|---|---:|---:|---:|---:|");
      let anyWeek = false;
      for (const w of index.weeks) {
        const weekTasks = index.tasks.filter((t) => t.week === w.week);
        const c = { done: 0, known: 0, doing: 0 };
        for (const t of weekTasks) {
          const s = taskStatus(t.id);
          if (s === "done") c.done += 1;
          else if (s === "skipped") c.known += 1;
          else if (s === "in_progress") c.doing += 1;
        }
        if (c.done + c.known + c.doing === 0) continue;
        anyWeek = true;
        lines.push(
          `| ${w.week} | ${mdCell(w.theme)} | ${c.done} | ${c.known} | ${c.doing} | ${weekTasks.length} |`,
        );
      }
      if (!anyWeek) lines.push("| — | No tasks marked yet | 0 | 0 | 0 | 0 |");
      lines.push("");

      // Completed tasks + reflections, grouped by week
      lines.push("## Completed tasks, Known evidence & reflections");
      lines.push("");
      let anyTask = false;
      for (const w of index.weeks) {
        const items = index.tasks
          .filter((t) => t.week === w.week)
          .filter((t) => {
            const s = taskStatus(t.id);
            return s === "done" || s === "skipped";
          })
          .sort(
            (a, b) =>
              scheduledDay(a) - scheduledDay(b) ||
              a.day - b.day ||
              (a.blockOrder ?? 0) - (b.blockOrder ?? 0),
          );
        if (items.length === 0) continue;
        if (!anyTask) anyTask = true;
        lines.push(`### Week ${w.week} — ${w.theme}`, "");
        for (const t of items) {
          const s = taskStatus(t.id);
          const n = notes[t.id];
          if (s === "done") {
            lines.push(`- [x] **${t.title}** _(Day ${scheduledDay(t)}, ${t.minutes}m)_`);
            if (n?.attempt || n?.verified) {
              if (n?.attempt) lines.push(`  - Attempt: ${oneLine(n.attempt)}`);
              if (n?.verified) lines.push(`  - Verified: ${oneLine(n.verified)}`);
            }
          } else {
            lines.push(`- [Known] **${t.title}** _(Day ${scheduledDay(t)}, ${t.minutes}m)_`);
            if (n?.knownEvidence) lines.push(`  - Evidence: ${oneLine(n.knownEvidence)}`);
          }
        }
        lines.push("");
      }
      if (!anyTask) {
        lines.push("_Nothing marked Done or Known yet._", "");
      }

      // Weekly reviews
      const reviewWeeks = Object.keys(weekReviews)
        .map(Number)
        .filter((n) => Number.isInteger(n))
        .sort((a, b) => a - b);
      lines.push("## Weekly reviews");
      lines.push("");
      if (reviewWeeks.length === 0) {
        lines.push("_No weekly reviews written yet._", "");
      } else {
        for (const w of reviewWeeks) {
          const r = weekReviews[String(w)];
          lines.push(`### Week ${w}`, "");
          if (r?.wins) lines.push(`- **Went well:** ${oneLine(r.wins)}`);
          if (r?.blockers) lines.push(`- **Blocked by:** ${oneLine(r.blockers)}`);
          if (r?.next) lines.push(`- **Next week adjustment:** ${oneLine(r.next)}`);
          lines.push("");
        }
      }

      // IELTS scores
      lines.push("## IELTS scores (externally marked)");
      lines.push("");
      if (!Array.isArray(scores) || scores.length === 0) {
        lines.push("_No IELTS scores logged yet._", "");
      } else {
        lines.push("| Week | Skill | Band | Marked by / source |");
        lines.push("|---:|---|---:|---|");
        for (const s of [...scores].sort((a, b) => b.week - a.week)) {
          lines.push(`| ${s.week} | ${SKILL_LABELS[s.skill] ?? mdCell(s.skill)} | ${s.band.toFixed(1)} | ${mdCell(s.source)} |`);
        }
        lines.push("");
      }

      // DSA reviews
      const reviewEntries = Object.entries(reviews).sort((a, b) => a[1].due.localeCompare(b[1].due));
      lines.push("## DSA spaced reviews scheduled");
      lines.push("");
      if (reviewEntries.length === 0) {
        lines.push("_No DSA re-solves scheduled yet._", "");
      } else {
        lines.push("| Due | Task | Interval (days) |");
        lines.push("|---|---|---:|");
        for (const [id, e] of reviewEntries) {
          const label = taskById.get(id)?.title ?? e.label;
          const days = [1, 3, 7, 14, 30, 60, 90][Math.min(e.step ?? 3, 6)] ?? 14;
          lines.push(`| ${e.due} | ${mdCell(label)} | ${days} |`);
        }
        lines.push("");
      }

      // Books
      lines.push("## Book tracker");
      lines.push("");
      const bookEntries = Object.entries(books);
      if (bookEntries.length === 0) {
        lines.push("_No chapters ticked yet._", "");
      } else {
        for (const [slug, bp] of bookEntries) {
          if (!bp || (!bp.done && !(bp.chapters?.length))) continue;
          const meta = index.books.find((b) => b.slug === slug);
          const title = meta ? `${meta.title} — ${meta.author}` : slug;
          const parts: string[] = [];
          if (bp.chapters?.length) parts.push(`chapters read: ${[...bp.chapters].sort((a, b) => Number(a) - Number(b)).join(", ")}`);
          if (bp.done) parts.push("finished");
          lines.push(`- **${title}**: ${parts.join(" · ")}`);
        }
        lines.push("");
      }

      // Project checklists + artifacts
      const projectKeys = Object.keys(projectChecks).filter((k) => projectChecks[k]);
      lines.push("## Project checklists & artifacts");
      lines.push("");
      if (projectKeys.length === 0 && Object.keys(artifacts).length === 0) {
        lines.push("_No project milestones ticked yet._", "");
      } else {
        for (const k of projectKeys) lines.push(`- [x] ${k}`);
        for (const [pid, url] of Object.entries(artifacts)) {
          if (url) lines.push(`- Artifact **${pid}**: ${url}`);
        }
        lines.push("");
      }

      // Focus log (last 14 days)
      lines.push("## Focus time — last 14 days");
      lines.push("");
      const today = localDateStr();
      const base = new Date(`${today}T00:00:00Z`).getTime();
      const recent = Object.entries(focus)
        .filter(([day, sec]) => {
          const t = new Date(`${day}T00:00:00Z`).getTime();
          if (Number.isNaN(t) || typeof sec !== "number" || sec <= 0) return false;
          const diff = Math.round((base - t) / 86_400_000);
          return diff >= 0 && diff < 14;
        })
        .sort((a, b) => b[0].localeCompare(a[0]));
      if (recent.length === 0) {
        lines.push("_No focus sessions logged in the last 14 days._", "");
      } else {
        for (const [day, sec] of recent) lines.push(`- ${day}: ${formatDuration(sec)}`);
        lines.push("");
      }

      const markdown = lines.join("\n");
      const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `roadmap-study-log-${today}.md`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMsg("Study log exported ✓ Open in Obsidian, Notion or any Markdown editor.");
      toast.success("Study log exported", { id: toastId, description: "Open the .md in Obsidian, Notion or any editor." });
    } catch {
      setError("Could not build the Markdown export right now. Check your connection and retry.");
      toast.error("Study log export failed", { id: toastId, description: "Check your connection and retry." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={() => void exportMarkdown()}
        disabled={busy}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line-2 bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none disabled:cursor-wait disabled:opacity-60"
      >
        <FileText className="size-4" aria-hidden /> {busy ? "Building study log…" : "Export study log (Markdown)"}
      </button>
      {msg && (
        <span role="status" className="text-sm font-medium text-accent">
          {msg}
        </span>
      )}
      {error && (
        <span role="alert" className="text-sm font-medium text-danger">
          {error}
        </span>
      )}
    </div>
  );
}
