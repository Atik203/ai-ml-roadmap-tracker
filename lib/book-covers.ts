// Static allow-list of book cover thumbnails verified to exist on Open Library.
//
// Source: Open Library Covers API (https://openlibrary.org/dev/docs/api/covers),
// a project of the Internet Archive. Covers are hotlinked at runtime — no
// third-party artwork, image files, or PDFs are stored in this repository.
// Cover art and book metadata remain the property of their respective
// publishers and authors.
//
// Only ISBNs that returned HTTP 200 from
// `https://covers.openlibrary.org/b/isbn/<isbn>-M.jpg?default=false` are listed
// (verified 2026-12-20). Keys are normalized ISBN digits (no hyphens/spaces) so
// lookups match regardless of how content/books.json formats an ISBN. Any
// missing or unlisted ISBN returns null and the UI falls back to a local
// monogram in components/BookCover.tsx.

export const BOOK_COVERS: Record<string, string> = {
  "9781098151249":
    "https://covers.openlibrary.org/b/isbn/9781098151249-M.jpg?default=false",
  "9781098102937":
    "https://covers.openlibrary.org/b/isbn/9781098102937-M.jpg?default=false",
  "9781492072942":
    "https://covers.openlibrary.org/b/isbn/9781492072942-M.jpg?default=false",
  "9781633437166":
    "https://covers.openlibrary.org/b/isbn/9781633437166-M.jpg?default=false",
  "9781098166304":
    "https://covers.openlibrary.org/b/isbn/9781098166304-M.jpg?default=false",
  "9781098150969":
    "https://covers.openlibrary.org/b/isbn/9781098150969-M.jpg?default=false",
  "9781680502398":
    "https://covers.openlibrary.org/b/isbn/9781680502398-M.jpg?default=false",
  "9781098175511":
    "https://covers.openlibrary.org/b/isbn/9781098175511-M.jpg?default=false",
  "9781492056355":
    "https://covers.openlibrary.org/b/isbn/9781492056355-M.jpg?default=false",
};

/** Normalize an ISBN to its digits-only key. */
function normalizeIsbn(isbn: string): string {
  return isbn.replace(/[^0-9Xx]/g, "").toUpperCase();
}

/**
 * Return the verified Open Library cover URL for an ISBN, or null when the
 * ISBN is missing or has no verified cover (callers show the local fallback).
 */
export function getBookCoverUrl(isbn?: string | null): string | null {
  if (!isbn) return null;
  const key = normalizeIsbn(isbn);
  if (!key) return null;
  return BOOK_COVERS[key] ?? null;
}
