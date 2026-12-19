import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { resolveExtendsLink, type ExtendsWeek } from "../lib/project-links";

const ROOT = process.cwd();

type ProjectsFile = {
  tier1: { id: string; milestones: { month: number; deliverable: string }[] };
  tier2: {
    id: string;
    month: number;
    title: string;
    deliverables: string[];
    extends: string;
  }[];
};

type WeekFile = {
  week: number;
  month: number;
  tasks: { id: string; title: string }[];
};

function loadProjects(): ProjectsFile {
  return JSON.parse(
    fs.readFileSync(path.join(ROOT, "content", "projects.json"), "utf-8"),
  ) as ProjectsFile;
}

function loadWeeks(): ExtendsWeek[] {
  const weeks: ExtendsWeek[] = [];
  for (let month = 1; month <= 8; month += 1) {
    const dir = path.join(ROOT, "content", `month-${String(month).padStart(2, "0")}`);
    if (!fs.existsSync(dir)) continue;
    const files = fs
      .readdirSync(dir)
      .filter((f) => /^week-\d+\.json$/.test(f))
      .sort();
    for (const file of files) {
      const raw = JSON.parse(fs.readFileSync(path.join(dir, file), "utf-8")) as WeekFile;
      weeks.push({
        week: raw.week,
        tasks: (raw.tasks ?? []).map((t) => ({ id: t.id, title: t.title })),
      });
    }
  }
  return weeks.sort((a, b) => a.week - b.week);
}

/** First week each month's brief should resolve to, given content/projects.json. */
const EXPECTED_WEEK_BY_MONTH: Record<number, number> = {
  1: 4,
  2: 5,
  3: 12,
  4: 15,
  5: 17,
  6: 24,
  7: 25,
  8: 30,
};

test("all eight Tier 2 extends strings resolve to sensible /week/N links", () => {
  const projects = loadProjects();
  const weeks = loadWeeks();
  assert.equal(projects.tier2.length, 8, "expected 8 Tier 2 briefs");
  assert.equal(weeks.length, 32, "expected 32 content weeks");

  for (const brief of projects.tier2) {
    const expectedWeek = EXPECTED_WEEK_BY_MONTH[brief.month];
    assert.ok(expectedWeek, `no expected week for month ${brief.month}`);
    const link = resolveExtendsLink(brief.extends, weeks);
    assert.ok(link, `extends should resolve for ${brief.id}: ${brief.extends}`);
    assert.equal(link.label, brief.extends, "label should be the original text");
    assert.ok(
      link.href === `/week/${expectedWeek}` ||
        link.href.startsWith(`/week/${expectedWeek}#task-`),
      `${brief.id} ("${brief.extends}") resolved to ${link.href}, expected /week/${expectedWeek}`,
    );
    assert.match(link.href, /^\/week\/\d+(#task-[a-z0-9-]+)?$/);
    assert.ok(!link.href.includes("undefined") && !link.href.includes("NaN"));

    const hash = link.href.split("#")[1];
    if (hash) {
      const taskId = hash.slice("task-".length);
      const week = weeks.find((w) => w.week === expectedWeek);
      const task = week?.tasks.find((t) => t.id === taskId);
      assert.ok(task, `anchor task ${taskId} should exist in week ${expectedWeek}`);
      const step = /step\s*(\d+)/i.exec(brief.extends)?.[1];
      assert.ok(step, `a task anchor should only appear when a step is named`);
      assert.match(
        task.title,
        new RegExp(`\\bLab step ${step}\\b`, "i"),
        `anchor task title should match Lab step ${step}`,
      );
    }
  }
});

test("month 3 brief resolves Week 12 step 3 to the KV-cache task anchor", () => {
  const projects = loadProjects();
  const weeks = loadWeeks();
  const brief = projects.tier2.find((p) => p.month === 3);
  assert.ok(brief, "expected a month 3 brief");
  const week12 = weeks.find((w) => w.week === 12);
  assert.ok(week12, "expected week 12 in content");
  const task = week12.tasks.find((t) => /Lab step 3\b/i.test(t.title));
  assert.ok(task, "expected a Lab step 3 task in week 12");

  const link = resolveExtendsLink(brief.extends, weeks);
  assert.ok(link);
  assert.equal(link.href, `/week/12#task-${task.id}`);
  assert.ok(link.href.startsWith("/week/12#task-"));
  assert.equal(link.label, brief.extends);
});

test("resolveExtendsLink falls back to the week page and never throws", () => {
  const weeks = loadWeeks();

  // No step named: plain week link.
  assert.deepEqual(resolveExtendsLink("Weeks 5–8 labs", weeks), {
    href: "/week/5",
    label: "Weeks 5–8 labs",
  });

  // Step named but no task in that week matches: fall back to the week page.
  assert.deepEqual(resolveExtendsLink("Week 9 lab, step 99", weeks), {
    href: "/week/9",
    label: "Week 9 lab, step 99",
  });

  // Step-named week with no weeks supplied: still resolves to the week page.
  assert.deepEqual(resolveExtendsLink("Week 12 lab, step 3", []), {
    href: "/week/12",
    label: "Week 12 lab, step 3",
  });

  // No week number at all: null.
  assert.equal(resolveExtendsLink("No week mentioned here", weeks), null);
  assert.equal(resolveExtendsLink("", weeks), null);

  // Malformed inputs never throw.
  assert.equal(resolveExtendsLink(undefined as unknown as string, weeks), null);
  assert.equal(resolveExtendsLink(null as unknown as string, weeks), null);
  assert.deepEqual(
    resolveExtendsLink("Week 12 lab, step 3", null as unknown as ExtendsWeek[]),
    { href: "/week/12", label: "Week 12 lab, step 3" },
  );
});

test("ProjectChecklist no longer ships the generic github.com/you/project placeholder", () => {
  const src = fs.readFileSync(
    path.join(ROOT, "components", "ProjectChecklist.tsx"),
    "utf-8",
  );
  assert.ok(
    !src.includes("https://github.com/you/project"),
    "expected the old generic placeholder to be replaced by the artifactPlaceholder prop",
  );
  assert.ok(src.includes("artifactPlaceholder"), "expected artifactPlaceholder prop");
  assert.ok(src.includes("artifactHint"), "expected artifactHint prop");
  assert.ok(src.includes("-artifact-hint"), "expected the hint id to be rendered");
});
