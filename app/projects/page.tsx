import { readFileSync } from "node:fs";
import { join } from "node:path";
import Link from "next/link";
import { ArrowRight, Award, Hammer } from "lucide-react";
import StatusToggle from "@/components/StatusToggle";
import ProjectChecklist from "@/components/ProjectChecklist";
import PortfolioNext from "@/components/PortfolioNext";
import PortfolioReadiness from "@/components/PortfolioReadiness";
import { getAvailableWeeks } from "@/lib/content";
import { resolveExtendsLink } from "@/lib/project-links";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Portfolio projects",
  description:
    "Tier 1 capstone and 8 Tier 2 monthly briefs — turn the 32 weekly labs into portfolio evidence with tickable deliverables and artifact links.",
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

  // Comparison-table durations come from projects.json so they stay in step with the content.
  const tier1Months = Math.max(...data.tier1.milestones.map((m) => m.month));
  const tier1Duration = `${data.tier1.milestones.length} milestones · ${tier1Months} months`;
  // Only read the leading "6–10h" range; the trailing note may contain other numbers (e.g. "Month 1").
  const tier2HourNumbers = data.tier2.flatMap((p) => {
    const match = p.estimatedHours.match(/(\d+)\s*[–-]\s*(\d+)\s*h/);
    return match ? [Number(match[1]), Number(match[2])] : [];
  });
  const tier2Hours = tier2HourNumbers.length
    ? `${Math.min(...tier2HourNumbers)}–${Math.max(...tier2HourNumbers)}h`
    : "6–12h";
  const tier2Duration = `1 month · ${tier2Hours}`;

  // Week tasks for resolving each brief's "Extends" line to a real week/step anchor.
  const weeks = getAvailableWeeks().map((w) => ({
    week: w.week,
    tasks: w.tasks.map((t) => ({ id: t.id, title: t.title })),
  }));

  // Derived inputs for the read-only "Do this next" band and readiness meter.
  const milestoneMonths = data.tier1.milestones.map((m) => m.month);
  const milestoneDeliverables = Object.fromEntries(
    data.tier1.milestones.map((m) => [m.month, m.deliverable]),
  );
  const briefs = data.tier2.map((p) => ({
    id: p.id,
    month: p.month,
    title: p.title,
    deliverableCount: p.deliverables.length,
  }));
  const artifactIds = [data.tier1.id, ...data.tier2.map((p) => p.id)];

  return (
    <main id="main-content" className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <p className="text-xs font-bold tracking-[0.22em] text-accent uppercase">
        Portfolio projects
      </p>
      <h1 className="font-display mt-2 text-3xl font-semibold text-balance text-ink sm:text-4xl">
        Close the experience gap with proof, not hours logged
      </h1>
      <p className="mt-3 max-w-3xl leading-relaxed text-ink-3">
        The labs build knowledge. These projects turn it into evidence. Two kinds of
        project, one goal: a portfolio you can defend. Tick deliverables and link one
        artifact per project — both are kept in your JSON and Markdown exports.
      </p>

      {/* Two tiers, defined side by side */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <section
          aria-labelledby="tier1-definition"
          className="rounded-3xl border border-line bg-surface p-6"
        >
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
            <Award className="size-5 shrink-0 text-accent" aria-hidden />
            <h2
              id="tier1-definition"
              className="font-display text-lg font-semibold text-ink"
            >
              Tier 1 — Capstone (required)
            </h2>
            <span className="chip chip-emerald">Required</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-ink-3">
            One scoped system carried from Month 1 to Month 8: measured baseline →
            RAG/agent slice → evaluation gates → deployed service → defended case
            study. Eight milestones, one per month. This is the spine every other
            artifact feeds.
          </p>
        </section>

        <section
          aria-labelledby="tier2-definition"
          className="rounded-3xl border border-line bg-surface p-6"
        >
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
            <Hammer className="size-5 shrink-0 text-accent" aria-hidden />
            <h2
              id="tier2-definition"
              className="font-display text-lg font-semibold text-ink"
            >
              Tier 2 — Monthly briefs (optional)
            </h2>
            <span className="chip chip-neutral">Optional</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-ink-3">
            One short, production-shaped build per month, 6–12 hours. Each brief
            deepens that month&apos;s lab into an artifact you can defend in an
            interview — evaluation, reliability or safety evidence.
          </p>
        </section>
      </div>

      {/* Tier comparison */}
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[36rem] border-collapse text-sm">
          <caption className="sr-only">What each project tier involves</caption>
          <thead>
            <tr className="border-b border-line">
              <th scope="col" className="py-3 pr-4 pl-0" />
              <th scope="col" className="px-4 py-3 text-left font-semibold text-ink">
                Tier 1 — Capstone
              </th>
              <th scope="col" className="py-3 pr-0 pl-4 text-left font-semibold text-ink">
                Tier 2 — Monthly brief
              </th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-line align-top">
              <th
                scope="row"
                className="w-28 py-3 pr-4 pl-0 text-left text-xs font-semibold text-ink-2 sm:w-36 sm:text-sm"
              >
                What it is
              </th>
              <td className="px-4 py-3 leading-relaxed text-ink-3">
                One scoped system carried across all eight months
              </td>
              <td className="py-3 pr-0 pl-4 leading-relaxed text-ink-3">
                A production-shaped extension of that month&apos;s labs
              </td>
            </tr>
            <tr className="border-b border-line align-top">
              <th
                scope="row"
                className="w-28 py-3 pr-4 pl-0 text-left text-xs font-semibold text-ink-2 sm:w-36 sm:text-sm"
              >
                Duration
              </th>
              <td className="px-4 py-3 leading-relaxed text-ink-3">{tier1Duration}</td>
              <td className="py-3 pr-0 pl-4 leading-relaxed text-ink-3">{tier2Duration}</td>
            </tr>
            <tr className="border-b border-line align-top">
              <th
                scope="row"
                className="w-28 py-3 pr-4 pl-0 text-left text-xs font-semibold text-ink-2 sm:w-36 sm:text-sm"
              >
                When
              </th>
              <td className="px-4 py-3 leading-relaxed text-ink-3">
                Starts Week 1, one milestone each month
              </td>
              <td className="py-3 pr-0 pl-4 leading-relaxed text-ink-3">
                One per month, after basics are marked Known
              </td>
            </tr>
            <tr className="border-b border-line align-top">
              <th
                scope="row"
                className="w-28 py-3 pr-4 pl-0 text-left text-xs font-semibold text-ink-2 sm:w-36 sm:text-sm"
              >
                Required?
              </th>
              <td className="px-4 py-3 leading-relaxed text-ink-3">
                Yes — your portfolio spine
              </td>
              <td className="py-3 pr-0 pl-4 leading-relaxed text-ink-3">
                No — only if Known-skipping frees the hours
              </td>
            </tr>
            <tr className="align-top">
              <th
                scope="row"
                className="w-28 py-3 pr-4 pl-0 text-left text-xs font-semibold text-ink-2 sm:w-36 sm:text-sm"
              >
                Output
              </th>
              <td className="px-4 py-3 leading-relaxed text-ink-3">
                Defended case study + postmortem (one artifact link)
              </td>
              <td className="py-3 pr-0 pl-4 leading-relaxed text-ink-3">
                One reviewable artifact per brief (repo / demo / report)
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Evidence ladder */}
      <section aria-labelledby="ladder-heading" className="mt-12">
        <h2 id="ladder-heading" className="font-display text-2xl font-semibold text-ink">
          One story, three layers of evidence
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm text-ink-3">
          Each layer reuses the one below it. By Month 8 you can point to one chain
          you actually built.
        </p>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          <li className="relative flex">
            <article className="flex w-full flex-col rounded-3xl border border-line bg-surface p-6">
              <div>
                <span className="chip chip-neutral">01</span>
              </div>
              <h3 className="font-display mt-3 text-lg font-semibold text-ink">
                Weekly lab artifact
              </h3>
              <p className="mt-1 text-xs font-semibold tracking-wide text-ink-4 uppercase">
                Every week · one lab notebook
              </p>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-3">
                The raw experiment: baseline, metric, one failure and its fix.
              </p>
              <Link
                href="/#weeks"
                className="-ml-1 mt-4 inline-flex min-h-11 items-center gap-1.5 self-start rounded-md px-1 text-sm font-semibold text-accent hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
              >
                See the weekly labs <ArrowRight className="size-4" aria-hidden />
              </Link>
            </article>
            <ArrowRight
              aria-hidden
              className="absolute top-1/2 -right-4 hidden size-3.5 -translate-y-1/2 rounded-full bg-page text-ink-4 md:block"
            />
          </li>

          <li className="relative flex">
            <article className="flex w-full flex-col rounded-3xl border border-line bg-surface p-6">
              <div>
                <span className="chip chip-neutral">02</span>
              </div>
              <h3 className="font-display mt-3 text-lg font-semibold text-ink">
                Monthly Tier 2 brief
              </h3>
              <p className="mt-1 text-xs font-semibold tracking-wide text-ink-4 uppercase">
                One per month · {tier2Hours}
              </p>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-3">
                The same lab hardened into a reviewable artifact: tests, report,
                trade-off memo.
              </p>
              <Link
                href="#tier2-m1"
                className="-ml-1 mt-4 inline-flex min-h-11 items-center gap-1.5 self-start rounded-md px-1 text-sm font-semibold text-accent hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
              >
                Open a month&apos;s brief <ArrowRight className="size-4" aria-hidden />
              </Link>
            </article>
            <ArrowRight
              aria-hidden
              className="absolute top-1/2 -right-4 hidden size-3.5 -translate-y-1/2 rounded-full bg-page text-ink-4 md:block"
            />
          </li>

          <li className="relative flex">
            <article className="flex w-full flex-col rounded-3xl border border-white/10 bg-[#0b130f] p-6 text-white">
              <div>
                <span className="chip chip-emerald">03</span>
              </div>
              <h3 className="font-display mt-3 text-lg font-semibold text-white">
                Tier 1 capstone case study
              </h3>
              <p className="mt-1 text-xs font-semibold tracking-wide text-emerald-300 uppercase">
                Month 8 · final artifact
              </p>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-white/75">
                The chain, defended: measured impact, evaluation gates, deployment,
                honest postmortem.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-x-4">
                <Link
                  href="#tier1-capstone"
                  className="-ml-1 inline-flex min-h-11 items-center gap-1.5 rounded-md px-1 text-sm font-semibold text-emerald-300 hover:underline focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none"
                >
                  Open capstone <ArrowRight className="size-4" aria-hidden />
                </Link>
                <Link
                  href="#tier1-capstone"
                  className="-ml-1 inline-flex min-h-11 items-center gap-1.5 rounded-md px-1 text-sm font-semibold text-white/80 hover:text-white hover:underline focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none"
                >
                  Open its milestones <ArrowRight className="size-4" aria-hidden />
                </Link>
              </div>
            </article>
          </li>
        </ol>
      </section>

      {/* Portfolio readiness + next action */}
      <div className="mt-12 space-y-4">
        <PortfolioReadiness
          tier1Id={data.tier1.id}
          milestoneMonths={milestoneMonths}
          briefs={briefs}
          artifactIds={artifactIds}
          artifactCount={artifactIds.length}
        />
        <PortfolioNext
          tier1Id={data.tier1.id}
          milestoneMonths={milestoneMonths}
          briefs={briefs}
          milestoneDeliverables={milestoneDeliverables}
        />
      </div>

      {/* Tier 1 spine */}
      <section id={data.tier1.id} className="animate-rise mt-12 scroll-mt-28 overflow-hidden rounded-[28px] bg-[#0b130f] text-white">
        <div className="bg-grid-dark p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <Award className="mt-1 size-6 shrink-0 text-emerald-400" aria-hidden />
              <div>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                  <h2 className="font-display text-xl font-semibold sm:text-2xl">
                    {data.tier1.title}
                  </h2>
                  <span className="chip chip-emerald">Required</span>
                </div>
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
              artifactPlaceholder="https://github.com/you/capstone-case-study"
              items={data.tier1.milestones.map((m) => ({
                key: `m${m.month}`,
                tag: `M${m.month} · ${m.weeks}`,
                label: m.deliverable,
                anchorId: `milestone-m${m.month}`,
              }))}
            />
          </div>
        </div>
      </section>

      {/* Tier 2 briefs */}
      <section className="mt-12">
        <div className="flex flex-wrap items-center gap-2.5">
          <Hammer className="size-5 text-accent" aria-hidden />
          <h2 className="font-display text-2xl font-semibold text-ink">Tier 2 monthly briefs</h2>
          <span className="chip chip-neutral">Optional</span>
        </div>
        <p className="mt-1.5 max-w-2xl text-sm text-ink-3">
          One brief per month, sized to the hours freed by Known-skipping mastered
          basics. Each ends in a reviewable artifact — the kind you can defend in an
          interview follow-up.
        </p>
        <div className="mt-6 grid gap-4 xl:grid-cols-2">
          {data.tier2.map((p, i) => {
            const extendsLink = resolveExtendsLink(p.extends, weeks);
            return (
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
                  artifactLabel="Brief artifact link (repo / demo / report)"
                  artifactPlaceholder={`https://github.com/you/month-${p.month}-brief`}
                  items={p.deliverables.map((d, di) => ({ key: `d${di}`, label: d }))}
                />
                <p className="mt-3 text-xs leading-relaxed text-ink-4">
                  <span className="font-semibold text-ink-3">Senior signals:</span>{" "}
                  {p.seniorSignals.join(" · ")}
                </p>
                <p className="mt-4 border-t border-dashed border-line pt-3 text-xs text-ink-4">
                  Extends:{" "}
                  {extendsLink ? (
                    <Link
                      href={extendsLink.href}
                      aria-label={`Open ${extendsLink.label}`}
                      className="inline-flex min-h-11 items-center gap-1 rounded-md font-semibold text-accent hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
                    >
                      {extendsLink.label}
                      <ArrowRight className="size-4 shrink-0" aria-hidden />
                    </Link>
                  ) : (
                    p.extends
                  )}
                </p>
                <Link
                  href={`/week/${(p.month - 1) * 4 + 1}`}
                  className="-ml-1 mt-3 inline-flex min-h-11 items-center gap-1.5 self-start rounded-md px-1 text-sm font-semibold text-accent hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
                >
                  Open Month {p.month} labs <ArrowRight className="size-4" aria-hidden />
                </Link>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
