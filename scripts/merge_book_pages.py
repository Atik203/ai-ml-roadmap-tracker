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
    book_chapters = chapters.get(slug, {})
    raw = ref.get("chapter")
    # Support combined ranges like "1-2" / "3-4" as well as single chapters (int or "A").
    if isinstance(raw, str) and "-" in raw and raw[0].isdigit():
        lo_s, hi_s = raw.split("-", 1)
        lo = book_chapters.get(int(lo_s))
        hi = book_chapters.get(int(hi_s))
        if not lo or not hi:
            return 0
        printed_start, printed_end = lo["printedPageStart"], hi["printedPageEnd"]
        pdf_start, pdf_end = lo["pdfPageStart"], hi["pdfPageEnd"]
    else:
        ch = book_chapters.get(raw)
        if not ch:
            return 0
        printed_start, printed_end = ch["printedPageStart"], ch["printedPageEnd"]
        pdf_start, pdf_end = ch["pdfPageStart"], ch["pdfPageEnd"]
    if printed_start is None and pdf_start is None:
        return 0  # catalogue-only stub (no indexed pages) — leave ref untouched
    ref["bookSlug"] = slug
    ref["pagePrinted"] = f"pp. {printed_start}–{printed_end}" if printed_start is not None else None
    ref["pagePdf"] = f"pp. {pdf_start}–{pdf_end}" if pdf_start is not None else None
    offset = books[slug].get("pdfPageOffset")
    if offset is None and printed_start is None:
        ref["note"] = (
            f"Verified vs purchased copy ({books[slug]['editionFound']}); "
            "PDF pages operative (this PDF has no printed folios)"
        )
    elif offset is None:
        ref["note"] = (
            f"Verified vs purchased copy ({books[slug]['editionFound']}); "
            "printed/PDF mapping varies by chapter in this PDF (see docs/books index)"
        )
    else:
        ref["note"] = (
            f"Verified vs purchased copy ({books[slug]['editionFound']}); "
            f"printed = PDF − {offset}"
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
