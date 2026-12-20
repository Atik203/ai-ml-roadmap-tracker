"use client";

import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Clock3,
  Code,
  Download,
  Cpu,
  Flag,
  FlaskConical,
  GraduationCap,
  HelpCircle,
  Languages,
  Moon,
  NotebookPen,
  RotateCcw,
  Sigma,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import { GITHUB_REPO } from "@/lib/repo";
import type { Task } from "@/lib/content";
import StatusToggle from "./StatusToggle";
import TaskNoteSummary from "./TaskNoteSummary";
import YoutubeEmbed from "./YoutubeEmbed";
import FocusTimer from "./FocusTimer";
import LocalIeltsTaskChip from "./LocalIeltsTaskChip";

// Subject/category colours only — not status colours (those live in the status tokens).
const TYPE_STYLES: Record<string, { label: string; icon: LucideIcon; chip: string; bar: string }> = {
  theory: { label: "Theory", icon: GraduationCap, chip: "chip chip-sky", bar: "bg-sky-500" },
  reading: { label: "Reading", icon: BookOpen, chip: "chip chip-amber", bar: "bg-amber-500" },
  lab: { label: "Lab", icon: FlaskConical, chip: "chip chip-emerald", bar: "bg-emerald-500" },
  math: { label: "Math", icon: Sigma, chip: "chip chip-violet", bar: "bg-violet-500" },
  software: { label: "Software", icon: Code, chip: "chip chip-orange", bar: "bg-orange-500" },
  "core-cs": { label: "Core CS", icon: Cpu, chip: "chip chip-teal", bar: "bg-teal-500" },
  dsa: { label: "DSA", icon: Trophy, chip: "chip chip-rose", bar: "bg-rose-500" },
  ielts: { label: "IELTS", icon: Languages, chip: "chip chip-cyan", bar: "bg-cyan-500" },
  review: { label: "Review", icon: RotateCcw, chip: "chip chip-neutral", bar: "bg-neutral-400" },
  gate: { label: "Month Gate", icon: Flag, chip: "chip chip-lime", bar: "bg-lime-500" },
  rest: { label: "Rest", icon: Moon, chip: "chip chip-neutral", bar: "bg-neutral-300" },
};

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export default function TaskCard({
  task,
  bookTitle,
}: {
  task: Task;
  /** Short book title for the bookRef chip (resolved on the server). */
  bookTitle?: string;
}) {
  const style = TYPE_STYLES[task.type] ?? TYPE_STYLES.review;
  const Icon = style.icon;
  const ref = task.bookRef;

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-line bg-surface p-4 pl-5 shadow-[0_1px_2px_rgba(16,24,20,0.05)] transition hover:shadow-md sm:p-5 sm:pl-6">
      <span className={`absolute inset-y-0 left-0 w-1.5 ${style.bar}`} aria-hidden />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="task-meta flex flex-wrap items-center gap-2">
          <span className={style.chip}>
            <Icon className="size-3.5" aria-hidden />
            {style.label}
          </span>
          {task.aiMode === "attempt-first" && (
            <span
              className="task-chip-extra chip chip-rose"
              title="Attempt 20-30 min AI-off before any AI help"
            >
              Attempt first
            </span>
          )}
          {task.aiMode === "full-send-verify" && (
            <span
              className="task-chip-extra chip chip-sky"
              title="AI may generate boilerplate; you must run/test/measure the output"
            >
              Full-send + verify
            </span>
          )}
          {task.neetcode150 && (
            <span className="task-chip-extra chip chip-orange" title="Part of the NeetCode 150 problem set">
              NeetCode 150
            </span>
          )}
          {task.optional && <span className="task-chip-extra chip chip-neutral">Optional</span>}
          <span className="task-minutes inline-flex items-center gap-1 text-xs font-medium text-ink-4 tabular-nums">
            <Clock3 className="size-3.5" aria-hidden /> {task.plannedMinutes}m
          </span>
          {(task.type === "dsa" || task.type === "lab" || task.type === "theory") && (
            <span className="task-timer inline-flex">
              <FocusTimer
                key={task.id}
                taskId={task.id}
                taskTitle={task.title}
                minutes={task.plannedMinutes}
              />
            </span>
          )}
        </div>
        <StatusToggle taskId={task.id} title={task.title} taskType={task.type} />
      </div>
      <h3 className="mt-2.5 leading-snug font-semibold text-ink">{task.title}</h3>

      {task.details && (
        <p className="task-details mt-2 text-sm leading-relaxed text-ink-3">{task.details}</p>
      )}

      {ref && (
        <p className="task-bookref mt-3 flex gap-2 rounded-xl border border-accent-line bg-accent-soft px-3 py-2.5 text-xs leading-relaxed text-ink">
          <BookOpen className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
          <span>
            <span className="font-bold">Exact to study:</span>{" "}
            {bookTitle ? (
              <span className="font-semibold">{bookTitle}</span>
            ) : (
              <span className="font-semibold">Book</span>
            )}{" "}
            — Ch. {ref.chapter}
            {ref.sectionLabel ? `: ${ref.sectionLabel}` : ""}
            {ref.pagePrinted ? ` · printed ${ref.pagePrinted}` : ""}
            {ref.pagePdf ? ` · PDF ${ref.pagePdf}` : ""}
            {ref.note && !ref.note.startsWith("TODO") ? ` · ${ref.note}` : " · pages pending book audit"}
          </span>
        </p>
      )}

      {task.subSteps && task.subSteps.length > 0 && (
        <ol className="task-substeps mt-3 space-y-1.5">
          {task.subSteps.map((s, i) => (
            <li key={i} className="flex items-center gap-2.5 text-sm text-ink-2">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-surface-2 text-xs font-bold text-ink-3">
                {i + 1}
              </span>
              <span className="flex-1">{s.title}</span>
              <span className="shrink-0 text-xs font-medium text-ink-4 tabular-nums">{s.plannedMinutes}m</span>
            </li>
          ))}
        </ol>
      )}

      {task.labPath && (
        <div className="task-lab mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-[#0b130f] px-3.5 py-2.5">
          <NotebookPen className="size-4 text-emerald-400" aria-hidden />
          <a
            className="inline-flex min-h-11 items-center rounded-md text-xs font-semibold text-white underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none lg:min-h-8"
            href={`${GITHUB_REPO}/blob/main/${task.labPath}`}
            target="_blank"
            rel="noreferrer"
          >
            Notebook on GitHub
            <span className="sr-only">(opens in new tab)</span>
          </a>
          <span className="hidden text-xs text-white/70 sm:inline">{task.labPath}</span>
          <a
            className="ml-auto inline-flex min-h-11 items-center gap-1 rounded-md text-xs font-medium text-emerald-300 hover:text-emerald-200 focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none lg:min-h-8"
            href={`https://colab.research.google.com/github/Atik203/ai-ml-roadmap-tracker/blob/main/${task.labPath}`}
            target="_blank"
            rel="noreferrer"
            title="Open directly in Colab (public repo — works without a GitHub login)"
          >
            Open in Colab <ArrowUpRight className="size-3.5" aria-hidden />
            <span className="sr-only">(opens in new tab)</span>
          </a>
          <a
            className="inline-flex min-h-11 items-center gap-1 rounded-md text-xs font-medium text-white/70 hover:text-emerald-200 focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none lg:min-h-8"
            href={`${GITHUB_REPO}/blob/main/${task.labPath}?raw=true`}
            target="_blank"
            rel="noreferrer"
            title="Open the raw .ipynb JSON in a new tab; use File → Save Page, or download from GitHub"
          >
            <Download className="size-3.5" aria-hidden /> Raw .ipynb
            <span className="sr-only">(opens the raw notebook file in a new tab)</span>
          </a>
        </div>
      )}

      {task.resources && task.resources.length > 0 && (
        <div className="task-resources mt-3 flex flex-wrap gap-2">
          {task.resources.map((r, i) =>
            r.kind === "youtube" && r.url ? (
              <YoutubeEmbed
                key={i}
                url={r.url}
                label={r.label}
                startSec={r.startSec}
                endSec={r.endSec}
              />
            ) : r.url && r.url.startsWith("https://") ? (
              <a
                key={i}
                href={`${r.url}${r.startSec && r.startSec > 0 ? `${r.url.includes("?") ? "&" : "?"}t=${r.startSec}s` : ""}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-1 rounded-full border border-line-2 px-3 py-1 text-xs font-medium text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
              >
                {r.label}{" "}
                <span className="hidden font-normal text-ink-4 sm:inline">· {hostOf(r.url)}</span>{" "}
                <span className="sr-only">(opens in new tab)</span>{" "}
                <ArrowUpRight className="size-3" aria-hidden />
              </a>
            ) : (
              <span
                key={i}
                className="inline-flex min-h-11 items-center rounded-full border border-dashed border-line-2 px-3 py-1 text-xs font-medium text-ink-3"
              >
                {r.label} · {r.kind === "local-book" ? "your copy" : r.kind === "dataset" ? "created in lab" : "link pending"}
              </span>
            ),
          )}
        </div>
      )}

      {(task.doneWhen?.length || task.checkpoint?.length) && (
        <div className="task-checklist mt-4 grid gap-2 border-t border-dashed border-line pt-3 text-xs leading-relaxed text-ink-3 sm:grid-cols-2">          {task.doneWhen && task.doneWhen.length > 0 && (
            <p className="flex gap-1.5">
              <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden />
              <span>
                <span className="font-semibold text-ink-2">Done when:</span> {task.doneWhen.join(" · ")}
              </span>
            </p>
          )}
          {task.checkpoint && task.checkpoint.length > 0 && (
            <p className="flex gap-1.5">
              <HelpCircle className="mt-0.5 size-3.5 shrink-0 text-warn" aria-hidden />
              <span>
                <span className="font-semibold text-ink-2">Checkpoint:</span> {task.checkpoint.join(" · ")}
              </span>
            </p>
          )}
        </div>
      )}

      {task.type === "ielts" && (
        <div className="task-ielts">
          <LocalIeltsTaskChip taskId={task.id} title={task.title} />
        </div>
      )}

      <TaskNoteSummary taskId={task.id} taskType={task.type} title={task.title} />
    </article>
  );
}
