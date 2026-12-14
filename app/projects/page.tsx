import { readFileSync } from "node:fs";
import { join } from "node:path";
import Link from "next/link";
import { ArrowRight, Award, Hammer } from "lucide-react";
import StatusToggle from "@/components/StatusToggle";
import ProjectChecklist from "@/components/ProjectChecklist";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tier projects",
  description:
    "Tier 1 production AI capstone spine and 8 Tier 2 monthly briefs — turn the 32 weekly labs into portfolio evidence with tickable deliverables and artifact links.",
  alternates: { canonical: "/projects" },
};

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
      <p className="text-[11px] font-bold tracking-[0.22em] text-accent uppercase">
        Tier 1 + Tier 2 Projects
      </p>
      <h1 className="font-display mt-2 text-3xl font-semibold text-balance text-ink sm:text-4xl">
        Close the experience gap with proof, not hours logged
      </h1>
      <p className="mt-3 max-w-3xl leading-relaxed text-ink-3">
        The 32 weekly labs build knowledge; these projects convert it into evidence.
        Tier 1 is the capstone spine carried Month 1 → 8. Tier 2 briefs replace topics
        you can already prove (mark them <span className="font-semibold text-ink-2">Known</span> in
        the weekly plan) with production-shaped builds — senior-level artifacts in
        evaluation, reliability, and safety. Tick deliverables and link your artifact as
        you go; both are kept in your JSON and Markdown exports.
      </p>

      {/* Tier 1 spine */}
      <section id={data.tier1.id} className="animate-rise mt-8 scroll-mt-28 overflow-hidden rounded-[28px] bg-[#0b130f] text-white">
        <div className="bg-grid-dark p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <Award className="mt-1 size-6 shrink-0 text-emerald-400" aria-hidden />
              <div>
                <h2 className="font-display text-xl font-semibold sm:text-2xl">{data.tier1.title}</h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/70">
                  {data.tier1.objective}
                </p>
              </div>
            </div>
            <StatusToggle taskId={data.tier1.id} title={data.tier1.title} />
          </div>
          <div className="mt-4 rounded-2xl bg-white/[0.04] px-4 py-3 ring-1 ring-white/10">
            <ProjectChecklist
              projectId={data.tier1.id}
              tone="dark"
              artifactLabel="Capstone artifact link (repo / case study / demo)"
              items={data.tier1.milestones.map((m) => ({
                key: `m${m.month}`,
                tag: `M${m.month} · ${m.weeks}`,
                label: m.deliverable,
              }))}
            />
          </div>
        </div>
      </section>

      {/* Tier 2 briefs */}
      <section className="mt-12">
        <div className="flex items-center gap-2.5">
          <Hammer className="size-5 text-accent" aria-hidden />
          <h2 className="font-display text-2xl font-semibold text-ink">Tier 2 monthly briefs</h2>
        </div>
        <p className="mt-1.5 max-w-2xl text-sm text-ink-3">
          One brief per month, sized to the hours freed by Known-skipping mastered
          basics. Each ends in a reviewable artifact — the kind you can defend in an
          interview follow-up.
        </p>
        <div className="mt-6 grid gap-4 xl:grid-cols-2">
          {data.tier2.map((p, i) => (
            <article
              key={p.id}
              id={p.id}
              style={{ animationDelay: `${i * 60}ms` }}
              className="animate-rise flex scroll-mt-28 flex-col rounded-3xl border border-line bg-surface p-6 shadow-[0_1px_2px_rgba(16,24,20,0.05)]"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="chip chip-emerald">Month {p.month} · Tier 2</span>
                  <span className="chip chip-neutral">{p.estimatedHours}</span>
                </div>
                <StatusToggle taskId={p.id} title={p.title} />
              </div>
              <h3 className="font-display mt-3 text-lg font-semibold text-ink">{p.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-3">{p.objective}</p>
              <ProjectChecklist
                projectId={p.id}
                items={p.deliverables.map((d, di) => ({ key: `d${di}`, label: d }))}
              />
              <p className="mt-3 text-xs leading-relaxed text-ink-4">
                <span className="font-semibold text-ink-3">Senior signals:</span>{" "}
                {p.seniorSignals.join(" · ")}
              </p>
              <p className="mt-4 border-t border-dashed border-line pt-3 text-xs text-ink-4">
                Extends: {p.extends}
              </p>
              <Link
                href={`/week/${(p.month - 1) * 4 + 1}`}
                className="-ml-1 mt-3 inline-flex min-h-11 items-center gap-1.5 self-start rounded-md px-1 text-sm font-semibold text-accent hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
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
