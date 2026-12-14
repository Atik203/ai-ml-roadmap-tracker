import Link from "next/link";
import { notFound } from "next/navigation";
import TaskCard from "@/components/TaskCard";
import { getWeek, tasksByDay } from "@/lib/content";

export function generateStaticParams() {
  return [{ week: "1" }, { week: "2" }, { week: "3" }, { week: "4" }];
}

export default async function WeekPage({
  params,
}: {
  params: Promise<{ week: string }>;
}) {
  const { week: weekParam } = await params;
  const week = Number(weekParam);
  if (!Number.isInteger(week) || week < 1 || week > 4) notFound();
  const data = getWeek(week);

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8">
      <Link href="/" className="text-sm font-medium text-emerald-700 hover:underline">
        ← All weeks
      </Link>
      <p className="mt-4 text-xs font-semibold tracking-widest text-emerald-700 uppercase">
        Month 1 · Week {data.week}
      </p>
      <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{data.theme}</h1>
      <p className="mt-2 max-w-3xl text-neutral-600">{data.goal}</p>

      <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
        {data.keyModel && (
          <p className="rounded-xl bg-neutral-100 p-3">
            <span className="font-semibold">Key model: </span>
            {data.keyModel}
          </p>
        )}
        {data.artifact && (
          <p className="rounded-xl bg-emerald-50 p-3">
            <span className="font-semibold">Artifact: </span>
            {data.artifact}
          </p>
        )}
        {data.labSetup && (
          <p className="rounded-xl bg-neutral-100 p-3 sm:col-span-2">
            <span className="font-semibold">Lab setup: </span>
            {data.labSetup}
          </p>
        )}
      </div>

      {[1, 2, 3, 4, 5, 6, 7].map((day) => {
        const tasks = tasksByDay(data, day);
        if (tasks.length === 0) return null;
        const mins = tasks.reduce((n, t) => n + t.plannedMinutes, 0);
        const label =
          day === 6 ? "Review" : day === 7 ? "Rest" : week === 4 && day === 5 ? "Gate" : `Focus Day ${day}`;
        return (
          <section key={day} className="mt-10">
            <h2 className="flex items-baseline justify-between border-b border-neutral-200 pb-2">
              <span className="text-lg font-semibold">
                Day {day} — {label}
              </span>
              <span className="text-sm text-neutral-500">{mins}m planned</span>
            </h2>
            <div className="mt-4 grid gap-3">
              {tasks.map((t) => (
                <TaskCard key={t.id} task={t} />
              ))}
            </div>
          </section>
        );
      })}

      {data.interviewFocus && data.interviewFocus.length > 0 && (
        <section className="mt-12 rounded-2xl border border-neutral-200 bg-white p-5">
          <h2 className="font-semibold">Interview focus</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-neutral-700">
            {data.interviewFocus.map((s, i) => (
              <li key={i}>
                <span className="font-medium">{s.label}:</span> {s.text}
              </li>
            ))}
          </ul>
          {data.minimumViableWeek && <p className="mt-3 text-sm text-neutral-500">{data.minimumViableWeek}</p>}
        </section>
      )}

      <nav className="mt-10 flex justify-between text-sm">
        {week > 1 ? (
          <Link className="font-medium text-emerald-700 hover:underline" href={`/week/${week - 1}`}>
            ← Week {week - 1}
          </Link>
        ) : (
          <span />
        )}
        {week < 4 ? (
          <Link className="font-medium text-emerald-700 hover:underline" href={`/week/${week + 1}`}>
            Week {week + 1} →
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </main>
  );
}
