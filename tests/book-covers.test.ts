import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { BOOK_COVERS, getBookCoverUrl } from "../lib/book-covers";

const ROOT = process.cwd();

type BookRow = { slug: string; title: string };

function loadBooks(): BookRow[] {
  return JSON.parse(
    fs.readFileSync(path.join(ROOT, "content", "books.json"), "utf-8"),
  ) as BookRow[];
}

// Frozen list of cover URLs verified (2026-12-20) to return HTTP 200 with image
// bytes. Tests stay offline: update this list only after re-verifying live.
const VERIFIED_SLUGS = [
  "geron",
  "beck",
  "nield",
  "bruce",
  "raschka",
  "ai-engineering",
  "evals-ai-engineers",
  "hands-on-llms",
  "illustrated-guide-agents",
  "building-ml-apps",
  "ddia",
  "release-it",
  "fundamentals-software-architecture",
  "ml-system-design-interview",
  "system-design-interview",
  "building-reasoning-model",
  "designing-machine-learning-systems",
  "staff-engineers-path",
  "fluent-python-2e-ramalho",
  "database-internals",
  "domain-specific-slms",
  "cambridge-ielts-21-academic",
  "official-cambridge-guide-to-ielts",
  "ielts-advantage-writing-skills",
  "ielts-advantage-speaking-listening",
  "mathematics-for-machine-learning",
  "operating-systems-three-easy-pieces",
  "dive-into-deep-learning",
  "understanding-deep-learning",
  "software-engineering-at-google",
  "think-stats",
  "statistical-learning-python",
  "speech-and-language-processing",
  "architecture-patterns-python",
  "llm-engineers-handbook",
  "site-reliability-engineering",
  "observability-engineering",
  "cuda-for-llms",
  "ai-systems-performance-engineering",
  "acing-system-design-interview",
];

test("BOOK_COVERS maps exactly the frozen verified slugs with https URLs", () => {
  assert.deepEqual(Object.keys(BOOK_COVERS).sort(), [...VERIFIED_SLUGS].sort());

  for (const [slug, url] of Object.entries(BOOK_COVERS)) {
    assert.match(slug, /^[a-z0-9-]+$/, `slug ${slug} should be lowercase and safe`);
    assert.ok(url.startsWith("https://"), `cover URL for ${slug} must use https`);
    assert.ok(url.length > 20, `cover URL for ${slug} looks too short`);
  }
});

test("every book in content/books.json has a resolved cover URL", () => {
  const books = loadBooks();
  assert.equal(books.length, 40);

  for (const book of books) {
    const url = getBookCoverUrl(book.slug);
    assert.ok(url, `expected a cover URL for ${book.slug}`);
    assert.equal(url, BOOK_COVERS[book.slug]);
  }

  assert.deepEqual(
    Object.keys(BOOK_COVERS).sort(),
    books.map((b) => b.slug).sort(),
    "cover map should match the content slugs with no extras or gaps",
  );
});

test("getBookCoverUrl returns null for unknown, missing, or prototype keys", () => {
  for (const input of [
    "",
    undefined,
    null,
    "not-a-book",
    "__proto__",
    "constructor",
    "toString",
  ]) {
    assert.equal(getBookCoverUrl(input), null);
  }
});
