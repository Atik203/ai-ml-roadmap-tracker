"""Build content/reading-plan.json: optional cover-to-cover reading for the
first five roadmap books (the Month 1-3 books bought with the plan).

Every task's ``bookRef`` stays the syllabus source of truth. This script only
schedules the *remaining* chapters of those five books (chapters no task points
at) into the weeks that sit around the assigned chapters, so the day-by-day
plan can show a page-by-page extra reading list without touching any task,
minute, resource or week JSON.

Rules
-----
* Assigned chapters are anchors at the first week a task references them;
  anchors are made monotonic in chapter order (a later chapter never moves
  before an earlier anchor).
* Unassigned chapters before / between / after anchors keep chapter order.
* Between two anchors, extra chapters use up to ``PAGES_PER_WEEK`` pages per
  week of the gap (or share the next anchor's week when there is no gap).
* Before the first anchor / after the last anchor, a short run of weeks is
  added (one week per started ``PAGES_PER_WEEK``) so the extras stay close to
  the assigned reading instead of drifting across the whole roadmap.
* Chapters are packed into contiguous groups with balanced page counts.

Run:  python scripts/build_reading_plan.py
"""

from __future__ import annotations

import json
import math
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BOOKS_PATH = ROOT / "content" / "books.json"
OUT_PATH = ROOT / "content" / "reading-plan.json"
WEEK_GLOB = "month-*/week-*.json"

# The five books bought for Months 1-3 (docs/books/first-five-index.md).
TARGET_BOOKS = ["geron", "beck", "nield", "raschka", "bruce"]

# Weekly page ceiling for the short before/after runs of extra reading.
PAGES_PER_WEEK = 60
LAST_WEEK = 32


def expand_chapter_ref(ref: object) -> list[str]:
    """Expand a task bookRef chapter (``5``, ``"A"``, ``"1-2"``) to keys."""
    s = str(ref).strip()
    if "-" in s:
        a, b = s.split("-", 1)
        if a.isdigit() and b.isdigit() and int(a) <= int(b):
            return [str(n) for n in range(int(a), int(b) + 1)]
    return [s]


def chapter_pages(chapter: dict) -> int:
    """Printed pages when present, otherwise PDF pages (never invented)."""
    a, z = chapter.get("printedPageStart"), chapter.get("printedPageEnd")
    if isinstance(a, int) and isinstance(z, int) and z >= a:
        return z - a + 1
    a, z = chapter.get("pdfPageStart"), chapter.get("pdfPageEnd")
    if isinstance(a, int) and isinstance(z, int) and z >= a:
        return z - a + 1
    return 0


def load_core() -> tuple[dict[str, dict[str, list[int]]], dict[str, set[str]]]:
    """slug -> chapter -> sorted weeks referenced by tasks (plus all refs)."""
    weeks: dict[str, dict[str, list[int]]] = defaultdict(lambda: defaultdict(list))
    for path in sorted(ROOT.glob(f"content/{WEEK_GLOB}")):
        data = json.loads(path.read_text(encoding="utf-8"))
        for task in data["tasks"]:
            ref = task.get("bookRef")
            if not ref:
                continue
            slug = ref["bookSlug"]
            for key in expand_chapter_ref(ref["chapter"]):
                if data["week"] not in weeks[slug][key]:
                    weeks[slug][key].append(data["week"])
    for slug in weeks:
        for key in weeks[slug]:
            weeks[slug][key].sort()
    return weeks, {}


def split_balanced(items: list[str], groups: int, pages: dict[str, int]) -> list[list[str]]:
    """Split ``items`` (order kept) into ``groups`` non-empty contiguous chunks
    that minimise the largest chunk's page count."""
    n = len(items)
    if n == 0:
        return []
    groups = max(1, min(groups, n))
    weights = [pages[k] for k in items]
    prefix = [0]
    for w in weights:
        prefix.append(prefix[-1] + w)
    inf = 10**9
    # dp[g][i]: best max-chunk page count splitting first i items into g groups
    dp = [[inf] * (n + 1) for _ in range(groups + 1)]
    cut = [[0] * (n + 1) for _ in range(groups + 1)]
    dp[0][0] = 0
    for g in range(1, groups + 1):
        for i in range(g, n + 1):
            for j in range(g - 1, i):
                cost = max(dp[g - 1][j], prefix[i] - prefix[j])
                if cost < dp[g][i]:
                    dp[g][i] = cost
                    cut[g][i] = j
    chunks: list[list[str]] = []
    i = n
    for g in range(groups, 0, -1):
        j = cut[g][i]
        chunks.append(items[j:i])
        i = j
    chunks.reverse()
    return chunks


def pick_gap_weeks(gap: list[int], k: int) -> list[int]:
    """Pick k weeks across a gap, keeping first/last ends when k > 1."""
    if k >= len(gap):
        return gap
    if k == 1:
        return [gap[-1]]
    picked = sorted({gap[round(j * (len(gap) - 1) / (k - 1))] for j in range(k)})
    return picked or [gap[-1]]


def schedule_book(book: dict, core_weeks: dict[str, list[int]]) -> dict[int, list[tuple[str, bool]]]:
    """Return week -> [(chapter key, is_core_anchor)] for every chapter."""
    chapters = book.get("chapters") or []
    keys = [str(c["number"]) for c in chapters]
    by_key = {str(c["number"]): c for c in chapters}
    pages = {k: chapter_pages(by_key[k]) for k in keys}

    anchors: list[tuple[str, int]] = []
    prev = 0
    for key in keys:
        if key in core_weeks:
            week = max(min(core_weeks[key]), prev)
            prev = week
            anchors.append((key, week))

    buy_month = book.get("buyMonth") or 9
    buy_start = (buy_month - 1) * 4 + 1 if buy_month <= 8 else 29

    result: dict[int, list[tuple[str, bool]]] = defaultdict(list)
    for key, week in anchors:
        result[week].append((key, True))

    def put(week: int, chunks: list[list[str]]) -> None:
        for chunk in chunks:
            result[week].extend((k, False) for k in chunk)

    # Pack a run of extra chapters across the given candidate weeks.
    def spread(items: list[str], weeks: list[int], budget_weeks: int) -> None:
        if not items:
            return
        if not weeks:
            return
        total = sum(pages[k] for k in items)
        k = max(1, math.ceil(total / PAGES_PER_WEEK)) if budget_weeks is None else budget_weeks
        k = max(1, min(k, len(items), len(weeks)))
        chosen = weeks if k == len(weeks) else pick_gap_weeks(weeks, k)
        for week, chunk in zip(chosen, split_balanced(items, k, pages)):
            put(week, [chunk])

    core_set = set(core_weeks)

    if not anchors:
        # Entire book is extra reading: start at its buy month, budgeted pace.
        all_weeks = list(range(buy_start, LAST_WEEK + 1))
        spread(keys, all_weeks, None)
        return result

    # 1) Extras before the first anchor (stay close to the anchor).
    first_key, first_week = anchors[0]
    before = [k for k in keys[: keys.index(first_key)] if k not in core_set]
    if before:
        total = sum(pages[k] for k in before)
        need = max(1, math.ceil(total / PAGES_PER_WEEK))
        lowest = min(buy_start, first_week)
        avail = max(0, first_week - lowest)
        k = min(need, len(before), avail)
        if k <= 0:
            put(first_week, [before])
        else:
            spread(before, list(range(first_week - k, first_week)), k)

    # 2) Extras between consecutive anchors.
    for (ka, wa), (kb, wb) in zip(anchors, anchors[1:]):
        ia, ib = keys.index(ka), keys.index(kb)
        mid = [k for k in keys[ia + 1 : ib] if k not in core_set]
        if not mid:
            continue
        gap = list(range(wa + 1, wb))
        if gap:
            spread(mid, gap, None)
        else:
            put(wb, [mid])

    # 3) Extras after the last anchor.
    last_key, last_week = anchors[-1]
    after = [k for k in keys[keys.index(last_key) + 1 :] if k not in core_set]
    if after:
        total = sum(pages[k] for k in after)
        need = max(1, math.ceil(total / PAGES_PER_WEEK))
        avail = max(0, LAST_WEEK - last_week)
        k = min(need, len(after), avail)
        if k <= 0:
            put(last_week, [after])
        else:
            spread(after, list(range(last_week + 1, last_week + 1 + k)), k)

    return result


def build() -> dict:
    books = {b["slug"]: b for b in json.loads(BOOKS_PATH.read_text(encoding="utf-8"))}
    core_weeks, _ = load_core()

    weeks_out: dict[str, list[dict]] = defaultdict(list)
    for slug in TARGET_BOOKS:
        book = books[slug]
        chapters = book.get("chapters") or []
        if not chapters:
            raise SystemExit(f"{slug} has no chapter map in books.json")
        scheduled = schedule_book(book, core_weeks.get(slug, {}))
        # Sanity: every chapter is either an anchor (core) or an extra once.
        seen: list[str] = []
        for week in sorted(scheduled):
            for key, _is_core in scheduled[week]:
                seen.append(key)
                if not _is_core:
                    weeks_out[str(week)].append({"slug": slug, "chapters": [key]})
        if sorted(seen) != sorted(str(c["number"]) for c in chapters):
            raise SystemExit(f"{slug}: chapter coverage mismatch {sorted(seen)}")

    # Merge per slug/week into ordered chapter lists.
    merged: dict[int, dict[str, list[str]]] = defaultdict(lambda: defaultdict(list))
    for week, entries in weeks_out.items():
        for entry in entries:
            merged[int(week)][entry["slug"]].extend(entry["chapters"])

    weeks_json: dict[str, list[dict]] = {}
    for week in range(1, LAST_WEEK + 1):
        if week not in merged:
            continue
        order = {slug: i for i, slug in enumerate(TARGET_BOOKS)}
        rows = [
            {"slug": slug, "chapters": chapters}
            for slug, chapters in sorted(merged[week].items(), key=lambda kv: order[kv[0]])
        ]
        weeks_json[str(week)] = rows

    return {
        "version": 1,
        "description": (
            "Optional cover-to-cover extra reading for the five Month 1-3 books: "
            "every chapter no task references, scheduled page-by-page around the "
            "assigned chapters. Does not change tasks, minutes or progress totals."
        ),
        "books": TARGET_BOOKS,
        "weeks": weeks_json,
    }


def main() -> None:
    plan = build()
    OUT_PATH.write_text(json.dumps(plan, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    n_entries = sum(len(v) for v in plan["weeks"].values())
    n_chapters = sum(len(e["chapters"]) for v in plan["weeks"].values() for e in v)
    print(f"wrote {OUT_PATH.relative_to(ROOT)}: {len(plan['weeks'])} weeks, {n_entries} book-weeks, {n_chapters} extra chapters")


if __name__ == "__main__":
    main()
