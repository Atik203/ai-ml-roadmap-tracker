# Block Week Schedule — Design Spec

**Date:** 2026-12-17
**Status:** Implemented (review fixes applied 2026-12-17)

## Problem

The 32-week roadmap currently spreads all five tracks (AI/ML, DSA, IELTS, Software, Core CS) across every focus day — usually 5–8 tasks across 5 subjects in ~4.5 planned hours. That creates constant context switching and surface coverage. The learner wants 2–3 subjects per day, rotating subjects across the week, with **zero reduction in syllabus, tasks, or minutes**.

## Decisions

1. **Content files stay unchanged.** `content/month-*/week-*.json` keeps its canonical `day`, `order`, `id`, minutes, resources, done-when criteria and prerequisites for all 1,066 tasks. No task is removed, added, reworded, or shortened.
2. **Only the day assignment changes, via a derived schedule.** A generated `content/block-schedule.json` maps each week/day to an ordered list of task IDs. Runtime reads this mapping rather than rewriting content.
3. **Schedule mode is a synced preference.** `RoadmapSettings.scheduleMode: "block" | "balanced"`, default **"block"** for new and existing users (missing value normalises to `"block"`). Stored in `roadmap-settings-v1`, synced inside the existing `user_settings.schedule` JSONB field (no DB migration), included in JSON backups and restored/sanitised on import.
4. **Progress is task-ID keyed and unaffected by switching modes.** Completions, reflections, Known evidence, reviews and scores never reset when the layout changes.

## Block-week layout

| Day | Subject blocks | Notes |
|---|---|---|
| 1, 3, 4 (Mon, Wed, Thu) | **AI/ML** (reading + theory + lab + math, one deep block) + **DSA** + **IELTS** | AI/ML block first; DSA and IELTS follow. |
| 2, 5 (Tue, Fri) | **AI/ML** deep block + **Software** + **Core CS** | Software / Core CS appear only when a task is eligible; their chains span Tue/Fri because they depend on the week's lab chain. |
| 6 (Sat) | **Review** tasks (non-deload weeks); rest on deload weeks | Unchanged from canonical schedule. |
| 7 (Sun) | **Rest** | Unchanged from canonical schedule. |

- Deload weeks (`week % 4 === 0`) keep the Month gate task on Day 5; Day 5 is labelled "Month gate".
- **Exception (Week 32, Day 5):** `m8-w32-d4-dsa-mock-timed-assessment` depends on a Core CS assessment that can only run Day 5, so Week 32 Day 5 carries 4 learning subjects (AI/ML, Software, Core CS, DSA) plus the Month gate. This is validated and explicitly allowed.
- **Within-day order:** stable topological sort respecting prerequisites, prioritising subject blocks in this order: AI/ML → DSA → IELTS → Software → Core CS → Gate → Review → Rest. Cross-subject same-day prerequisites (e.g. a lab depending on a Software/Core CS task) are placed before their dependent even if that breaks block contiguity for that one task.
- **Daily load:** focus-day planned minutes ≤ 300 (generated data: max 285 min, weekly max average ≈251 min). Every focus day carries its template's full subject set (3 subjects; 4 only on Week 32 Day 5).

## Solver (generator)

`scripts/build_block_schedule.py` reads the week JSON files and produces `content/block-schedule.json`:

- Rewrites nothing in `content/month-*`.
- Validates canonical `(day, order)` is a topological order (all prerequisites earlier or same-day earlier).
- Enumerates contiguous 5-chunk partitions of AI/ML tasks (canonical order). Each chunk ≤ 220 min; chunks must be non-empty so every focus day has an AI/ML block.
- Recursively assigns Software + Core CS tasks (canonical order) to Day 2 or Day 5, requiring assigned day ≥ every prerequisite's assigned day.
- Assigns DSA + IELTS greedily (largest first, most prerequisites, canonical index) to the eligible day in {1,3,4} with the lowest current load; if a prerequisite forces Day 5, Day 5 is allowed (Week 32 mock).
- Fixed rules: review → Day 6, gate → Day 5, rest → Day 7.
- Scores candidates by `(max focus-day minutes, variance of focus-day loads, day-load tuple)` and picks the deterministic best.
- Orders each day by Kahn topological sort with subject priority, then emits task-ID arrays per day.

## Validation (`--check`)

- Exactly 32 weeks, 1,066 task IDs, every task present once, no unknown IDs.
- Weekly and grand total planned minutes match content exactly.
- Every prerequisite edge satisfies `scheduledDay(dependent) >= scheduledDay(prerequisite)`; within-day order places prerequisite before dependent.
- AI/ML tasks on Days 1–5, one AI/ML chunk per focus day; review on Day 6, gate on Day 5, rest on Day 7.
- Focus-day planned minutes ≤ 300; subject groups per focus day ≤ 3 except Week 32 Day 5 (≤ 4 as specified).
- Re-running `--write` produces byte-identical JSON; `--check` exits non-zero on any mismatch.

## App behaviour

- Static week pages still prerender at build time. The page computes both schedules server-side and passes them to a client `WeekPlan` island that picks the active mode from `useScheduleMode()` (SSR/default = block; switches after mount if the device preference is balanced).
- Today card, Catch-up planner, command palette, calendar export, Markdown export, DSA review links and `/search-index` all use the mode-aware scheduled day. Balanced mode reproduces the original grouping exactly.
- Settings → Study settings gets a "Study-day layout" radio group (Block week · 3 subjects/day [default] vs Balanced week · all tracks daily) with copy making clear the syllabus/tasks/minutes are unchanged.
- Week header shows a small layout badge linking to Settings → Study-day layout.

## Non-goals

- No content edits, no task splitting/re-timing, no new syllabus items.
- No automatic re-planning when days are missed (Catch-up still surfaces overdue tasks).
- No change to progress sync schema, Supabase tables, or auth.

## Success criteria

- All 1,066 tasks and all minutes/resources/prerequisites unchanged and accounted for in block mode.
- Every focus day has an AI/ML deep block and at most 3 learning subjects (documented Week 32 Day 5 exception).
- Switching Block ↔ Balanced in Settings immediately re-groups week/Today/search/export views and persists across reloads and syncs.
- Python `--check`, `npm test`, `tsc --noEmit`, `eslint .`, `npm run build` pass; live verification confirms both layouts.
