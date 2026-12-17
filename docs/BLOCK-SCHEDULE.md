# Block Week Schedule

The tracker defaults to a **Block week** layout: 2–3 subjects per day instead of spreading all five tracks across every focus day. **Nothing is removed or re-timed** — all 1,066 tasks, planned minutes, resources, done-when criteria, checkpoints and prerequisites are unchanged. Only which day of the week each task is scheduled on changes.

## Weekly layout

| Day | Subject blocks |
|---|---|
| 1, 3, 4 (Mon, Wed, Thu) | **AI/ML** deep block (reading + theory + lab + math) + **DSA** + **IELTS** |
| 2, 5 (Tue, Fri) | **AI/ML** deep block + **Software** + **Core CS** |
| 6 (Sat) | **Review** (non-deload weeks) / **Rest** (deload weeks) |
| 7 (Sun) | **Rest** |

- **Deload weeks** (`week % 4 === 0`) keep the Month gate task on Day 5; Day 5 is labelled "Month gate". Rest tasks keep their canonical weekend days.
- **Prerequisites are preserved.** Every task is scheduled on or after all its prerequisites, and same-day tasks are topologically ordered with block priority AI/ML → DSA → IELTS → Software → Core CS → Gate → Review → Rest (rare cross-subject prerequisites, e.g. a lab that depends on a Software or Core CS task, are placed first as needed).
- **Load:** each focus day is ≤ 300 planned minutes (generated data: max 285 min, average weekly max ≈ 251 min). Every focus day includes an AI/ML deep block, and every focus day carries its template's full set of subjects (3 per day; 4 only on the Week 32 Day 5 exception).
- **Week 32 Day 5 exception:** `m8-w32-d4-dsa-mock-timed-assessment` depends on a Core CS assessment that can only run Day 5, so Week 32 Day 5 carries four learning subjects (AI/ML, Software, Core CS, DSA) plus the Month gate. The validator explicitly allows only this day above the 3-subject cap.

Tasks that move days keep their stable task IDs (which include the original canonical day, e.g. `m1-w1-d4-dsa-group-anagrams` may appear on Day 1); IDs are never renamed because progress, notes, spaced reviews and Supabase rows key off them.

## Switching layouts

**Settings → Study-day layout** has two options:

- **Block week — 3 subjects/day (recommended, default)** — the layout above.
- **Balanced week — all tracks daily** — the original layout (AI/ML, Software, Core CS, DSA and IELTS spread across each focus day).

The choice is stored in `roadmap-settings-v1` as `scheduleMode: "block" | "balanced"` (missing/unknown values normalise to `"block"`), syncs inside the existing `user_settings.schedule` JSONB column (no schema migration), and is included in JSON backups. Importing an older backup without the field resolves to `"block"`. Switching layouts never clears progress because progress is keyed by task ID. Today, catch-up, the command palette, calendar `.ics`, Markdown study log and DSA review links all follow the active layout.

## Files and generator

| Path | Purpose |
|---|---|
| `content/month-*/week-*.json` | Canonical content; `day`/`order` remain the original Balanced schedule. Not modified by the block layout. |
| `scripts/build_block_schedule.py` | Deterministic solver + validator. Reads week JSON, writes `content/block-schedule.json`. |
| `content/block-schedule.json` | Generated block mapping: `weeks[week].days[day]` = ordered task IDs. |
| `lib/schedule.ts` | Pure helpers: `ScheduleMode`, `normalizeScheduleMode`, `scheduleWeek`, `taskLocationMap`, `scheduleDayLabels`. |
| `lib/use-schedule-mode.ts` | Client hook reading the device layout preference (`"block"` default during SSR). |
| `lib/content.ts` | `getBlockSchedule()` loads the JSON server-side; missing file yields an empty mapping (callers fall back to canonical days). |
| `components/WeekPlan.tsx` | Client island on the statically generated week pages; receives both schedules and renders the active one. |
| `tests/schedule.test.ts`, `tests/block-schedule.test.ts` | Node tests (`npm test`) for fallbacks/labels/parity and all content invariants. |

### Regenerating after editing content

```bash
python scripts/build_block_schedule.py --write   # regenerate content/block-schedule.json
python scripts/build_block_schedule.py --check   # validate committed JSON matches content
```

`--check` verifies: 32 weeks, 1,066 tasks present exactly once, weekly/total minutes identical to content, every prerequisite ordered before its dependent, review tasks on Day 6, gate on Day 5, rest tasks on canonical weekend days, AI/ML block on every focus day, focus-day load ≤ 300 min, the exact subject template (Days 1/3/4 = AI/ML + DSA + IELTS; Days 2/5 = AI/ML + Software + Core CS; Week 32 Day 5 also DSA), and that the committed JSON matches a fresh deterministic solve. `tests/block-schedule.test.ts` re-checks the committed JSON against content so content drift fails `npm test` too. The generator writes nothing under `content/month-*`.

## How the solver works

For each week:

1. Canonical `(day, order)` is verified to be a topological order of prerequisites.
2. AI/ML tasks (reading/theory/lab/math) in canonical order are partitioned into five contiguous non-empty chunks (one per focus day; each chunk ≤ 220 min). Enumerating all 4-cut partitions keeps the lab/theory chain ordered while allowing load balancing.
3. Software + Core CS tasks are recursively assigned to Day 2 or Day 5, only to a day ≥ every prerequisite's assigned day; both days must receive at least one Software and one Core CS task.
4. For each of DSA and IELTS, one task is seeded on each of Days 1, 3, 4 (most constrained / largest first), then the remaining tasks are assigned greedily to the lowest-load eligible day in `{1, 3, 4}`; Day 5 is allowed only when a prerequisite forces it (the Week 32 mock). This guarantees every focus day has its template's three learning subjects.
5. Review → Day 6, gate → Day 5, rest → its canonical day (6 or 7).
6. Candidate assignments are scored by `(max focus-day minutes, load variance, day-load tuple)`; the deterministic best is ordered within each day via Kahn's topological sort with subject-block priority.

Supported prerequisite directions are AI/SW → AI, AI/SW → SW and AI/SW → skill (plus fixed review/gate dependencies). A prerequisite where a skill task depends on another skill task, or a Software/Core CS task depends on a skill task, is rejected with a clear `unsupported prerequisite direction` error rather than a crash; extend the solver if future content adds such edges.

## Service worker note

`/search-index` now carries `blockDay`/`blockOrder`, so `public/sw.js` serves `/search-index` **network-first** (cache fallback when offline) and the cache version is bumped to `roadmap-v2`. This prevents installed PWAs from keeping an old index without block days.
