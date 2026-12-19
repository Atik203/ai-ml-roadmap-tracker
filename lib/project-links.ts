export type ExtendsWeek = {
  week: number;
  tasks: { id: string; title: string }[];
};

export type ExtendsLink = {
  href: string;
  label: string;
};

/**
 * Resolve a Tier 2 brief's free-text `extends` line (e.g. "Week 12 lab, step 3–4"
 * or "Weeks 17–20 labs") into a link to the first week it mentions. When the
 * text names a lab step, prefer the matching task anchor in that week; if no
 * task matches, fall back to the week page. Pure and non-throwing: returns null
 * when no week number is present.
 */
export function resolveExtendsLink(
  text: string,
  weeks: ExtendsWeek[],
): ExtendsLink | null {
  try {
    if (typeof text !== "string") return null;
    const weekMatch = /Weeks?\s*(\d+)/i.exec(text);
    if (!weekMatch) return null;
    const week = Number(weekMatch[1]);
    if (!Number.isInteger(week) || week <= 0) return null;

    const stepMatch = /\bstep\s*(\d+)/i.exec(text);
    if (stepMatch && Array.isArray(weeks)) {
      const step = Number(stepMatch[1]);
      const weekEntry = weeks.find((w) => w && w.week === week);
      const tasks = Array.isArray(weekEntry?.tasks) ? weekEntry.tasks : [];
      const stepPattern = new RegExp(`\\bLab step ${step}\\b`, "i");
      const task = tasks.find(
        (t) => t && typeof t.title === "string" && stepPattern.test(t.title),
      );
      if (task && typeof task.id === "string" && task.id) {
        return { href: `/week/${week}#task-${task.id}`, label: text };
      }
    }

    return { href: `/week/${week}`, label: text };
  } catch {
    return null;
  }
}
