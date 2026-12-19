import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ROOTS = ["components", "app"];
// Files intentionally exempt from the 12 px floor. Keep this empty.
const ALLOWLIST: string[] = [];
const SMALL_TYPE = /text-\[(9|10|11)px\]/;

function walk(dir: string, out: string[]): void {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.isFile() && entry.name.endsWith(".tsx")) out.push(full);
  }
}

function tsxFiles(): string[] {
  const files: string[] = [];
  for (const dir of ROOTS) walk(path.join(ROOT, dir), files);
  return files.sort();
}

test("components/ and app/ have no sub-12px Tailwind type utilities", () => {
  const files = tsxFiles();
  assert.ok(files.length > 0, "expected to find .tsx files under components/ and app/");

  const violations: string[] = [];
  for (const file of files) {
    const rel = path.relative(ROOT, file).split(path.sep).join("/");
    if (ALLOWLIST.includes(rel)) continue;
    const lines = fs.readFileSync(file, "utf-8").split(/\r?\n/);
    lines.forEach((line, i) => {
      if (SMALL_TYPE.test(line)) violations.push(`${rel}:${i + 1}: ${line.trim()}`);
    });
  }

  assert.deepEqual(
    violations,
    [],
    `Found ${violations.length} sub-12px text utility(ies); use text-xs (12px) instead:\n${violations.join("\n")}`,
  );
});
