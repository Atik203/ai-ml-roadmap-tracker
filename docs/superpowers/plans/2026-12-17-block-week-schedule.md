# Block Week Schedule Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a default "Block week" study-day layout (2–3 subjects per day) that re-groups the existing 32-week roadmap tasks without removing, splitting, or re-timing any task, with "Balanced week" kept as an instant switch in Settings.

**Architecture:** Content JSON stays untouched. A Python generator (`scripts/build_block_schedule.py`) solves a constrained day assignment for all 32 weeks and writes `content/block-schedule.json` (week → day → ordered task IDs). A pure TS module (`lib/schedule.ts`) turns either the block map or the canonical day fields into `ScheduledWeek` views. Static week pages compute both schedules at build time and hand them to a client `WeekPlan` island that picks the active mode from a localStorage-backed hook; all other day-aware surfaces (Today, catch-up, command palette, exports, `/search-index`, DSA review links) read the mode-aware day.

**Tech Stack:** Next.js 16 (static SSG week pages + client islands), React 19, TypeScript, Tailwind, Python 3 standard library for the generator, Node test runner via `tsx` (`node --import tsx --test`).

**Spec:** `docs/superpowers/specs/2026-12-17-block-week-schedule-design.md`

## Global Constraints

- Do **not** edit `content/month-*/week-*.json` (day, order, id, minutes, resources, done-when, prerequisites, titles all stay byte-identical).
- Do **not** rename task IDs — progress, Supabase rows, notes, reviews and bookmarks key off them.
- All 1,066 tasks must appear exactly once in the block schedule; weekly and total planned minutes must match content exactly.
- Default mode for missing/unknown preference values is `"block"`; switching modes must never clear progress.
- No Supabase schema migration: persist `scheduleMode` inside existing `user_settings.schedule` JSONB and the existing `roadmap-settings-v1` localStorage entry.
- Block template: Days 1/3/4 = AI/ML + DSA + IELTS; Days 2/5 = AI/ML + Software + Core CS; Day 6 = Review (or Rest on deload weeks); Day 7 = Rest; Gate stays Day 5. Every focus day has an AI/ML deep block; at most 3 learning subjects per focus day except Week 32 Day 5 (4, allowed exception). Focus-day planned minutes ≤ 300.
- Within-day order must place any prerequisite before its dependent in the same day. Subject block priority: AI/ML → DSA → IELTS → Software → Core CS → Gate → Review → Rest.
- Week pages must remain statically generated (`generateStaticParams` stays; no cookies/dynamic rendering).
- Verify TypeScript/lint/build with `npx tsc --noEmit`, `npx eslint .`, `npm run build`; generator checks with `python scripts/build_block_schedule.py --check`; unit tests with `npm test`.

## Review Focus

1. **Content drift** — if a task is added/renamed after generation, the schedule map is incomplete: `--check` and `tests/block-schedule.test.ts` must fail loudly, and runtime `scheduleWeek` must still fall back to canonical days for missing IDs (never drop a task).
2. **Deload weeks** (`week % 4 === 0`): gate stays Day 5 with label "Month gate"; Days 6 and 7 are Rest; block scheduling must not produce empty day sections or mislabel day 5.
3. **Prerequisite order** — moving tasks across days must never schedule a dependent before its prerequisite, including rare cross-subject edges (`software/core-cs → lab/theory`, `core-cs → dsa`); within-day order must put same-day prerequisites first (e.g. Week 30 lab step 5 after its Core CS prerequisite).
4. **Preference lifecycle** — old localStorage settings without `scheduleMode` resolve to block; JSON backups without the field import cleanly; switching modes does not reset progress; synced settings read/write keeps `scheduleMode` alongside `weeklyHours`/`ieltsTarget`.
5. **Mode-aware day surfaces** — Today, catch-up, command palette, calendar `.ics`, Markdown export and DSA review links must use the scheduled day of the active mode (not the canonical ID/day), including when the device starts in Balanced.

### Task 1: Block schedule generator and committed schedule data

**Files:**
- Create: `scripts/build_block_schedule.py`
- Create: `content/block-schedule.json`

**Interfaces:**
- Consumes: `content/month-*/week-*.json` (`WeekFile`/`Task` schema in `lib/content.ts`).
- Produces: CLI `python scripts/build_block_schedule.py --write` and `--check`; JSON file shape:
  ```json
  {
    "version": 1,
    "source": "content/month-*/week-*.json",
    "template": "block-3-subject-v1",
    "weeks": {
      "1": {
        "days": {
          "1": ["task-id", "..."],
          "2": ["..."],
          "3": ["..."],
          "4": ["..."],
          "5": ["..."],
          "6": ["..."],
          "7": ["..."]
        }
      }
    }
  }
  ```

- [ ] **Step 1: Write the generator with validation first**

Create `scripts/build_block_schedule.py` (stdlib only: `json`, `glob`, `itertools`, `heapq`, `pathlib`, `collections`, `sys`, `argparse`).

Required constants:
- Root = `Path(__file__).resolve().parent.parent`; weeks loaded from sorted `content/month-*/week-*.json`.
- `AI_TYPES = {"reading", "theory", "lab", "math"}`, `SW_TYPES = {"software", "core-cs"}`, `SKILL_TYPES = {"dsa", "ielts"}`, `FOCUS_DAYS = (1, 2, 3, 4, 5)`.
- Subject priority ranks: AI/ML `0`, DSA `1`, IELTS `2`, Software `3`, Core CS `4`, Gate `5`, Review `6`, Rest `7`.

Implement these functions with exact behaviour:

`canonical_order(tasks)` → tasks sorted by `(day, order)`; raise if any `prerequisites` reference an unknown ID or a task later in canonical order (canonical must be a topological order).

`enumerate_aiml_chunks(aiml)` → iterate `itertools.combinations(range(1, len(aiml)), 4)`; build 5 non-empty contiguous chunks in canonical order; skip a cut set if any chunk's `plannedMinutes` total exceeds `220`.

`solve_week(week)`:
1. Build fixed assignments: `review → 6`, `rest → 7`, `gate → 5`; `aiml` and `sw` and `skill` task lists in canonical order.
2. For each valid AI/ML chunk partition assign chunk `i` (0-based) to day `i + 1`.
3. Recursively assign each SW task (in canonical order) to day `2` or `5`, allowing a day only if `day >= assigned_day(p)` for every prerequisite `p` (which is already assigned because canonical order is topological). Allow both days when feasible.
4. At a leaf, verify every prerequisite edge across all tasks: `assigned_day(dep) >= assigned_day(prereq)`; reject otherwise.
5. Assign skills (DSA + IELTS) sorted by `(-plannedMinutes, -len(prerequisites), canonical_index)`: allowed candidates are days in `(1, 3, 4)` with `day >= max(prereq days)`, else `(5,)` if `5 >= max(prereq days)` and no other candidate exists; choose `min(candidates, key=lambda d: (load[d], d))`; update `load[d]`. Reject if no candidate.
6. Score with `(max(load[d] for d in 1..5), sum((load[d] - mean)^2 for d in 1..5), tuple(load[d] for d in 1..5))`; keep the strictly best score (iteration order deterministic). Raise `RuntimeError(f"Week {week}: no feasible block schedule")` if none.
7. Return `{day: [task_id, ...]}` for days 1..7 after ordering each day.

`order_day(task_ids, tasks_by_id, canonical_index)`:
- Run Kahn's algorithm over prerequisite edges **within this day only** (edges whose prerequisite is in the same day list). Priority key = `(subject_rank(task.type), canonical_index[task.id])` via `heapq`. If output length != input length, raise a cycle error. Emit ordered task IDs.

`validate_schedule(weeks, schedule)` raises `AssertionError` with a clear message unless all hold:
- 32 week keys `"1".."32"`; for each week, days `"1".."7"` exist and lists contain every content task of that week exactly once (no unknown IDs, no duplicates); all 1,066 tasks covered.
- Per-week minutes total equals sum of content `plannedMinutes`; grand total equals content total.
- Every prerequisite edge `assigned_day(dep) >= assigned_day(prereq)` and within the assigned day `index(prereq) < index(dep)`.
- Review tasks day 6, gate tasks day 5, rest tasks day 7; AI/ML types only on days 1..5; every focus day 1..5 contains at least one AI type task.
- Focus-day planned minutes ≤ 300 for days 1..5.
- Distinct learning subject groups per focus day (merge reading/theory/lab/math → `AI/ML`; software → `Software`; core-cs → `Core CS`; dsa → `DSA`; ielts → `IELTS`; ignore review/gate/rest) ≤ 3, except `(week 32, day 5)` allowed ≤ 4.

`build_schedule(weeks)` → object per JSON shape (no timestamps); `main()` with `argparse` mutually exclusive required flags `--write` and `--check`; `--write` builds, validates, writes pretty JSON with trailing newline, prints:
`block schedule VALID: 32 weeks, 1066 tasks, max focus day {max}m, avg weekly max {avg:.0f}m`
`--check` regenerates in memory, validates committed `content/block-schedule.json` exists and equals the regenerated structure (python object equality), runs `validate_schedule` on the committed file, prints the same summary, exits non-zero with a clear message on mismatch.

- [ ] **Step 2: Generate and inspect the schedule**

Run: `python scripts/build_block_schedule.py --write`
Expected: exits 0; prints `block schedule VALID: 32 weeks, 1066 tasks, max focus day ...m` with max ≤ 300; writes `content/block-schedule.json`.

Run: `python scripts/build_block_schedule.py --check`
Expected: exits 0 with the same summary.

Inspect `week 1` output: day 1 has AI/ML tasks + DSA + IELTS (no Software/Core CS); day 2 has AI/ML + Software + Core CS; day 6 has review tasks; day 7 rest. Inspect week 32 day 5: allowed 4-subject exception with DSA mock 9 ordered after its Core CS prerequisite.

- [ ] **Step 3: Commit**

```bash
git add scripts/build_block_schedule.py content/block-schedule.json
git commit -m "feat(schedule): generate prerequisite-safe 3-subject block week schedule"
```

### Task 2: Schedule module, mode hook, settings persistence, unit tests

**Files:**
- Create: `lib/schedule.ts`
- Create: `lib/use-schedule-mode.ts`
- Create: `tests/schedule.test.ts`
- Create: `tests/block-schedule.test.ts`
- Modify: `lib/content.ts` (add `getBlockSchedule`)
- Modify: `lib/settings.ts` (add `scheduleMode` + sync)
- Modify: `components/SettingsForm.tsx` (only update `save(...)` call at line ~67 to preserve mode until Task 3 adds UI)
- Modify: `package.json` (add `tsx` devDependency and `test` script via `npm install -D tsx`)

**Interfaces:**
- Consumes: `WeekFile`, `Task` types from `lib/content.ts`; generated schedule JSON; existing `useSettings`/storage helpers.
- Produces:
  ```ts
  // lib/schedule.ts (pure; type-only imports from ./content)
  export type ScheduleMode = "block" | "balanced";
  export const DEFAULT_SCHEDULE_MODE: ScheduleMode = "block";
  export type BlockScheduleFile = {
    version: 1;
    source: string;
    template: string;
    weeks: Record<string, { days: Record<string, string[]> }>;
  };
  export type TaskLocation = { week: number; day: number; blockDay: number; blockOrder: number };
  export type ScheduledDay = { day: number; label: string; compactLabel: string; minutes: number; tasks: Task[] };
  export type ScheduledWeek = { week: number; mode: ScheduleMode; days: ScheduledDay[] };

  export function normalizeScheduleMode(value: unknown): ScheduleMode;
  export function taskLocationMap(weeks: WeekFile[], block: BlockScheduleFile | null | undefined): Record<string, TaskLocation>;
  export function scheduleDayLabels(week: number, day: number, tasks: Pick<Task, "type">[], compact?: boolean): { label: string; compactLabel: string };
  export function scheduleWeek(week: WeekFile, mode: ScheduleMode, block: BlockScheduleFile | null | undefined): ScheduledWeek;

  // lib/content.ts
  export function getBlockSchedule(): BlockScheduleFile; // reads content/block-schedule.json; missing file -> { version: 1, source: "", template: "", weeks: {} }; module-level cache

  // lib/use-schedule-mode.ts
  export function useScheduleMode(): { mode: ScheduleMode; ready: boolean };
  ```
- Semantics:
  - `normalizeScheduleMode(value)` returns `"balanced"` only when `value === "balanced"`, else `"block"`.
  - `scheduleDayLabels(week, day, tasks, compact)`: if `tasks.length > 0 && tasks.every(t => t.type === "rest")` → Rest/Rest; else `day === 6` → `Review`; `day === 7` → `Rest`; `week % 4 === 0 && day === 5` → `Month gate` / `Gate`; else `Focus day ${day}` / `Day ${day}`.
  - `scheduleWeek(week, "balanced", block)`: group by canonical `task.day`, sort by `(order ?? 0)`, days sorted ascending, labels via `scheduleDayLabels`. All tasks in content appear; exact parity with old `tasksByDay`.
  - `scheduleWeek(week, "block", block)`: read `block.weeks[String(week.week)].days`; for day 1..7 map IDs via `taskById`, ordered as listed, skipping unknown IDs; append any task of the week missing from the mapping at the end of its canonical day (sorted by `order`) so no task can vanish; if the week mapping is absent fall back to balanced grouping. Minutes = sum of tasks' `plannedMinutes`; labels via `scheduleDayLabels`.
  - `taskLocationMap(weeks, block)`: every task gets `{ week: week.week, day: task.day, blockDay, blockOrder }`; `blockDay` from block map else `task.day`; `blockOrder` = 1-based position inside that block day list, fallback canonical order index within canonical day.
  - `useScheduleMode`: client hook; starts at `DEFAULT_SCHEDULE_MODE` (`ready=false`), after mount reads `STORAGE_KEYS.settings` via `readJson`, sets `normalizeScheduleMode(parsed.scheduleMode)`, subscribes to `EVENTS.settings` and `window` `storage` events; does not call `useSettings()` (avoids extra Supabase sync loops).
  - `lib/settings.ts`: `RoadmapSettings.scheduleMode: ScheduleMode`; initial state and catch-fallback include `scheduleMode: DEFAULT_SCHEDULE_MODE`; `loadLocal` uses `normalizeScheduleMode(raw.scheduleMode)`; remote sync read maps `sched?.scheduleMode`; both `pushLocal` and `save` upsert `schedule: { weeklyHours, ieltsTarget, scheduleMode }`.
  - `SettingsForm` line 67 becomes `save({ startDate: startDate || null, weeklyHours: wh, ieltsTarget: it, scheduleMode: settings.scheduleMode });` so the Task 2 commit type-checks.

- [ ] **Step 1: Install test runner and write failing unit tests**

Run `npm install -D tsx`, add `"test": "node --import tsx --test tests/schedule.test.ts tests/block-schedule.test.ts"` to `package.json` scripts.

Create `tests/schedule.test.ts` using `node:test` and `node:assert/strict`:
- `normalizeScheduleMode`: `undefined → "block"`, `null → "block"`, `"BLOCK" → "block"`, `"balanced" → "balanced"`, `"block" → "block"`.
- `scheduleDayLabels`: week 4 day 5 with gate task → `{ label: "Month gate", compactLabel: "Gate" }`; week 1 day 6 review → Review; week 1 day 7 rest task → Rest; week 2 day 2 theory → `{ label: "Focus day 2", compactLabel: "Day 2" }`.
- Balanced parity: load every week JSON from `content/month-*/week-*.json` via `fs`; for each week `scheduleWeek(week, "balanced", null)` contains all task IDs once, sorted days/order match canonical grouping, minutes total equals canonical total.
- Block mapping order: construct a synthetic `WeekFile` with 3 tasks on canonical days 1,1,2 and a block map moving task "b" to day 1 before "a" (update both accordingly) — assert output day 1 task IDs exactly follow mapping order, and a task missing from the mapping is appended on its canonical day.
- Missing block file: `scheduleWeek(week, "block", null)` falls back to balanced task grouping with `mode: "block"`.
- `taskLocationMap`: synthetic map covers all tasks, fallback day/order when an ID is absent.

Create `tests/block-schedule.test.ts`:
- Read all 32 weeks and `content/block-schedule.json`; call `validate`-style assertions in TS:
  - 32 weeks keys `"1".."32"`, days `"1".."7"`; flatten lists = 1,066 IDs, all unique, same set as content task IDs.
  - Per-week minute total equals content; grand total equals content.
  - For every task prereq edge in content: resolved block day of dependent ≥ prerequisite; when same day, index of prerequisite in that day's ordered ID list < index of dependent.
  - Review tasks day 6; gate tasks day 5; rest tasks day 7; AI types on days 1..5 with ≥1 AI task per focus day.
  - Focus day minutes (days 1..5) ≤ 300.
  - Learning subject count per focus day ≤ 3 except `(32, 5)` ≤ 4.

Run `npm test` before implementing `lib/schedule.ts`: expected FAIL (module not found).

- [ ] **Step 2: Implement `lib/schedule.ts`, `lib/content.ts:getBlockSchedule`, `lib/use-schedule-mode.ts`, settings changes, SettingsForm save line**

Implement per Interfaces. Keep `lib/schedule.ts` free of React/`node:fs` imports and use `import type { Task, WeekFile } from "./content"` (erased at runtime so tests can import it with `tsx`).

- [ ] **Step 3: Run tests and typecheck**

Run: `npm test`
Expected: all tests in `tests/schedule.test.ts` and `tests/block-schedule.test.ts` PASS.

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add lib/schedule.ts lib/use-schedule-mode.ts lib/content.ts lib/settings.ts components/SettingsForm.tsx tests/schedule.test.ts tests/block-schedule.test.ts package.json package-lock.json
git commit -m "feat(schedule): schedule model, mode preference and validation tests"
```

### Task 3: Study-day layout control, import/export & backup handling

**Files:**
- Modify: `components/SettingsForm.tsx`
- Modify: `components/ImportProgress.tsx`
- Modify: `app/settings/page.tsx` (intro copy only)

**Interfaces:**
- Consumes: `ScheduleMode`, `normalizeScheduleMode` from `lib/schedule`; `RoadmapSettings.scheduleMode`.
- Produces: Settings radio group with fieldset legend `Study-day layout`, `id="study-layout"` anchor, radio values `"block"` / `"balanced"`; imported backups store `scheduleMode`.

- [ ] **Step 1: Add the layout radio group to SettingsForm**

- Add state `const [scheduleMode, setScheduleMode] = useState<ScheduleMode>(DEFAULT_SCHEDULE_MODE);`
- Sync in the existing `useEffect` (when `!dirty`): `setScheduleMode(settings.scheduleMode);` and add `settings.scheduleMode` to deps.
- On submit pass `scheduleMode` into `save(...)` and toast description updated to "Today’s plan, study-day layout and pace projection updated."
- Below the 3-column grid, add:
  ```tsx
  <fieldset id="study-layout" className="mt-6 scroll-mt-28 rounded-2xl border border-line-2 bg-surface-2 p-4">
    <legend className="px-1 text-sm font-semibold text-ink-2">Study-day layout</legend>
    <div className="mt-1 grid gap-2 sm:grid-cols-2">
      <label className="...radio card...">
        <input type="radio" name="scheduleMode" value="block" checked={scheduleMode === "block"} onChange={() => { setScheduleMode("block"); setDirty(true); }} className="mt-0.5 size-4 accent-emerald-600" />
        <span>
          <span className="block text-sm font-semibold text-ink">Block week — 3 subjects/day (recommended)</span>
          <span className="mt-0.5 block text-xs leading-relaxed text-ink-3">AI/ML every day, plus DSA + IELTS on Mon/Wed/Thu and Software + Core CS on Tue/Fri. Saturday is review, Sunday rest.</span>
        </span>
      </label>
      <label className="...radio card...">
        <input type="radio" name="scheduleMode" value="balanced" checked={scheduleMode === "balanced"} onChange={() => { setScheduleMode("balanced"); setDirty(true); }} className="mt-0.5 size-4 accent-emerald-600" />
        <span>
          <span className="block text-sm font-semibold text-ink">Balanced week — all tracks daily</span>
          <span className="mt-0.5 block text-xs leading-relaxed text-ink-3">The original layout: AI/ML, Software, Core CS, DSA and IELTS spread across each focus day.</span>
        </span>
      </label>
    </div>
    <p className="mt-2 text-xs leading-relaxed text-ink-4">
      Only the day each task appears on changes — all 1,066 tasks, planned minutes, resources, prerequisites and your completed work stay the same.
    </p>
  </fieldset>
  ```
  Radio cards use `flex cursor-pointer items-start gap-2.5 rounded-xl border border-line bg-surface p-3 transition has-[:checked]:border-accent has-[:checked]:bg-accent-soft` and `focus-within:ring-2 focus-within:ring-accent` (Tailwind 4 `has-[:checked]` supported). Keep touch targets ≥44px.
- Update `app/settings/page.tsx` intro copy to mention the study-day layout fits 3 subjects per day by default and can be switched to the original balanced layout.

- [ ] **Step 2: Sanitise scheduleMode on backup import**

In `components/ImportProgress.tsx` import `normalizeScheduleMode` from `@/lib/schedule`; extend `nextSettings`:
```ts
const scheduleMode = normalizeScheduleMode(rawSettings.scheduleMode);
const nextSettings = { startDate, weeklyHours, ieltsTarget, scheduleMode };
```
(Old backups missing the field import as `"block"`; existing `ExportProgress` already exports the whole settings object including `scheduleMode`.)

- [ ] **Step 3: Verify in browser**

Run `npx tsc --noEmit`, `npx eslint .`, and `npm run build`, then start the local production server and verify:
- `/settings` shows two radio cards; Block is checked by default for a device with no `scheduleMode` in `roadmap-settings-v1`.
- Choosing Balanced + Save settings shows the success toast, writes `scheduleMode: "balanced"` into `roadmap-settings-v1`, and re-opening Settings shows Balanced checked.
- Exporting JSON backup contains `settings.scheduleMode`; importing a backup lacking the field succeeds and stores `"block"`.
- Changing the layout keeps existing progress entries intact.

- [ ] **Step 4: Commit**

```bash
git add components/SettingsForm.tsx components/ImportProgress.tsx app/settings/page.tsx
git commit -m "feat(settings): study-day layout control and backup handling"
```

### Task 4: Week page — render Block or Balanced layout

**Files:**
- Modify: `components/TaskCard.tsx` (lines 18-19 imports only)
- Create: `components/WeekPlan.tsx`
- Create: `components/ScheduleModeBadge.tsx`
- Modify: `app/week/[week]/page.tsx`

**Interfaces:**
- Consumes: `scheduleWeek`, `ScheduledWeek`, `ScheduleMode` from `lib/schedule`; `getBlockSchedule` from `lib/content`; `useScheduleMode` from `lib/use-schedule-mode`; `DayOverviewCard`, `WeekDayNav`/`DayTodayBadge`, `TaskShell`, `TaskCard`.
- Produces:
  ```ts
  // components/WeekPlan.tsx (client)
  export default function WeekPlan(props: {
    week: number;
    schedules: Record<ScheduleMode, ScheduledWeek>;
    keyModel?: string | null;
    artifact?: string | null;
    labSetup?: string | null;
    labBaseline?: string | null;
    labMetric?: string | null;
  }): React.ReactElement;
  ```
- `components/ScheduleModeBadge.tsx` (client): link to `/settings#study-layout` showing chip text `Block week · 3 subjects/day` or `Balanced week · all tracks daily` with title `Change study-day layout in Settings`.

- [ ] **Step 1: Make TaskCard safe to render in a client island**

In `components/TaskCard.tsx` replace:
```ts
import { GITHUB_REPO, type Task } from "@/lib/content";
```
with:
```ts
import { GITHUB_REPO } from "@/lib/repo";
import type { Task } from "@/lib/content";
```
(No other change; `lib/repo` has no `node:fs`.)

- [ ] **Step 2: Create `components/WeekPlan.tsx`**

`"use client";` component reading `const { mode } = useScheduleMode(); const schedule = schedules[mode] ?? schedules.block;` and rendering the existing week page body sections, in this order (matching current markup/styles/headings exactly):
1. **Week at a glance** heading + note line; grid of `DayOverviewCard` for each `schedule.days` entry that has tasks, passing `label={d.label}`, `minutes={d.minutes}`, tasks mapped `{ id, title, type, plannedMinutes, optional: optional === true, order: index + 1 }` (use the scheduled order index for the card's next-task preview).
2. Key model / Week artifact / Lab setup cards using the passed props (same JSX as current `app/week/[week]/page.tsx` lines 188–228).
3. `WeekDayNav` with `days` built from every non-empty `schedule.days`: `{ day, label: d.compactLabel, minutes: d.minutes, taskIds: requiredIds(d.tasks) }`.
4. Day sections for each non-empty `schedule.days`: `id={`day-${d.day}`}`, circle showing `d.day` (grey when `label === "Rest"`), `<h2>Day {d.day} — {d.label}` with `<DayTodayBadge week={week} day={d.day} />` and minutes; then tasks in scheduled order rendered as `<TaskShell key={t.id} taskId={t.id}><TaskCard task={t} /></TaskShell>`.
`requiredIds` = tasks filtered `type !== "rest" && !optional`.

- [ ] **Step 3: Rewire `app/week/[week]/page.tsx`**

- Import `getBlockSchedule`, `scheduleWeek`, `ScheduleMode`, `WeekPlan`, `ScheduleModeBadge`; remove direct imports of `DayOverviewCard`, `TaskCard`, `TaskShell`, `WeekDayNav`, `DayTodayBadge`, `tasksByDay` and the local `dayLabelFor`/`labelForDay`/`navDays` code.
- Compute:
  ```ts
  const block = getBlockSchedule();
  const schedules: Record<ScheduleMode, ScheduledWeek> = {
    balanced: scheduleWeek(data, "balanced", block),
    block: scheduleWeek(data, "block", block),
  };
  ```
- Keep header (Breadcrumb, title, goal, chips, `<ViewControls />` + add `<ScheduleModeBadge />` beside it, `WeekRing`, mobile `WeekProgress`), the bottom Interview focus block, `CheckpointQuiz`, `WeeklyReview`, and prev/next nav unchanged.
- Replace the "Week at a glance", key-model/artifact/lab cards, `WeekDayNav` and day-section block with:
  ```tsx
  <WeekPlan
    week={week}
    schedules={schedules}
    keyModel={data.keyModel}
    artifact={data.artifact}
    labSetup={data.labSetup}
    labBaseline={data.labBaseline}
    labMetric={data.labMetric}
  />
  ```
- `generateStaticParams` and metadata stay unchanged; no cookies/dynamic APIs.

- [ ] **Step 4: Verify build and both layouts**

Run `npx tsc --noEmit`, `npx eslint .`, `npm run build`.
Start local production server (`npm run start -- -p 3001`) and verify with Playwright:
- Fresh context (`/week/1`): default shows a "Block week · 3 subjects/day" badge; Day 1 has no Software/Core CS tasks and includes AI/ML + DSA + IELTS; Day 2 shows AI/ML + Software + Core CS; 7 day sections/anchors match `schedule.days`; week total chips unchanged (`35 tasks`, `1325m planned` for Week 1).
- Day navigation highlights today (`DayTodayBadge`/`aria-current`), day 7 is Rest.
- Set `localStorage.setItem('roadmap-settings-v1', JSON.stringify({ startDate: null, weeklyHours: null, ieltsTarget: null, scheduleMode: 'balanced' }))` and reload `/week/1`: badge reads "Balanced week · all tracks daily"; Day 1 shows the original 8 tasks (reading + 3 theory + lab + software + DSA + IELTS); Day 4 has its original tasks.
- `/week/4`: Month gate on Day 5 labelled `Month gate`, Day 6 and 7 Rest; `/week/32`: 4-subject Friday exception renders without layout issues.
- No console errors; Lighthouse `/week/1` accessibility still 100.

- [ ] **Step 5: Commit**

```bash
git add components/TaskCard.tsx components/WeekPlan.tsx components/ScheduleModeBadge.tsx "app/week/[week]/page.tsx"
git commit -m "feat(week): render block or balanced week layout from preference"
```

### Task 5: Mode-aware day across Today, catch-up, search, exports, DSA reviews

**Files:**
- Modify: `lib/dashboard-types.ts`
- Modify: `app/page.tsx`
- Modify: `components/TodayCard.tsx`
- Modify: `components/CatchUpCard.tsx`
- Modify: `lib/search-types.ts`
- Modify: `app/search-index/route.ts`
- Modify: `components/CommandPalette.tsx`
- Modify: `components/CalendarExport.tsx`
- Modify: `components/ExportMarkdown.tsx`
- Modify: `components/DsaReviewQueue.tsx`

**Interfaces:**
- Consumes: `getBlockSchedule`, `taskLocationMap`, `useScheduleMode`, `ScheduleMode`.
- Produces:
  - `DashTask` gains required `blockDay: number; blockOrder: number`. `TodayCard.SlimTask` gains the same fields.
  - `SearchTask` gains required `blockDay: number; blockOrder: number`; `/search-index` fills them from `taskLocationMap(getAvailableWeeks(), getBlockSchedule())`.
  - `DsaReviewQueue` props become `{ labels?: Record<string, string>; locations?: Record<string, { week: number; day: number; blockDay: number }> }`.

- [ ] **Step 1: Feed block days into the dashboard**

`app/page.tsx`: import `getBlockSchedule`, `taskLocationMap`;
```ts
const block = getBlockSchedule();
const locations = taskLocationMap(weeks, block);
```
In `dashWeeks` mapping add `blockDay: locations[t.id]?.blockDay ?? t.day`, `blockOrder: locations[t.id]?.blockOrder ?? t.order`. Build `dsaLocations` for `t.type === "dsa"`: `{ [t.id]: { week: w.week, day: t.day, blockDay: locations[t.id]?.blockDay ?? t.day } }` (or map all weeks' dsa tasks) and pass `<DsaReviewQueue labels={dsaLabels} locations={dsaLocations} />`.

- [ ] **Step 2: Make Today and Catch-up mode-aware**

`components/TodayCard.tsx`: add `const { mode } = useScheduleMode();` (keep `useSettings` for start date). Extend `SlimTask`. Define `const dayOf = (t: SlimTask) => (mode === "block" ? t.blockDay : t.day); const orderOf = ...`. Filter today's tasks by `dayOf(t) === cycleDay`, sort by `orderOf` (tie-break `order`). In the summary line add for block mode `· Block week` (optional) or a small `chip` "3 subjects/day"; keep all existing labels/rest logic and `Open day plan` href `/week/${week.week}#day-${cycleDay}`.

`components/CatchUpCard.tsx`: add `const { mode } = useScheduleMode();`; replace `t.day` with `schedDay(t)` in overdue filter/sort, drop candidates sort, todayOpen filter, and `D${t.day}` chips; use `const schedDay = (t: DashTask) => (mode === "block" ? t.blockDay : t.day)`. Links to `/week/${week.week}#task-${t.id}` stay; today link stays `#day-${pos.day}`.

- [ ] **Step 3: Add blockDay/blockOrder to search index and consumers**

`app/search-index/route.ts`: read block schedule + locations; add `blockDay`, `blockOrder` to each task object.
`lib/search-types.ts`: add `blockDay: number; blockOrder: number;` to `SearchTask`.
`components/CommandPalette.tsx`: `const { mode } = useScheduleMode();`; inside `items` useMemo define `const taskDay = (t: SearchTask) => (mode === "block" ? t.blockDay : t.day); const taskOrder = ...`; include `day ${taskDay(t)}` in the haystack; sort by `s` then `week` then `taskDay` then `taskOrder`; subtitle uses `Day ${taskDay(t)}`; add `mode` to dependency array.
`components/CalendarExport.tsx`: `const { mode } = useScheduleMode();`; group `key = ${t.week}:${day}` with `day = mode === "block" ? t.blockDay : t.day`; `CalendarDay.day = day`; exclude `type === "rest"` as before.
`components/ExportMarkdown.tsx`: `const { mode } = useScheduleMode();`; in completed-tasks loop sort/filter using `scheduledDay(t) = mode === "block" ? t.blockDay : t.day` and emit `(Day ${scheduledDay(t)}, ${t.minutes}m)`; add a settings bullet `- Schedule layout: ${mode === "block" ? "Block week (3 subjects/day)" : "Balanced week (all tracks daily)"}`.
`components/DsaReviewQueue.tsx` (or its due-list row where day links are built): use `const { mode } = useScheduleMode();`; compute `const loc = locations?.[e.taskId]; const wd = loc ? { week: loc.week, day: mode === "block" ? loc.blockDay : loc.day } : weekDayFromId(e.taskId);` link `href={`/week/${wd.week}#task-${e.taskId}`}` and aria-label `Open ${label} in Week ${wd.week}, Day ${wd.day}`.

- [ ] **Step 4: Verify across surfaces and commit**

Run `npm test`, `npx tsc --noEmit`, `npx eslint .`, `npm run build`; then local server Playwright checks:
- Set start date so today maps to Day 2 (or inspect a week directly): `TodayCard` list contains Software + Core CS + AI/ML tasks in block mode (no DSA/IELTS); switch localStorage to balanced and reload → Day 2 shows original mixed tasks.
- CatchUpCard: overdue chips/labels reflect block scheduled days; no DSA/IELTS shown as overdue on Day 2 in block mode when they were rescheduled to Day 3/4.
- Command palette search `software` → tasks show `Day 2` in block mode, `Day 1/3/5` patterns in balanced; opening result lands on the right task anchor.
- Calendar export downloads `.ics`; event count and notes match block scheduled days (e.g., Day 2 event includes Software/Core CS tasks, no IELTS).
- Markdown export includes `Schedule layout: Block week (3 subjects/day)` and completed tasks show scheduled Day numbers.
- DSA review link (seed a due review in localStorage) navigates to a week page where `#task-<id>` exists and the mentioned day is the block day.
- Lighthouse home & week1: accessibility/best-practices/SEO remain 100 (check dark mode too).

- [ ] **Step 5: Commit**

```bash
git add app/page.tsx components/TodayCard.tsx components/CatchUpCard.tsx lib/dashboard-types.ts lib/search-types.ts app/search-index/route.ts components/CommandPalette.tsx components/CalendarExport.tsx components/ExportMarkdown.tsx components/DsaReviewQueue.tsx
git commit -m "feat(schedule): use study-day layout across today, search, exports and reviews"
```

### Task 6: Documentation and end-to-end verification

**Files:**
- Create: `docs/BLOCK-SCHEDULE.md`
- Modify: `docs/ARCHITECTURE.md`

**Interfaces:**
- Consumes: everything from Tasks 1–5.
- Produces: documentation of the block layout, generator usage and content invariants; green full verification.

- [ ] **Step 1: Write `docs/BLOCK-SCHEDULE.md` and link it from `docs/ARCHITECTURE.md`**

`docs/BLOCK-SCHEDULE.md` must cover:
- Weekly layout table (Mon/Wed/Thu AI/ML + DSA + IELTS; Tue/Fri AI/ML + Software + Core CS; Sat review/gate; Sun rest), including the deload gate on Day 5 and the documented Week 32 Day 5 4-subject exception.
- "Nothing is removed or re-timed: all 1,066 tasks, minutes, resources, done-when criteria and prerequisites are unchanged; only which day each task appears on changes."
- How to regenerate after editing content: `python scripts/build_block_schedule.py --write` then `--check` (CI/verification), plus `npm test`.
- How the mode is stored (`roadmap-settings-v1` → `scheduleMode`, syncs in `user_settings.schedule` JSONB, included in JSON backups, default `block`), and that Balanced restores the original layout.
- Architecture notes: `content/block-schedule.json` schema, `lib/schedule.ts` functions, static week pages rendering both schedules into `WeekPlan`, task IDs keep canonical day and must not be renamed.
Add a short section/row to `docs/ARCHITECTURE.md` referencing block schedule mode and `docs/BLOCK-SCHEDULE.md`.

- [ ] **Step 2: Run the full verification suite**

Run each and confirm:
```bash
python scripts/build_block_schedule.py --check   # block schedule VALID: 32 weeks, 1066 tasks, max focus day <= 300m
npm test                                        # schedule + block-schedule tests PASS
npx tsc --noEmit                                # no errors
npx eslint .                                    # no errors/warnings
npm run build                                   # static build succeeds, /week/[week] routes SSG
```
Verify git diff shows **no changes** under `content/month-*` (`git status --short content`).

- [ ] **Step 3: Final browser/visual pass + commit**

On the local production build verify `/`, `/week/1`, `/week/4`, `/week/16`, `/week/32`, `/settings` in light and dark themes, desktop and mobile widths: block mode is default, 2–3 subjects per focus day, Today card matches the week page for the current cycle day, Settings switch flips all surfaces without losing progress, and no console errors. Commit docs:

```bash
git add docs/BLOCK-SCHEDULE.md docs/ARCHITECTURE.md
git commit -m "docs: block week schedule layout, generator and invariants"
```
