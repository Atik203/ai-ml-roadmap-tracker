import { readFileSync } from "node:fs";
import { join } from "node:path";
import Link from "next/link";
import { ArrowRight, Award, Hammer } from "lucide-react";
import StatusToggle from "@/components/StatusToggle";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Tier projects" };

type Tier1 = {
  id: string;
  title: string;
  objective: string;
  milestones: { month: number; weeks: string; deliverable: string }[];
};
type Tier2 = {
  id: string;
  month: number;
  title: string;
  objective: string;
  deliverables: string[];
  seniorSignals: string[];
  estimatedHours: string;
  extends: string;
};

export default function ProjectsPage() {
  const data = JSON.parse(
    readFileSync(join(process.cwd(), "content", "projects.json"), "utf-8"),
  ) as { tier1: Tier1; tier2: Tier2[] };

  return (
    <main id="main-content" className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <p className="text-[11px] font-bold tracking-[0.22em] text-emerald-700 uppercase">
        Tier 1 + Tier 2 Projects
      </p>
      <h1 className="font-display mt-2 text-3xl font-semibold text-balance sm:text-4xl">
        Close the experience gap with proof, not hours logged
      </h1>
      <p className="mt-3 max-w-3xl leading-relaxed text-neutral-600">
        The 32 weekly labs build knowledge; these projects convert it into evidence.
        Tier 1 is the capstone spine carried Month 1 → 8. Tier 2 briefs replace topics
        you can already prove (mark them <span className="font-semibold text-neutral-800">Known</span> in
        the weekly plan) with production-shaped builds — senior-level artifacts in
        evaluation, reliability, and safety.
      </p>

      {/* Tier 1 spine */}
      <section className="animate-rise mt-8 overflow-hidden rounded-[28px] bg-[#0b130f] text-white">
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <Award className="mt-1 size-6 shrink-0 text-emerald-400" aria-hidden />
              <div>
                <h2 className="font-display text-xl font-semibold sm:text-2xl">{data.tier1.title}</h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/65">
                  {data.tier1.objective}
                </p>
              </div>
            </div>
            <StatusToggle taskId={data.tier1.id} title={data.tier1.title} />
          </div>
          <ol className="mt-6 grid gap-2.5 sm:grid-cols-2">
            {data.tier1.milestones.map((m) => (
              <li
                key={m.month}
                className="rounded-2xl bg-white/5 px-4 py-3 ring-1 ring-white/10"
              >
                <span className="text-[11px] font-bold tracking-wide text-emerald-300 uppercase">
                  Month {m.month} · {m.weeks}
                </span>
                <span className="mt-1 block text-sm leading-relaxed text-white/80">
                  {m.deliverable}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Tier 2 briefs */}
      <section className="mt-12">
        <div className="flex items-center gap-2.5">
          <Hammer className="size-5 text-emerald-700" aria-hidden />
          <h2 className="font-display text-2xl font-semibold">Tier 2 monthly briefs</h2>
        </div>
        <p className="mt-1.5 max-w-2xl text-sm text-neutral-600">
          One brief per month, sized to the hours freed by Known-skipping mastered
          basics. Each ends in a reviewable artifact — the kind you can defend in an
          interview follow-up.
        </p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {data.tier2.map((p, i) => (
            <article
              key={p.id}
              style={{ animationDelay: `${i * 60}ms` }}
              className="animate-rise flex flex-col rounded-3xl border border-neutral-200/90 bg-white p-6 shadow-[0_1px_2px_rgba(16,24,20,0.05)]"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                    Month {p.month} · Tier 2
                  </span>
                  <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-[11px] font-medium text-neutral-600">
                    {p.estimatedHours}
                  </span>
                </div>
                <StatusToggle taskId={p.id} title={p.title} />
              </div>
              <h3 className="font-display mt-3 text-lg font-semibold">{p.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">{p.objective}</p>
              <ul className="mt-3 space-y-1 text-sm text-neutral-700">
                {p.deliverables.map((d) => (
                  <li key={d} className="flex gap-2">
                    <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-emerald-600" />
                    {d}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs leading-relaxed text-neutral-500">
                <span className="font-semibold text-neutral-700">Senior signals:</span>{" "}
                {p.seniorSignals.join(" · ")}
              </p>
              <p className="mt-4 border-t border-dashed border-neutral-200 pt-3 text-xs text-neutral-500">
                Extends: {p.extends}
              </p>
              <Link
                href={`/week/${(p.month - 1) * 4 + 1}`}
                className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-md px-1 -ml-1 text-sm font-semibold text-emerald-700 hover:underline focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none"
              >
                Open Month {p.month} labs <ArrowRight className="size-4" aria-hidden />
              </Link>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
