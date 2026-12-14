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
import { GITHUB_REPO, type Task } from "@/lib/content";
import StatusToggle from "./StatusToggle";
import TaskReflection from "./TaskReflection";
import YoutubeEmbed from "./YoutubeEmbed";
import FocusTimer from "./FocusTimer";

const TYPE_STYLES: Record<string, { label: string; icon: LucideIcon; chip: string; bar: string }> = {
  theory: { label: "Theory", icon: GraduationCap, chip: "bg-sky-50 text-sky-700 ring-sky-200", bar: "bg-sky-500" },
  reading: { label: "Reading", icon: BookOpen, chip: "bg-amber-50 text-amber-800 ring-amber-200", bar: "bg-amber-500" },
  lab: { label: "Lab", icon: FlaskConical, chip: "bg-emerald-50 text-emerald-700 ring-emerald-200", bar: "bg-emerald-500" },
  math: { label: "Math", icon: Sigma, chip: "bg-violet-50 text-violet-700 ring-violet-200", bar: "bg-violet-500" },
  software: { label: "Software", icon: Code, chip: "bg-orange-50 text-orange-700 ring-orange-200", bar: "bg-orange-500" },
  "core-cs": { label: "Core CS", icon: Cpu, chip: "bg-teal-50 text-teal-700 ring-teal-200", bar: "bg-teal-500" },
  dsa: { label: "DSA", icon: Trophy, chip: "bg-rose-50 text-rose-700 ring-rose-200", bar: "bg-rose-500" },
  ielts: { label: "IELTS", icon: Languages, chip: "bg-cyan-50 text-cyan-700 ring-cyan-200", bar: "bg-cyan-500" },
  review: { label: "Review", icon: RotateCcw, chip: "bg-neutral-100 text-neutral-600 ring-neutral-200", bar: "bg-neutral-400" },
  gate: { label: "Month Gate", icon: Flag, chip: "bg-lime-50 text-lime-800 ring-lime-300", bar: "bg-lime-500" },
  rest: { label: "Rest", icon: Moon, chip: "bg-neutral-100 text-neutral-700 ring-neutral-200", bar: "bg-neutral-300" },
};

export default function TaskCard({ task }: { task: Task }) {
  const style = TYPE_STYLES[task.type] ?? TYPE_STYLES.review;
  const Icon = style.icon;
  const ref = task.bookRef;

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-neutral-200/90 bg-white p-4 pl-5 shadow-[0_1px_2px_rgba(16,24,20,0.05)] transition hover:shadow-md sm:p-5 sm:pl-6">
      <span className={`absolute inset-y-0 left-0 w-1.5 ${style.bar}`} aria-hidden />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${style.chip}`}>
            <Icon className="size-3.5" aria-hidden />
            {style.label}
          </span>
          {task.aiMode === "attempt-first" && (
            <span
              className="inline-flex items-center rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 ring-1 ring-rose-200"
              title="Attempt 20-30 min AI-off before any AI help"
            >
              Attempt first
            </span>
          )}
          {task.aiMode === "full-send-verify" && (
            <span
              className="inline-flex items-center rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold text-sky-700 ring-1 ring-sky-200"
              title="AI may generate boilerplate; you must run/test/measure the output"
            >
              Full-send + verify
            </span>
          )}
          {task.neetcode150 && (
            <span
              className="inline-flex items-center rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-orange-700 ring-1 ring-orange-200"
              title="Part of the NeetCode 150 problem set"
            >
              NeetCode 150
            </span>
          )}
          {task.optional && (
            <span className="inline-flex items-center rounded-full bg-neutral-100 px-2.5 py-0.5 text-[11px] font-bold text-neutral-700 ring-1 ring-neutral-300">
              Optional
            </span>
          )}
          <span className="inline-flex items-center gap-1 text-xs font-medium text-neutral-500 tabular-nums">
            <Clock3 className="size-3.5" aria-hidden /> {task.plannedMinutes}m
          </span>
          {(task.type === "dsa" || task.type === "lab" || task.type === "theory") && (
            <FocusTimer key={task.id} minutes={task.plannedMinutes} />
          )}
        </div>
        <StatusToggle taskId={task.id} title={task.title} taskType={task.type} />
      </div>
      <h3 className="mt-2.5 leading-snug font-semibold text-neutral-900">{task.title}</h3>
      <TaskReflection taskId={task.id} taskType={task.type} />

      {task.details && <p className="mt-2 text-sm leading-relaxed text-neutral-600">{task.details}</p>}

      {ref && (
        <p className="mt-3 flex gap-2 rounded-xl border border-emerald-100 bg-emerald-50/70 px-3 py-2.5 text-xs leading-relaxed text-emerald-950">
          <BookOpen className="mt-0.5 size-4 shrink-0 text-emerald-700" aria-hidden />
          <span>
            <span className="font-bold">Exact to study:</span> Ch. {ref.chapter}
            {ref.sectionLabel ? ` — ${ref.sectionLabel}` : ""}
            {ref.pagePrinted ? ` · printed ${ref.pagePrinted}` : ""}
            {ref.pagePdf ? ` · PDF ${ref.pagePdf}` : ""}
            {ref.note && !ref.note.startsWith("TODO") ? ` · ${ref.note}` : " · pages pending book audit"}
          </span>
        </p>
      )}

      {task.subSteps && task.subSteps.length > 0 && (
        <ol className="mt-3 space-y-1.5">
          {task.subSteps.map((s, i) => (
            <li key={i} className="flex items-center gap-2.5 text-sm text-neutral-700">
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-neutral-100 text-[10px] font-bold text-neutral-600">
                {i + 1}
              </span>
              <span className="flex-1">{s.title}</span>
              <span className="shrink-0 text-xs font-medium text-neutral-500 tabular-nums">{s.plannedMinutes}m</span>
            </li>
          ))}
        </ol>
      )}

      {task.labPath && (
        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-[#0b130f] px-3.5 py-2.5">
          <NotebookPen className="size-4 text-emerald-400" aria-hidden />
          <a
            className="inline-flex min-h-11 items-center rounded-md text-xs font-semibold text-white underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none lg:min-h-8"
            href={`${GITHUB_REPO}/blob/main/${task.labPath}`}
            target="_blank"
            rel="noreferrer"
          >
            Notebook on GitHub
          </a>
          <span className="hidden text-[11px] text-white/70 sm:inline">{task.labPath}</span>
          <a
            className="ml-auto inline-flex min-h-11 items-center gap-1 rounded-md text-xs font-medium text-emerald-300 hover:text-emerald-200 focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none lg:min-h-8"
            href={`https://colab.research.google.com/github/Atik203/ai-ml-roadmap-tracker/blob/main/${task.labPath}`}
            target="_blank"
            rel="noreferrer"
            title="Open directly in Colab (public repo — works without a GitHub login)"
          >
            Open in Colab <ArrowUpRight className="size-3.5" aria-hidden />
          </a>
          <a
            className="inline-flex min-h-11 items-center gap-1 rounded-md text-xs font-medium text-white/70 hover:text-emerald-200 focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none lg:min-h-8"
            href={`${GITHUB_REPO}/blob/main/${task.labPath}?raw=true`}
            title="Fallback: download the .ipynb and upload it in Colab (File → Upload)"
          >
            <Download className="size-3.5" aria-hidden /> .ipynb
          </a>
        </div>
      )}

      {task.resources && task.resources.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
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
                className="inline-flex min-h-11 items-center gap-1 rounded-full border border-neutral-300 px-3 py-1 text-xs font-medium text-neutral-700 transition hover:border-emerald-600 hover:text-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none"
              >
                {r.label} <span className="hidden font-normal text-neutral-600 sm:inline">· {new URL(r.url).hostname.replace(/^www\./, "")}</span> <span className="sr-only">(opens in new tab)</span> <ArrowUpRight className="size-3" aria-hidden />
              </a>
            ) : (
              <span
                key={i}
                className="inline-flex min-h-9 items-center rounded-full border border-dashed border-neutral-400 px-3 py-1 text-xs font-medium text-neutral-600"
              >
                {r.label} · {r.kind === "local-book" ? "your copy" : r.kind === "dataset" ? "created in lab" : "link pending"}
              </span>
            ),
          )}
        </div>
      )}

      {(task.doneWhen?.length || task.checkpoint?.length) && (
        <div className="mt-4 grid gap-2 border-t border-dashed border-neutral-200 pt-3 text-xs leading-relaxed text-neutral-600 sm:grid-cols-2">
          {task.doneWhen && task.doneWhen.length > 0 && (
            <p className="flex gap-1.5">
              <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-600" aria-hidden />
              <span>
                <span className="font-semibold text-neutral-800">Done when:</span> {task.doneWhen.join(" · ")}
              </span>
            </p>
          )}
          {task.checkpoint && task.checkpoint.length > 0 && (
            <p className="flex gap-1.5">
              <HelpCircle className="mt-0.5 size-3.5 shrink-0 text-amber-600" aria-hidden />
              <span>
                <span className="font-semibold text-neutral-800">Checkpoint:</span> {task.checkpoint.join(" · ")}
              </span>
            </p>
          )}
        </div>
      )}
    </article>
  );
}
