import { GITHUB_REPO, type Task } from "@/lib/content";
import StatusToggle from "./StatusToggle";

const TYPE_LABEL: Record<string, string> = {
  theory: "Theory",
  reading: "Reading",
  lab: "Lab",
  math: "Math",
  software: "Software",
  "core-cs": "Core CS",
  dsa: "DSA",
  ielts: "IELTS",
  review: "Review",
  gate: "Month Gate",
  rest: "Rest",
};

export default function TaskCard({ task }: { task: Task }) {
  const ref = task.bookRef;
  return (
    <article className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-wide text-neutral-500 uppercase">
            {TYPE_LABEL[task.type] ?? task.type} · {task.plannedMinutes}m
          </p>
          <h3 className="mt-1 font-semibold text-neutral-900">{task.title}</h3>
        </div>
        {task.type !== "rest" && <StatusToggle taskId={task.id} />}
      </div>

      {task.details && <p className="mt-2 text-sm text-neutral-600">{task.details}</p>}

      {ref && (
        <p className="mt-3 rounded-lg bg-neutral-50 px-3 py-2 text-xs text-neutral-700">
          <span className="font-semibold">Exact to study:</span> Ch. {ref.chapter}
          {ref.sectionLabel ? ` — ${ref.sectionLabel}` : ""}
          {ref.pagePrinted ? ` · printed ${ref.pagePrinted}` : ""}
          {ref.pagePdf ? ` · PDF ${ref.pagePdf}` : ""}
          {ref.note && !ref.note.startsWith("TODO") ? ` · ${ref.note}` : " · pages pending book audit"}
        </p>
      )}

      {task.subSteps && task.subSteps.length > 0 && (
        <ul className="mt-3 space-y-1 text-sm text-neutral-700">
          {task.subSteps.map((s, i) => (
            <li key={i} className="flex justify-between gap-3">
              <span>{s.title}</span>
              <span className="shrink-0 text-neutral-400">{s.plannedMinutes}m</span>
            </li>
          ))}
        </ul>
      )}

      {task.labPath && (
        <p className="mt-3 text-xs">
          <a
            className="font-medium text-emerald-700 underline-offset-2 hover:underline"
            href={`${GITHUB_REPO}/blob/main/${task.labPath}`}
            target="_blank"
            rel="noreferrer"
          >
            📓 Lab file on GitHub: {task.labPath}
          </a>{" "}
          <a
            className="text-neutral-500 underline-offset-2 hover:underline"
            href={`https://colab.research.google.com/github/Atik203/ai-ml-roadmap-tracker/blob/main/${task.labPath}`}
            target="_blank"
            rel="noreferrer"
          >
            Open in Colab ↗
          </a>
        </p>
      )}

      {task.resources && task.resources.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {task.resources.map((r, i) =>
            r.url ? (
              <a
                key={i}
                href={r.url}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-neutral-300 px-3 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
              >
                {r.label} ↗
              </a>
            ) : (
              <span
                key={i}
                className="rounded-full border border-dashed border-neutral-300 px-3 py-1 text-xs text-neutral-400"
              >
                {r.label} (link pending)
              </span>
            ),
          )}
        </div>
      )}

      {task.doneWhen && task.doneWhen.length > 0 && (
        <div className="mt-3 text-xs text-neutral-600">
          <span className="font-semibold text-neutral-800">Done when:</span>{" "}
          {task.doneWhen.join(" · ")}
        </div>
      )}
      {task.checkpoint && task.checkpoint.length > 0 && (
        <div className="mt-1 text-xs text-neutral-600">
          <span className="font-semibold text-neutral-800">Checkpoint:</span>{" "}
          {task.checkpoint.join(" · ")}
        </div>
      )}
    </article>
  );
}
