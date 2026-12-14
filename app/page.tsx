import Link from "next/link";
import { getBooks, getMonth1Weeks } from "@/lib/content";

export default function Home() {
  const weeks = getMonth1Weeks();
  const books = getBooks();
  const totalTasks = weeks.reduce((n, w) => n + w.tasks.length, 0);

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10">
      <p className="text-xs font-semibold tracking-widest text-emerald-700 uppercase">
        AI/ML Engineer Roadmap · 32 Weeks
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
        Study tracker — Month 1 pilot
      </h1>
      <p className="mt-3 max-w-2xl text-neutral-600">
        Day-by-day tasks for Month 1 (Foundations): theory, exact book sections with page
        numbers, labs linked to GitHub notebooks, DSA and IELTS — mark each task Todo,
        In Progress, or Done. Progress currently saves in this browser; Supabase sync
        arrives with login in the next phase.
      </p>

      <section className="mt-8 grid gap-4 sm:grid-cols-2">
        {weeks.map((w) => {
          const mins = w.tasks.reduce((n, t) => n + t.plannedMinutes, 0);
          return (
            <Link
              key={w.week}
              href={`/week/${w.week}`}
              className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm transition hover:border-emerald-600 hover:shadow"
            >
              <p className="text-xs font-semibold tracking-wide text-neutral-500 uppercase">
                Week {w.week} · {w.tasks.length} tasks · {mins}m
              </p>
              <h2 className="mt-1 text-lg font-semibold">{w.theme}</h2>
              <p className="mt-2 line-clamp-3 text-sm text-neutral-600">{w.goal}</p>
              <p className="mt-3 text-sm font-medium text-emerald-700">Open week →</p>
            </Link>
          );
        })}
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Month 1 at a glance</h2>
        <p className="mt-1 text-sm text-neutral-600">
          {totalTasks} day-level tasks across 4 weeks · DSA 20 problems · IELTS 20 tasks ·
          gates at the end of Week 4.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">Books in play</h2>
        <ul className="mt-3 divide-y divide-neutral-200 rounded-2xl border border-neutral-200 bg-white">
          {books.map((b) => (
            <li key={b.slug} className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-3">
              <span>
                <span className="font-medium">{b.title}</span>{" "}
                <span className="text-sm text-neutral-500">
                  — {b.author} · {b.editionFound}
                </span>
              </span>
              <span className="text-xs text-neutral-500">
                {b.priority} · Buy Month {b.buyMonth}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
