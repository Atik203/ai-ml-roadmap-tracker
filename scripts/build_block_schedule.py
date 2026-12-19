#!/usr/bin/env python3
"""Generate and validate the block-week study schedule.

The block layout keeps every task, minute, resource and prerequisite in
content/month-*/week-*.json untouched and only derives which study day each
task is scheduled on. The weekly study pattern is configurable:

  5 focus days  Day 1/3/4: AI/ML + DSA + IELTS, Day 2/5: AI/ML + Software + Core CS
  4 focus days  Day 1/2/3: AI/ML + DSA + IELTS, Day 4: AI/ML + Software + Core CS
  3 focus days  Day 1/2:   AI/ML + DSA + IELTS, Day 3: AI/ML + Software + Core CS
  6 focus days  Day 1/3/5: AI/ML + DSA + IELTS, Day 2/4/6: AI/ML + Software and/or Core CS
  Review day    Day <focus + 1>   (review tasks and the monthly gate)
  Rest days     every remaining day (none for 6 focus days)

Outputs (one file per focus count):
  content/block-schedule.json   5 focus days
  content/block-schedule-4.json 4 focus days
  content/block-schedule-3.json 3 focus days
  content/block-schedule-6.json 6 focus days

Usage:
  python scripts/build_block_schedule.py --write [--focus-days 5]
  python scripts/build_block_schedule.py --check [--focus-days 5]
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
SCHEDULE_PATHS = {
    5: ROOT / "content" / "block-schedule.json",
    4: ROOT / "content" / "block-schedule-4.json",
    3: ROOT / "content" / "block-schedule-3.json",
    6: ROOT / "content" / "block-schedule-6.json",
}
# Backwards-compatible alias for tooling/tests that target the default 5-day file.
SCHEDULE_PATH = SCHEDULE_PATHS[5]

AI_TYPES = {"reading", "theory", "lab", "math"}
SW_TYPES = {"software", "core-cs"}
SKILL_TYPES = {"dsa", "ielts"}
ALL_DAYS = (1, 2, 3, 4, 5, 6, 7)

# Focus-day templates per weekly focus count:
# - 5 focus days: skills on 1/3/4, Software+Core CS on 2/5
# - 4 focus days: skills on 1/2/3, Software+Core CS on 4
# - 3 focus days: skills on 1/2, Software+Core CS on 3
# - 6 focus days: skills on 1/3/5, Software/Core CS on 2/4/6 (each SW day only
#   needs one of the two subjects because the prerequisite chains of the last
#   AI labs cannot populate three days with both)
# Review/gate tasks sit on the review slot (N+1); rest tasks on rest slots.
# Minute caps grow as focus days shrink because the same syllabus is
# redistributed into fewer days (5 days ~4h, 4 days ~5h, 3 days ~6.5h).
FOCUS_CONFIG = {
    5: {"skill_days": (1, 3, 4), "sw_days": (2, 5), "chunk_cap": 220, "focus_min_cap": 300},
    4: {"skill_days": (1, 2, 3), "sw_days": (4,), "chunk_cap": 340, "focus_min_cap": 480},
    3: {"skill_days": (1, 2), "sw_days": (3,), "chunk_cap": 420, "focus_min_cap": 540},
    6: {"skill_days": (1, 3, 5), "sw_days": (2, 4, 6), "chunk_cap": 180, "focus_min_cap": 260},
}
FOCUS_COUNTS = tuple(sorted(FOCUS_CONFIG))


def review_day_for(focus_count: int) -> int:
    return focus_count + 1


def rest_days_for(focus_count: int) -> list[int]:
    # Six focus days plus the review day fill the week, so there are no rest
    # days at all. Every other layout keeps its existing rest slots: day 6/7
    # are the calendar weekend, plus any day between the review day and the
    # weekend. A focus day is never a rest day.
    review_day = review_day_for(focus_count)
    if focus_count == 6:
        return []
    return sorted(
        day
        for day in set(range(review_day + 1, 8)) | {6, 7}
        if day not in range(1, focus_count + 1)
    )


def allowed_four_subject_day(focus_count: int) -> tuple[int, int]:
    # Week 32: the timed DSA mock depends on a Core CS assessment, and all
    # Software/Core CS tasks share the last SW day, so Week 32's last SW day
    # carries four subjects (AI/ML, Software, Core CS, DSA).
    return (32, FOCUS_CONFIG[focus_count]["sw_days"][-1])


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


def expected_groups(focus_count: int, day: int, week: int) -> set[str] | None:
    if (week, day) == allowed_four_subject_day(focus_count):
        return {"AI/ML", "Software", "Core CS", "DSA"}
    if day in FOCUS_CONFIG[focus_count]["sw_days"]:
        if focus_count == 6:
            # With six focus days the SW tasks must share three days, so a day
            # carries AI/ML plus at least one of Software / Core CS. Any mix of
            # the two is allowed as long as the whole syllabus is preserved.
            return None
        return {"AI/ML", "Software", "Core CS"}
    return {"AI/ML", "DSA", "IELTS"}


def solve_week(week: dict, focus_count: int = 5) -> dict[int, list[str]]:
    config = FOCUS_CONFIG[focus_count]
    skill_days: tuple[int, ...] = config["skill_days"]
    sw_days: tuple[int, ...] = config["sw_days"]
    chunk_cap: int = config["chunk_cap"]
    focus_days = tuple(range(1, focus_count + 1))
    review_day = review_day_for(focus_count)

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
            fixed[t["id"]] = review_day
        elif t["type"] == "rest":
            if focus_count == 6:
                # No rest slots: the single non-focus weekday (day 7) holds
                # both review and rest tasks, together with the monthly gate.
                fixed[t["id"]] = review_day
            else:
                # Deload weeks carry rest tasks on multiple days; keep each
                # rest task on its canonical day so the weekend structure is
                # unchanged.
                fixed[t["id"]] = t["day"]
        elif t["type"] == "gate":
            # Month gate stays on the last focus day (deload Friday for 5 days).
            fixed[t["id"]] = sw_days[-1]
    if not aiml:
        raise RuntimeError(f"Week {week['week']}: no AI/ML tasks")

    best_score: tuple | None = None
    best_assignment: dict[str, int] | None = None

    # Partition the AI/ML chain (canonical order) into `focus_count` contiguous
    # non-empty chunks, one per focus day.
    for cuts in itertools.combinations(range(1, len(aiml)), focus_count - 1):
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
        if max(chunk_mins) > chunk_cap:
            continue
        for tid, day in fixed.items():
            base_load[day] += by_id[tid]["plannedMinutes"]

        def solve_sw(i: int, sw_assign: dict[str, int], loads: Counter[int]) -> None:
            nonlocal best_score, best_assignment
            if i == len(sw):
                days = dict(fixed)
                days.update(assignment)
                days.update(sw_assign)
                # Every SW day must carry Software and Core CS so each focus
                # day has its template's three learning subjects. The 6-focus
                # layout only has three SW days for six SW tasks, so each of
                # those days needs at least one (the two subjects together
                # still cover the full syllabus across the three days).
                for day in sw_days:
                    day_types = {
                        by_id[tid]["type"] for tid, assigned in sw_assign.items() if assigned == day
                    }
                    if focus_count == 6:
                        if not ({"software", "core-cs"} & day_types):
                            return
                    elif "software" not in day_types or "core-cs" not in day_types:
                        return
                # Check every edge whose dependent is not a skill yet; skill
                # prerequisites are enforced while picking their day below.
                for t in tasks:
                    if t["type"] in SKILL_TYPES:
                        continue
                    for p in prereqs[t["id"]]:
                        if p in days and days[p] > days[t["id"]]:
                            return
                # Seed one DSA and one IELTS on each skill day (so every focus
                # day has 3 subjects), then balance remaining tasks by load.
                skill_loads = Counter(loads)
                for skill_type in ("dsa", "ielts"):
                    remaining = [t for t in skills if t["type"] == skill_type]
                    for seed_day in skill_days:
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
                        candidates = [d for d in skill_days if d >= earliest]
                        if not candidates:
                            if earliest <= sw_days[-1]:
                                candidates = [sw_days[-1]]
                            else:
                                return
                        day = min(candidates, key=lambda d: (skill_loads[d], d))
                        days[t["id"]] = day
                        skill_loads[day] += t["plannedMinutes"]
                for t in tasks:
                    for p in prereqs[t["id"]]:
                        if days[p] > days[t["id"]]:
                            return
                focus_loads = tuple(skill_loads[d] for d in focus_days)
                mean = sum(focus_loads) / len(focus_loads)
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
            for day in sw_days:
                if day < earliest:
                    continue
                next_assign = dict(sw_assign)
                next_assign[t["id"]] = day
                next_loads = Counter(loads)
                next_loads[day] += t["plannedMinutes"]
                solve_sw(i + 1, next_assign, next_loads)

        solve_sw(0, {}, base_load)

    if best_assignment is None:
        raise RuntimeError(f"Week {week['week']}: no feasible block schedule ({focus_count} focus days)")

    day_lists: dict[int, list[str]] = {d: [] for d in ALL_DAYS}
    for tid, day in best_assignment.items():
        day_lists[day].append(tid)
    return {day: order_day(ids, by_id, cidx) for day, ids in day_lists.items()}


def build_schedule(weeks: list[dict], focus_count: int = 5) -> dict:
    weeks_out: dict[str, dict] = {}
    for week in weeks:
        days = solve_week(week, focus_count)
        weeks_out[str(week["week"])] = {"days": {str(d): days[d] for d in ALL_DAYS}}
    return {
        "version": 1,
        "source": "content/month-*/week-*.json",
        "template": f"block-3-subject-v1-focus{focus_count}",
        "focusDays": focus_count,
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


def validate_schedule(weeks: list[dict], schedule: dict, focus_count: int = 5) -> dict:
    """Validate content invariants and block constraints; return summary stats."""
    if schedule.get("weeks") is None:
        raise AssertionError("Schedule is missing 'weeks'")
    if schedule.get("focusDays", focus_count) != focus_count:
        raise AssertionError(
            f"Schedule focusDays {schedule.get('focusDays')} != expected {focus_count}"
        )
    week_keys = {str(w["week"]) for w in weeks}
    if set(schedule["weeks"].keys()) != week_keys:
        raise AssertionError("Schedule week keys do not match content weeks")

    config = FOCUS_CONFIG[focus_count]
    focus_days = tuple(range(1, focus_count + 1))
    review_day = review_day_for(focus_count)
    rest_days = rest_days_for(focus_count)
    sw_days: tuple[int, ...] = config["sw_days"]
    focus_cap: int = config["focus_min_cap"]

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
            if not isinstance(raw_days[str(d)], list):
                raise AssertionError(f"Week {wn} day {d}: must be a list")
            if d in focus_days and not raw_days[str(d)]:
                raise AssertionError(f"Week {wn} day {d}: focus day must be non-empty")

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
            expected_day = {"review": review_day, "gate": sw_days[-1]}.get(ty)
            if ty == "rest":
                if focus_count == 6:
                    # The single review/rest weekday is the only non-focus day.
                    expected_day = review_day
                else:
                    expected_day = t["day"]
                    if day_of[tid] not in rest_days:
                        raise AssertionError(
                            f"Week {wn}: rest task {tid} must be on a rest day {rest_days}"
                        )
            if expected_day is not None and day_of[tid] != expected_day:
                raise AssertionError(f"Week {wn}: {ty} task {tid} must be on day {expected_day}")
            if ty in AI_TYPES and day_of[tid] not in focus_days:
                raise AssertionError(f"Week {wn}: AI/ML task {tid} must be on a focus day")

        focus_minutes: dict[int, int] = {}
        for d in focus_days:
            ids = raw_days[str(d)]
            mins = sum(by_id[tid].get("plannedMinutes", 0) for tid in ids)
            focus_minutes[d] = mins
            if mins > focus_cap:
                raise AssertionError(f"Week {wn} day {d}: {mins}m exceeds {focus_cap}m cap")
            if not any(by_id[tid]["type"] in AI_TYPES for tid in ids):
                raise AssertionError(f"Week {wn} day {d}: missing AI/ML deep block")
            groups = subject_groups([by_id[tid] for tid in ids])
            expected = expected_groups(focus_count, d, wn)
            if expected is None:
                # Six focus days: an SW day carries AI/ML plus at least one of
                # Software / Core CS; no skill or rest subjects leak in.
                if not (
                    {"AI/ML"} <= groups <= {"AI/ML", "Software", "Core CS"}
                    and {"Software", "Core CS"} & groups
                ):
                    raise AssertionError(
                        f"Week {wn} day {d}: subjects {sorted(groups)} do not match 6-focus template"
                    )
            elif groups != expected:
                raise AssertionError(
                    f"Week {wn} day {d}: subjects {sorted(groups)} do not match template {sorted(expected)}"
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


def summary_line(stats: dict, focus_count: int) -> str:
    return (
        f"block schedule ({focus_count} focus days) VALID: {stats['weeks']} weeks, "
        f"{stats['tasks']} tasks, max focus day {stats['max_focus']}m, "
        f"avg weekly max {stats['avg_weekly_max']}m"
    )


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Build or validate the block schedule JSON")
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--write", action="store_true", help="Regenerate the schedule JSON")
    group.add_argument("--check", action="store_true", help="Validate committed schedule matches content")
    parser.add_argument(
        "--focus-days",
        type=int,
        choices=FOCUS_COUNTS,
        default=5,
        help="Focus days per week (default 5; also 6, 4 or 3)",
    )
    args = parser.parse_args(argv)
    schedule_path = SCHEDULE_PATHS[args.focus_days]

    try:
        weeks = load_weeks()
        generated = build_schedule(weeks, args.focus_days)
        validate_schedule(weeks, generated, args.focus_days)

        if args.write:
            schedule_path.write_text(
                json.dumps(generated, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
            )
            # Re-read and validate what was actually written.
            written = json.loads(schedule_path.read_text(encoding="utf-8"))
            print(summary_line(validate_schedule(weeks, written, args.focus_days), args.focus_days))
            return 0

        if not schedule_path.exists():
            print(f"ERROR: {schedule_path} is missing; run --write.", file=sys.stderr)
            return 1
        try:
            committed = json.loads(schedule_path.read_text(encoding="utf-8"))
        except (json.JSONDecodeError, OSError) as exc:
            print(f"ERROR: could not read block schedule JSON: {exc}", file=sys.stderr)
            return 1
        committed_stats = validate_schedule(weeks, committed, args.focus_days)
        if committed != generated:
            print(
                f"ERROR: {schedule_path.name} is out of date with content; "
                "run python scripts/build_block_schedule.py --write "
                f"--focus-days {args.focus_days}",
                file=sys.stderr,
            )
            return 1
        print(summary_line(committed_stats, args.focus_days))
        return 0
    except (AssertionError, ValueError, RuntimeError, OSError, json.JSONDecodeError) as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
