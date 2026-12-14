"""Merge verified book page ranges from content/books.json into week task bookRefs.

Idempotent: fills pagePrinted/pagePdf/note for any task whose bookRef slug
(after alias canonicalisation) exists in books.json and whose chapter is known.
Refs to books not in books.json (e.g. Fluent Python) are left untouched.
Run from repo root:  python scripts/merge_book_pages.py
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ALIASES = {"hands-on-machine-learning-geron-2025": "geron"}

books = {b["slug"]: b for b in json.load(open(ROOT / "content/books.json", encoding="utf-8"))}
chapters = {
    slug: {c["number"]: c for c in b.get("chapters", [])} for slug, b in books.items()
}


def fix(task):
    ref = task.get("bookRef")
    if not ref:
        return 0
    slug = ALIASES.get(ref.get("bookSlug"), ref.get("bookSlug"))
    ch = chapters.get(slug, {}).get(ref.get("chapter"))
    if not ch:
        return 0
    ref["bookSlug"] = slug
    ref["pagePrinted"] = f"pp. {ch['printedPageStart']}–{ch['printedPageEnd']}"
    ref["pagePdf"] = f"pp. {ch['pdfPageStart']}–{ch['pdfPageEnd']}"
    ref["note"] = (
        f"Verified vs purchased copy ({books[slug]['editionFound']}); "
        f"printed = PDF − {books[slug]['pdfPageOffset']}"
    )
    return 1


def walk(node):
    n = 0
    if isinstance(node, dict):
        if "type" in node and "title" in node:
            n += fix(node)
        for v in node.values():
            n += walk(v)
    elif isinstance(node, list):
        for v in node:
            n += walk(v)
    return n


total = 0
for path in sorted((ROOT / "content").glob("month-*/week-*.json")):
    data = json.load(open(path, encoding="utf-8"))
    n = walk(data)
    if n:
        json.dump(data, open(path, "w", encoding="utf-8"), indent=2, ensure_ascii=False)
        print(f"{path.relative_to(ROOT)}: merged {n} bookRefs")
        total += n
print(f"total merged: {total}")
