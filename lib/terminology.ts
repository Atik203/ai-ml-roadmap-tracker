/**
 * Plain, client-safe vocabulary for the home page's "Curriculum at a glance"
 * band. No node:fs here — this module is imported by client components.
 */
export const MONTH_SHORT_NAMES: Record<number, string> = {
  1: "Foundations",
  2: "Deep learning",
  3: "Transformers",
  4: "RAG apps",
  5: "Agents",
  6: "Evaluation",
  7: "Production",
  8: "Interviews",
};

export const TRACK_LABELS = [
  "AI/ML core (reading · theory · lab · math)",
  "Software",
  "Core CS",
  "DSA · NeetCode 150",
  "IELTS",
] as const;

/** Canonical overview copy, shared by the band instead of duplicated in JSX. */
export const OVERVIEW_COPY = {
  eyebrow: "Start here",
  heading: "Curriculum at a glance",
  subtitle: "Eight months, five parallel tracks, one evidence spine.",
  legendHeading: "Five tracks run in parallel",
  legendNote: "The weekly rhythm shows when each track runs; this is what each one means.",
  ladderHeading: "How evidence stacks up",
  ctaLead: "No start date yet — set one to pin today's tasks.",
  ctaLabel: "Set your start date",
  footer:
    "Each focus day is timed; reading tasks cite exact printed and PDF pages; progress syncs after sign-in.",
  toggleExpanded: "Hide this overview",
  toggleCollapsed: "Show this overview",
} as const;

/** Canonical evidence links: one per rung of the ladder, in stacking order. */
export const EVIDENCE_RUNGS = [
  {
    text: "Weekly lab artifact — a runnable notebook, report or demo at the end of each week.",
    href: "/#weeks",
  },
  {
    text: "Monthly Tier 2 brief — one production-shaped build per month, sized to the hours you free by marking basics Known.",
    href: "/projects",
  },
  {
    text: "Tier 1 capstone case study — one system carried M1→M8 and defended with metrics, rollback and a postmortem.",
    href: "/projects#tier1-capstone",
  },
] as const;

export const START_DATE_HREF = "/settings#start-date";

export const PROCESS_LABELS = ["Timed days", "Exact pages", "Syncs after login"] as const;
