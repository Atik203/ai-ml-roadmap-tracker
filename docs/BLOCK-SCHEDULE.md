# Block Week Schedule

The tracker defaults to a **Block week** layout: 2–3 subjects per day instead of spreading all five tracks across every focus day. **Nothing is removed or re-timed** — all 1,066 tasks, planned minutes, resources, done-when criteria, checkpoints and prerequisites are unchanged. Only which day each task is scheduled on changes.

## Focus days and weekdays

The weekly study pattern is the learner's choice (**Settings → Study week**):

- **Week start:** any weekday (Monday by default). The seven-day serial runs from it, wrapping at Sunday — choosing Saturday gives `Sat · Sun · Mon · Tue · Wed · Thu · Fri`.
- **Focus days per week:** 5 (default), 4 or 3.
- **Focus weekdays:** exactly N weekdays, e.g. `Sat · Sun · Tue · Wed · Thu`. Their plan order follows the week serial, not ISO weekday numbers.
- **Review day:** one of the remaining weekdays, after the last focus day **in week order**. Every other weekday is rest.

Weeks begin on the chosen week start from the first focus day on/after the start date. Study slots map to weekdays in order: focus slots 1..N get the chosen focus weekdays in week order, slot N+1 is the review day, and the rest fill the remaining weekdays. Day 1 is the learner's first focus day of the week. For a Saturday-start week with `Sat · Sun · Tue · Wed · Thu` as focus days, the last focus day is **Thursday**, so **Friday** is the review day and **Monday** is rest — the old ISO rule that reported "after Sunday, e.g. Sun" was wrong.

| Focus count | Focus-day template | Review / gate |
|---|---|---|
| 5 | Days 1/3/4: AI/ML + DSA + IELTS · Days 2/5: AI/ML + Software + Core CS | Day 6 review, Day 5 gate |
| 4 | Days 1/2/3: AI/ML + DSA + IELTS · Day 4: AI/ML + Software + Core CS | Day 5 review & gate |
| 3 | Days 1/2: AI/ML + DSA + IELTS · Day 3: AI/ML + Software + Core CS | Day 4 review & gate |

- **Deload weeks** (`week % 4 === 0`) carry the Month gate on the last focus day, labelled "Month gate". Rest tasks keep their canonical weekend days (Day 6/7); other days may be empty when fewer focus days are chosen.
- **Prerequisites are preserved.** Every task is scheduled on or after all its prerequisites, and same-day tasks are topologically ordered with block priority AI/ML → DSA → IELTS → Software → Core CS → Gate → Review → Rest (rare cross-subject prerequisites, e.g. a lab that depends on a Software or Core CS task, are placed first as needed).
- **Load grows as focus days shrink** because the same syllabus is redistributed:
  - 5 days: ≤ 300 min/day (generated: max 285 min, avg weekly max 251 min)
  - 4 days: ≤ 480 min/day (generated: max 480 min, avg weekly max 324 min)
  - 3 days: ≤ 540 min/day (generated: max 480 min, avg weekly max 408 min)

  Every focus day includes an AI/ML deep block and carries its template's full subject set (3 subjects; 4 only on the Week 32 exception).
- **Week 32 exception:** the timed DSA mock depends on a Core CS assessment, and all Software/Core CS tasks share the last SW day, so Week 32's last SW day carries four learning subjects (AI/ML, Software, Core CS, DSA). The validator allows only that day above the template.

Tasks that move days keep their stable task IDs (which include the original canonical day, e.g. `m1-w1-d4-dsa-group-anagrams` may appear on Day 1); IDs are never renamed because progress, notes, spaced reviews and Supabase rows key off them.

## Switching layouts

**Settings → Study-day layout** has two options:

- **Block week (recommended, default)** — the layout above, following your focus days.
- **Balanced week — all tracks daily** — the original layout (AI/ML, Software, Core CS, DSA and IELTS spread across each focus day).

The layout choice (`scheduleMode: "block" | "balanced"`), focus-day count, weekdays, week start and review day (`weekShape`) are stored in `roadmap-settings-v1`, sync inside the existing `user_settings.schedule` JSONB column (no schema migration), and are included in JSON backups. Missing/unknown values resolve to Block, 5 focus days, Monday week start, Mon–Fri focus, Saturday review, so older saved settings and backups keep their Monday-first behaviour. Switching layouts never clears progress because progress is keyed by task ID. Today, catch-up, the command palette, calendar `.ics`, Markdown study log and DSA review links all follow the active layout and week shape.

## Files and generator

| Path | Purpose |
|---|---|
| `content/month-*/week-*.json` | Canonical content; `day`/`order` remain the original Balanced schedule. Not modified by the block layout. |
| `scripts/build_block_schedule.py` | Deterministic solver + validator. Reads week JSON, writes one schedule per focus count. |
| `content/block-schedule.json` | Generated 5-focus mapping: `weeks[week].days[day]` = ordered task IDs. |
| `content/block-schedule-4.json` / `block-schedule-3.json` | Generated 4- and 3-focus mappings. |
| `lib/schedule.ts` | Pure helpers: `ScheduleMode`, `WeekShape`, `normalizeWeekShape`, `validateWeekShape`, `slotWeekdayMap`, `scheduleWeek`, `taskLocationMap`, `scheduledDayOf`, `compareScheduledTasks`. |
| `lib/use-schedule-mode.ts` | `useStudyLayout()` client hook reading the device layout and week shape (defaults during SSR). |
| `lib/today.ts` | `positionForDate()` maps today's weekday to its study slot and computes the calendar week. |
| `lib/content.ts` | `getBlockSchedule(focusDays)` loads the JSON server-side; missing file yields an empty mapping (callers fall back to canonical days). |
| `components/WeekPlan.tsx` | Client island on the statically generated week pages; receives every schedule combination and renders the active one with weekday labels. |
| `components/WeeklyRhythm.tsx` | Home-page at-a-glance summary of subject days and weekly time for the active week shape. |
| `tests/schedule.test.ts`, `tests/block-schedule.test.ts`, `tests/rhythm.test.ts` | Node tests (`npm test`) for mappings/fallbacks/labels and content invariants. |

### Regenerating after editing content

```bash
python scripts/build_block_schedule.py --write                  # 5 focus days (block-schedule.json)
python scripts/build_block_schedule.py --write --focus-days 4   # block-schedule-4.json
python scripts/build_block_schedule.py --write --focus-days 3   # block-schedule-3.json
python scripts/build_block_schedule.py --check --focus-days N   # validate one committed JSON
```

`--check` verifies: 32 weeks, 1,066 tasks present exactly once, weekly/total minutes identical to content, every prerequisite ordered before its dependent, review/gate tasks on the review slot, rest tasks on rest days, AI/ML block on every focus day, per-focus-day load cap, the exact subject template, and that the committed JSON matches a fresh deterministic solve. `tests/block-schedule.test.ts` re-checks the committed JSON against content so content drift fails `npm test` too. The generator writes nothing under `content/month-*`.

## How the solver works

For each week and focus count:

1. Canonical `(day, order)` is verified to be a topological order of prerequisites.
2. AI/ML tasks (reading/theory/lab/math) in canonical order are partitioned into N contiguous non-empty chunks (one per focus day; 5 days ≤ 220 min, 4 ≤ 340, 3 ≤ 420 per chunk). Enumerating all cut points keeps the lab/theory chain ordered while allowing load balancing.
3. Software + Core CS tasks are recursively assigned to the SW days, only to a day ≥ every prerequisite's assigned day; each SW day must receive at least one Software and one Core CS task. (5 focus days: Days 2 and 5; 4: Day 4; 3: Day 3.)
4. For each of DSA and IELTS, one task is seeded on each of the skill days (most constrained / largest first), then remaining tasks are assigned greedily to the lowest-load eligible day; the last SW day is allowed only when a prerequisite forces it (the Week 32 mock).
5. Review → review slot, gate → last focus day, rest → its canonical day.
6. Candidate assignments are scored by `(max focus-day minutes, load variance, day-load tuple)`; the deterministic best is ordered within each day via Kahn's topological sort with subject-block priority.

Supported prerequisite directions are AI/SW → AI, AI/SW → SW and AI/SW → skill (plus fixed review/gate dependencies). A prerequisite where a skill task depends on another skill task, or a Software/Core CS task depends on a skill task, is rejected with a clear `unsupported prerequisite direction` error rather than a crash; extend the solver if future content adds such edges.

## Service worker note

`/search-index` carries `blockDay`/`blockOrder` plus per-focus-day arrays, so `public/sw.js` serves `/search-index` **network-first** (cache fallback when offline) with cache version `roadmap-v2`. This prevents installed PWAs from keeping an old index.
