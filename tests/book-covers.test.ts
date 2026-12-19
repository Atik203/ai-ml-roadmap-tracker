import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { BOOK_COVERS, getBookCoverUrl } from "../lib/book-covers";

const ROOT = process.cwd();

// Frozen list of ISBNs verified (2026-12-20) to return HTTP 200 from
// https://covers.openlibrary.org/b/isbn/<isbn>-M.jpg?default=false.
// These tests stay offline: update this list only after re-verifying live.
const VERIFIED_ISBNS = [
  "9781098151249", // beck — Tidy First?
  "9781098102937", // nield — Essential Math for Data Science
  "9781492072942", // bruce — Practical Statistics for Data Scientists
  "9781633437166", // raschka — Build a Large Language Model (From Scratch)
  "9781098166304", // ai-engineering — AI Engineering
  "9781098150969", // hands-on-llms — Hands-On Large Language Models
  "9781680502398", // release-it — Release It!
  "9781098175511", // fundamentals-software-architecture — Fundamentals of Software Architecture
  "9781492056355", // fluent-python-2e-ramalho — Fluent Python
];

// ISBNs present in content/books.json whose cover lookup returned HTTP 404.
const KNOWN_MISSING_ISBNS = [
  "9798341607989", // geron
  "9798341660724", // evals-ai-engineers
  "9798341662698", // illustrated-guide-agents
  "9781492045113", // building-ml-apps
  "9781098119065", // ddia
  "9781633434677", // building-reasoning-model
];

type BookRow = { slug: string; isbn?: string | null };

function loadBooks(): BookRow[] {
  return JSON.parse(
    fs.readFileSync(path.join(ROOT, "content", "books.json"), "utf-8"),
  ) as BookRow[];
}

function digits(isbn: string): string {
  return isbn.replace(/[^0-9Xx]/g, "").toUpperCase();
}

test("BOOK_COVERS keys match the frozen verified allow-list and are well-formed", () => {
  assert.deepEqual(Object.keys(BOOK_COVERS).sort(), [...VERIFIED_ISBNS].sort());

  for (const [isbn, url] of Object.entries(BOOK_COVERS)) {
    assert.match(isbn, /^\d{10,13}$/, `key ${isbn} should be 10-13 digits`);
    assert.ok(
      url.startsWith("https://covers.openlibrary.org/b/isbn/"),
      `value for ${isbn} should point at Open Library covers`,
    );
    assert.equal(
      url,
      `https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg?default=false`,
    );
  }
});

test("getBookCoverUrl returns a cover URL for every verified ISBN", () => {
  const books = loadBooks();

  for (const isbn of VERIFIED_ISBNS) {
    const url = getBookCoverUrl(isbn);
    assert.ok(url, `expected a cover URL for verified ISBN ${isbn}`);
    assert.ok(url.endsWith("-M.jpg?default=false"));
    assert.ok(url.startsWith("https://covers.openlibrary.org/b/isbn/"));
  }

  // ISBNs as formatted in content/books.json (hyphenated or plain) resolve too.
  for (const book of books) {
    if (!book.isbn) continue;
    const key = digits(book.isbn);
    const url = getBookCoverUrl(book.isbn);
    if (VERIFIED_ISBNS.includes(key)) {
      assert.ok(url, `${book.slug} (${book.isbn}) should resolve to a cover URL`);
      assert.ok(url.endsWith("-M.jpg?default=false"));
    } else {
      assert.equal(url, null, `${book.slug} (${book.isbn}) has no verified cover`);
    }
  }
});

test("getBookCoverUrl returns null for unknown, missing, or unverified ISBNs", () => {
  for (const isbn of KNOWN_MISSING_ISBNS) {
    assert.equal(getBookCoverUrl(isbn), null);
  }
  // Hyphenated form of an unverified ISBN from content/books.json.
  assert.equal(getBookCoverUrl("979-8-341-60798-9"), null);
  assert.equal(getBookCoverUrl("0000000000000"), null);
  assert.equal(getBookCoverUrl("not-an-isbn"), null);
  assert.equal(getBookCoverUrl(""), null);
  assert.equal(getBookCoverUrl(undefined), null);
  assert.equal(getBookCoverUrl(null), null);
});

test("every allow-listed cover ISBN comes from content/books.json", () => {
  const known = new Set(
    loadBooks()
      .map((b) => (b.isbn ? digits(b.isbn) : ""))
      .filter(Boolean),
  );
  for (const isbn of Object.keys(BOOK_COVERS)) {
    assert.ok(known.has(isbn), `allow-list entry ${isbn} is not in content/books.json`);
  }
});
