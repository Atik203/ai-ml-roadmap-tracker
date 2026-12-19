import { readFileSync } from "node:fs";
import { join } from "node:path";
import { getAvailableWeeks, getBlockSchedule, getBooks } from "@/lib/content";
import { taskLocationMap } from "@/lib/schedule";
import type { SearchIndex } from "@/lib/search-types";
type ProjectsFile = {
  tier1: { id: string; title: string; objective: string };
  tier2: { id: string; month: number; title: string; objective: string }[];
};

/**
 * Compact, statically-prerendered search index fetched lazily by the command
 * palette on first open. Keeps page payloads small: nothing here ships in the
 * route bundle until a learner actually searches.
 */
export async function GET() {
  const weeks = getAvailableWeeks();
  const books = getBooks();
  const locations = taskLocationMap(weeks, getBlockSchedule(5), {
    4: getBlockSchedule(4),
    3: getBlockSchedule(3),
    6: getBlockSchedule(6),
  });
  let projects: ProjectsFile = { tier1: { id: "", title: "", objective: "" }, tier2: [] };
  try {
    projects = JSON.parse(
      readFileSync(join(process.cwd(), "content", "projects.json"), "utf-8"),
    ) as ProjectsFile;
  } catch {
    /* index still works without projects */
  }
  const index: SearchIndex = {
    tasks: weeks.flatMap((w) =>
      w.tasks.map((t) => ({
        id: t.id,
        title: t.title,
        type: t.type,
        week: w.week,
        day: t.day,
        order: t.order ?? 0,
        blockDay: locations[t.id]?.blockDay ?? t.day,
        blockOrder: locations[t.id]?.blockOrder ?? t.order ?? 1,
        blockDays: locations[t.id]?.blockDays ?? [t.day, t.day, t.day, t.day],
        blockOrders: locations[t.id]?.blockOrders ?? [
          t.order ?? 1,
          t.order ?? 1,
          t.order ?? 1,
          t.order ?? 1,
        ],
        minutes: t.plannedMinutes,
        optional: t.optional === true,
        nc150: t.neetcode150 === true,
        summary: t.details ? t.details.slice(0, 180) : undefined,
      })),
    ),
    weeks: weeks.map((w) => ({ week: w.week, month: w.month, theme: w.theme, goal: w.goal })),
    books: books.map((b) => ({
      slug: b.slug,
      title: b.title,
      author: b.author,
      category: b.category ?? "tech",
    })),
    projects: [
      ...(projects.tier1?.id
        ? [
            {
              id: projects.tier1.id,
              title: projects.tier1.title,
              objective: projects.tier1.objective,
              kind: "tier1" as const,
            },
          ]
        : []),
      ...(projects.tier2 ?? []).map((p) => ({
        id: p.id,
        title: p.title,
        objective: p.objective,
        kind: "tier2" as const,
        month: p.month,
      })),
    ],
  };
  return Response.json(index);
}
