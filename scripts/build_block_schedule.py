#!/usr/bin/env python3
"""Generate and validate the block-week study schedule.

The block layout keeps every task, minute, resource and prerequisite in
content/month-*/week-*.json untouched and only derives which focus day each
task is scheduled on:

  Days 1, 3, 4 : AI/ML deep block + DSA + IELTS
  Days 2, 5    : AI/ML deep block + Software + Core CS
  Day 6        : Review (or Rest on deload weeks)
  Day 7        : Rest
  Gate tasks stay on Day 5.

Output: content/block-schedule.json — week -> day -> ordered task IDs.

Usage:
  python scripts/build_block_schedule.py --write   # regenerate JSON
  python scripts/build_block_schedule.py --check   # validate committed JSON
"""

from __future__ import annotations

import argparse
import glob
import heapq
import itertools
import json
import sys
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SCHEDULE_PATH = ROOT / "content" / "block-schedule.json"

AI_TYPES = {"reading", "theory", "lab", "math"}
SW_TYPES = {"software", "core-cs"}
SKILL_TYPES = {"dsa", "ielts"}
FOCUS_DAYS = (1, 2, 3, 4, 5)
ALL_DAYS = (1, 2, 3, 4, 5, 6, 7)
MAX_CHUNK_MINUTES = 220
MAX_FOCUS_MINUTES = 300
# Week 32 Day 5: DSA mock 9 depends on a Core CS assessment that can only run
# on Day 5, so that single day carries AI/ML + Software + Core CS + DSA.
ALLOWED_FOUR_SUBJECT_DAYS = {(32, 5)}

SUBJECT_GROUP = {
    "reading": "AI/ML",
    "theory": "AI/ML",
    "lab": "AI/ML",
    "math": "AI/ML",
    "software": "Software",
    "core-cs": "Core CS",
    "dsa": "DSA",
    "ielts": "IELTS",
    "gate": "Gate",
    "review": "Review",
    "rest": "Rest",
}

SUBJECT_RANK = {
    "AI/ML": 0,
    "DSA": 1,
    "IELTS": 2,
    "Software": 3,
    "Core CS": 4,
    "Gate": 5,
    "Review": 6,
    "Rest": 7,
}


def load_weeks() -> list[dict]:
    paths = sorted(glob.glob(str(ROOT / "content" / "month-*" / "week-*.json")))
    weeks = [json.loads(Path(p).read_text(encoding="utf-8")) for p in paths]
    weeks.sort(key=lambda w: w["week"])
    if not weeks:
        raise RuntimeError("No week files found under content/month-*/week-*.json")
    return weeks


def canonical_order(week: dict) -> list[dict]:
    """Sort tasks by (day, order) and verify it is a topological order."""
    tasks = sorted(week["tasks"], key=lambda t: (t["day"], t.get("order", 0)))
    index = {t["id"]: i for i, t in enumerate(tasks)}
    for i, t in enumerate(tasks):
        for p in t.get("prerequisites") or []:
            if p not in index:
                raise ValueError(f"Week {week['week']} task {t['id']} has unknown prerequisite {p}")
            if index[p] >= i:
                raise ValueError(
                    f"Week {week['week']}: canonical order is not topological ({t['id']} before {p})"
                )
            ptype = tasks[index[p]]["type"]
            if (t["type"] in SW_TYPES and ptype in SKILL_TYPES) or (
                t["type"] in SKILL_TYPES and ptype in SKILL_TYPES
            ):
                raise ValueError(
                    f"Week {week['week']}: unsupported prerequisite direction "
                    f"({ptype} {p} -> {t['type']} {t['id']})"
                )
        if t["type"] not in SUBJECT_GROUP:
            raise ValueError(f"Week {week['week']} task {t['id']} has unknown type {t['type']!r}")
    return tasks


def subject_rank(task_type: str) -> int:
    return SUBJECT_RANK[SUBJECT_GROUP[task_type]]


def order_day(task_ids: list[str], by_id: dict[str, dict], cidx: dict[str, int]) -> list[str]:
    """Kahn topological sort within a day, prioritising subject blocks then canonical order."""
    ids_set = set(task_ids)
    indegree = {tid: 0 for tid in task_ids}
    children: dict[str, list[str]] = defaultdict(list)
    for tid in task_ids:
        for p in by_id[tid].get("prerequisites") or []:
            if p in ids_set:
                children[p].append(tid)
                indegree[tid] += 1
    heap: list[tuple[int, int, str]] = []
    for tid in task_ids:
        if indegree[tid] == 0:
            heapq.heappush(heap, (subject_rank(by_id[tid]["type"]), cidx[tid], tid))
    out: list[str] = []
    while heap:
        _, _, tid = heapq.heappop(heap)
        out.append(tid)
        for child in children[tid]:
            indegree[child] -= 1
            if indegree[child] == 0:
                heapq.heappush(heap, (subject_rank(by_id[child]["type"]), cidx[child], child))
    if len(out) != len(task_ids):
        raise ValueError(f"Prerequisite cycle on day: {sorted(set(task_ids) - set(out))}")
    return out


def subject_groups(tasks: list[dict]) -> set[str]:
    return {SUBJECT_GROUP[t["type"]] for t in tasks if t["type"] not in ("review", "gate", "rest")}


def solve_week(week: dict) -> dict[int, list[str]]:
    tasks = canonical_order(week)
    by_id = {t["id"]: t for t in tasks}
    cidx = {t["id"]: i for i, t in enumerate(tasks)}
    prereqs = {t["id"]: [p for p in (t.get("prerequisites") or [])] for t in tasks}

    aiml = [t for t in tasks if t["type"] in AI_TYPES]
    sw = [t for t in tasks if t["type"] in SW_TYPES]
    skills = [t for t in tasks if t["type"] in SKILL_TYPES]
    fixed: dict[str, int] = {}
    for t in tasks:
        if t["type"] == "review":
            fixed[t["id"]] = 6
        elif t["type"] == "rest":
            # Deload weeks carry rest tasks on both Day 6 and Day 7; keep each
            # rest task on its canonical day so weekend structure is unchanged.
            fixed[t["id"]] = t["day"]
        elif t["type"] == "gate":
            fixed[t["id"]] = 5
    if not aiml:
        raise RuntimeError(f"Week {week['week']}: no AI/ML tasks")

    best_score: tuple | None = None
    best_assignment: dict[str, int] | None = None

    # Canonical index lookup for SW and skill tasks inside the recursive solver.
    for cuts in itertools.combinations(range(1, len(aiml)), 4):
        starts = (0,) + cuts
        ends = cuts + (len(aiml),)
        assignment: dict[str, int] = {}
        base_load: Counter[int] = Counter()
        chunk_mins: list[int] = []
        for day, (a, b) in enumerate(zip(starts, ends), start=1):
            mins = 0
            for t in aiml[a:b]:
                assignment[t["id"]] = day
                mins += t["plannedMinutes"]
            chunk_mins.append(mins)
            base_load[day] += mins
        if max(chunk_mins) > MAX_CHUNK_MINUTES:
            continue
        for tid, day in fixed.items():
            base_load[day] += by_id[tid]["plannedMinutes"]

        def solve_sw(i: int, sw_assign: dict[str, int], loads: Counter[int]) -> None:
            nonlocal best_score, best_assignment
            if i == len(sw):
                days = dict(fixed)
                days.update(assignment)
                days.update(sw_assign)
                # Both Tuesday and Friday must carry Software and Core CS so every
                # focus day has its template's three learning subjects.
                for day in (2, 5):
                    day_types = {
                        by_id[tid]["type"] for tid, assigned in sw_assign.items() if assigned == day
                    }
                    if "software" not in day_types or "core-cs" not in day_types:
                        return
                # Check every edge whose dependent is not a skill yet; skill
                # prerequisites are enforced while picking their day below.
                for t in tasks:
                    if t["type"] in SKILL_TYPES:
                        continue
                    for p in prereqs[t["id"]]:
                        if p in days and days[p] > days[t["id"]]:
                            return
                # Seed one DSA and one IELTS on each of Days 1/3/4 (so every
                # focus day has 3 subjects), then balance remaining tasks by load.
                skill_loads = Counter(loads)
                for skill_type in ("dsa", "ielts"):
                    remaining = [t for t in skills if t["type"] == skill_type]
                    for seed_day in (1, 3, 4):
                        eligible = []
                        for t in remaining:
                            earliest = max((days[p] for p in prereqs[t["id"]]), default=1)
                            if earliest <= seed_day:
                                eligible.append((earliest, -t["plannedMinutes"], -cidx[t["id"]], t))
                        if not eligible:
                            return
                        eligible.sort(key=lambda item: (-item[0], item[1], item[2]))
                        chosen = eligible[0][3]
                        remaining.remove(chosen)
                        days[chosen["id"]] = seed_day
                        skill_loads[seed_day] += chosen["plannedMinutes"]
                    remaining.sort(
                        key=lambda t: (-t["plannedMinutes"], -len(prereqs[t["id"]]), cidx[t["id"]])
                    )
                    for t in remaining:
                        earliest = max((days[p] for p in prereqs[t["id"]]), default=1)
                        candidates = [d for d in (1, 3, 4) if d >= earliest]
                        if not candidates:
                            if earliest <= 5:
                                candidates = [5]
                            else:
                                return
                        day = min(candidates, key=lambda d: (skill_loads[d], d))
                        days[t["id"]] = day
                        skill_loads[day] += t["plannedMinutes"]
                for t in tasks:
                    for p in prereqs[t["id"]]:
                        if days[p] > days[t["id"]]:
                            return
                focus_loads = tuple(skill_loads[d] for d in FOCUS_DAYS)
                mean = sum(focus_loads) / len(FOCUS_DAYS)
                score = (
                    max(focus_loads),
                    sum((x - mean) ** 2 for x in focus_loads),
                    focus_loads,
                )
                if best_score is None or score < best_score:
                    best_score = score
                    best_assignment = days
                return

            t = sw[i]
            earliest = 1
            for p in prereqs[t["id"]]:
                if p in sw_assign:
                    earliest = max(earliest, sw_assign[p])
                elif p in assignment:
                    earliest = max(earliest, assignment[p])
                elif p in fixed:
                    earliest = max(earliest, fixed[p])
                else:
                    return  # prerequisite is a skill, impossible for this template
            for day in (2, 5):
                if day < earliest:
                    continue
                next_assign = dict(sw_assign)
                next_assign[t["id"]] = day
                next_loads = Counter(loads)
                next_loads[day] += t["plannedMinutes"]
                solve_sw(i + 1, next_assign, next_loads)

        solve_sw(0, {}, base_load)

    if best_assignment is None:
        raise RuntimeError(f"Week {week['week']}: no feasible block schedule")

    day_lists: dict[int, list[str]] = {d: [] for d in ALL_DAYS}
    for tid, day in best_assignment.items():
        day_lists[day].append(tid)
    return {day: order_day(ids, by_id, cidx) for day, ids in day_lists.items()}


def build_schedule(weeks: list[dict]) -> dict:
    weeks_out: dict[str, dict] = {}
    for week in weeks:
        days = solve_week(week)
        weeks_out[str(week["week"])] = {"days": {str(d): days[d] for d in ALL_DAYS}}
    return {
        "version": 1,
        "source": "content/month-*/week-*.json",
        "template": "block-3-subject-v1",
        "weeks": weeks_out,
    }


def _day_of_week(week: dict, day_map: dict[str, list[str]]) -> tuple[dict[str, int], dict[str, int]]:
    day_of: dict[str, int] = {}
    pos_of: dict[str, int] = {}
    for d in ALL_DAYS:
        for i, tid in enumerate(day_map[str(d)]):
            day_of[tid] = d
            pos_of[tid] = i
    return day_of, pos_of


def validate_schedule(weeks: list[dict], schedule: dict) -> dict:
    """Validate content invariants and block constraints; return summary stats."""
    if schedule.get("weeks") is None:
        raise AssertionError("Schedule is missing 'weeks'")
    week_keys = {str(w["week"]) for w in weeks}
    if set(schedule["weeks"].keys()) != week_keys:
        raise AssertionError("Schedule week keys do not match content weeks")

    total_tasks = 0
    total_minutes = 0
    max_focus = 0
    weekly_max: list[int] = []

    for week in weeks:
        wn = week["week"]
        wkey = str(wn)
        tasks = week["tasks"]
        by_id = {t["id"]: t for t in tasks}
        prereqs = {t["id"]: list(t.get("prerequisites") or []) for t in tasks}
        raw_days = schedule["weeks"][wkey].get("days", {})
        if set(raw_days.keys()) != {str(d) for d in ALL_DAYS}:
            raise AssertionError(f"Week {wn}: schedule days must be 1..7")
        for d in ALL_DAYS:
            if not isinstance(raw_days[str(d)], list) or not raw_days[str(d)]:
                raise AssertionError(f"Week {wn} day {d}: must be a non-empty list")

        flat = [tid for d in ALL_DAYS for tid in raw_days[str(d)]]
        if len(flat) != len(set(flat)):
            raise AssertionError(f"Week {wn}: duplicate task IDs in schedule")
        if set(flat) != set(by_id):
            missing = sorted(set(by_id) - set(flat))[:5]
            extra = sorted(set(flat) - set(by_id))[:5]
            raise AssertionError(f"Week {wn}: task set mismatch (missing {missing}, extra {extra})")

        week_minutes = sum(t.get("plannedMinutes", 0) for t in tasks)
        sched_minutes = sum(by_id[tid].get("plannedMinutes", 0) for tid in flat)
        if week_minutes != sched_minutes:
            raise AssertionError(f"Week {wn}: minutes mismatch {week_minutes} != {sched_minutes}")
        total_tasks += len(flat)
        total_minutes += sched_minutes

        day_of, pos_of = _day_of_week(week, raw_days)
        for t in tasks:
            tid = t["id"]
            for p in prereqs[tid]:
                if p not in day_of:
                    raise AssertionError(f"Week {wn}: unknown prerequisite {p}")
                if day_of[p] > day_of[tid]:
                    raise AssertionError(
                        f"Week {wn}: {tid} (day {day_of[tid]}) scheduled before prerequisite {p} (day {day_of[p]})"
                    )
                if day_of[p] == day_of[tid] and pos_of[p] >= pos_of[tid]:
                    raise AssertionError(
                        f"Week {wn}: {tid} ordered before prerequisite {p} on day {day_of[tid]}"
                    )
            ty = t["type"]
            expected_day = {"review": 6, "gate": 5}.get(ty)
            if ty == "rest":
                expected_day = t["day"]
                if day_of[tid] not in (6, 7):
                    raise AssertionError(f"Week {wn}: rest task {tid} must stay on a weekend day")
            if expected_day is not None and day_of[tid] != expected_day:
                raise AssertionError(f"Week {wn}: {ty} task {tid} must be on day {expected_day}")
            if ty in AI_TYPES and day_of[tid] not in FOCUS_DAYS:
                raise AssertionError(f"Week {wn}: AI/ML task {tid} must be on a focus day")

        focus_minutes: dict[int, int] = {}
        for d in FOCUS_DAYS:
            ids = raw_days[str(d)]
            mins = sum(by_id[tid].get("plannedMinutes", 0) for tid in ids)
            focus_minutes[d] = mins
            if mins > MAX_FOCUS_MINUTES:
                raise AssertionError(f"Week {wn} day {d}: {mins}m exceeds {MAX_FOCUS_MINUTES}m cap")
            if not any(by_id[tid]["type"] in AI_TYPES for tid in ids):
                raise AssertionError(f"Week {wn} day {d}: missing AI/ML deep block")
            groups = subject_groups([by_id[tid] for tid in ids])
            if (wn, d) in ALLOWED_FOUR_SUBJECT_DAYS:
                expected_groups = {"AI/ML", "Software", "Core CS", "DSA"}
            elif d in (2, 5):
                expected_groups = {"AI/ML", "Software", "Core CS"}
            else:
                expected_groups = {"AI/ML", "DSA", "IELTS"}
            if groups != expected_groups:
                raise AssertionError(
                    f"Week {wn} day {d}: subjects {sorted(groups)} do not match template {sorted(expected_groups)}"
                )
        wk_max = max(focus_minutes.values())
        weekly_max.append(wk_max)
        max_focus = max(max_focus, wk_max)

    expected_tasks = 1066
    if total_tasks != expected_tasks:
        raise AssertionError(f"Expected {expected_tasks} tasks, found {total_tasks}")
    return {
        "weeks": len(weeks),
        "tasks": total_tasks,
        "total_minutes": total_minutes,
        "max_focus": max_focus,
        "avg_weekly_max": round(sum(weekly_max) / len(weekly_max)),
    }


def summary_line(stats: dict) -> str:
    return (
        f"block schedule VALID: {stats['weeks']} weeks, {stats['tasks']} tasks, "
        f"max focus day {stats['max_focus']}m, avg weekly max {stats['avg_weekly_max']}m"
    )


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Build or validate content/block-schedule.json")
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--write", action="store_true", help="Regenerate content/block-schedule.json")
    group.add_argument("--check", action="store_true", help="Validate committed schedule matches content")
    args = parser.parse_args(argv)

    try:
        weeks = load_weeks()
        generated = build_schedule(weeks)
        validate_schedule(weeks, generated)

        if args.write:
            SCHEDULE_PATH.write_text(
                json.dumps(generated, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
            )
            # Re-read and validate what was actually written.
            written = json.loads(SCHEDULE_PATH.read_text(encoding="utf-8"))
            print(summary_line(validate_schedule(weeks, written)))
            return 0

        if not SCHEDULE_PATH.exists():
            print(f"ERROR: {SCHEDULE_PATH} is missing; run --write.", file=sys.stderr)
            return 1
        try:
            committed = json.loads(SCHEDULE_PATH.read_text(encoding="utf-8"))
        except (json.JSONDecodeError, OSError) as exc:
            print(f"ERROR: could not read block schedule JSON: {exc}", file=sys.stderr)
            return 1
        committed_stats = validate_schedule(weeks, committed)
        if committed != generated:
            print(
                "ERROR: content/block-schedule.json is out of date with content; "
                "run python scripts/build_block_schedule.py --write",
                file=sys.stderr,
            )
            return 1
        print(summary_line(committed_stats))
        return 0
    except (AssertionError, ValueError, RuntimeError, OSError, json.JSONDecodeError) as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
