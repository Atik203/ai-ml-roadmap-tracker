"""Merge a books-additions JSON file into content/books.json (by slug).

Usage: python scripts/merge_books_additions.py <additions.json> [more.json ...]
Entries replace any existing entry with the same slug, else append.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
books_path = ROOT / "content/books.json"
books = {b["slug"]: b for b in json.load(open(books_path, encoding="utf-8"))}

for arg in sys.argv[1:]:
    additions = json.load(open(arg, encoding="utf-8"))
    for entry in additions:
        books[entry["slug"]] = entry
        print(f"merged {entry['slug']}: {len(entry.get('chapters', []))} chapters")

ordered = sorted(books.values(), key=lambda b: (b.get("buyMonth", 99), b["slug"]))
json.dump(ordered, open(books_path, "w", encoding="utf-8"), indent=2, ensure_ascii=False)
print(f"books.json now has {len(ordered)} books")
