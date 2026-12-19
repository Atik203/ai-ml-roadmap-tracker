import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

/** User-facing surfaces that must speak the canonical Done / Known language. */
const FILES = [
  "components/DayOverviewCard.tsx",
  "components/WeekDayNav.tsx",
  "components/WeekPlan.tsx",
  "components/WeekProgress.tsx",
  "components/ProgressRing.tsx",
  "components/TodayCard.tsx",
  "components/MonthProgress.tsx",
  "components/Sidebar.tsx",
  "components/ActivityHeatmap.tsx",
  "components/ShareProgressButton.tsx",
  "components/PaceCard.tsx",
  "components/ViewControls.tsx",
  "app/week/[week]/page.tsx",
];

/**
 * Pull the text out of quoted strings and template literals. `${...}`
 * interpolations are dropped: `covered` is allowed as an internal identifier,
 * and phrases such as "Done when:" are not status copy.
 */
function literalTexts(src: string): string[] {
  const strings = /`[^`]*`|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g;
  return [...src.matchAll(strings)].map((m) => m[0].replace(/\$\{[^}]*\}/g, ""));
}

function matchingLines(src: string, pattern: RegExp): number[] {
  const hits: number[] = [];
  src.split(/\r?\n/).forEach((line, i) => {
    if (pattern.test(line)) hits.push(i + 1);
  });
  return hits;
}

test("user-facing progress copy uses Done / Known, not complete or covered", () => {
  const violations: string[] = [];

  for (const rel of FILES) {
    const abs = path.join(ROOT, rel);
    assert.ok(fs.existsSync(abs), `expected file is missing: ${rel}`);
    const src = fs.readFileSync(abs, "utf-8");

    for (const line of matchingLines(src, /[0-9]+\/[0-9]+\s+complete/i)) {
      violations.push(`${rel}:${line}: numeric "x/y complete" aggregate`);
    }
    for (const line of matchingLines(src, /done\s*\+\s*skipped/i)) {
      violations.push(`${rel}:${line}: "done + skipped" phrase`);
    }
    for (const line of matchingLines(src, /day\s+complete/i)) {
      violations.push(`${rel}:${line}: "Day complete" label`);
    }
    for (const text of literalTexts(src)) {
      if (/\bcovered\b/i.test(text)) {
        violations.push(`${rel}: "covered" in a string literal: ${text.slice(0, 90)}`);
      }
    }
  }

  assert.deepEqual(
    violations,
    [],
    `Found ${violations.length} non-canonical progress string(s):\n${violations.join("\n")}`,
  );
});
