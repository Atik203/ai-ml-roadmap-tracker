// Static allow-list of verified book cover thumbnails keyed by book slug.
//
// Covers are hotlinked at runtime — no third-party artwork, image files or PDFs
// are stored in this repository. Sources: Open Library Covers API (Internet
// Archive), O'Reilly Media cover service, Manning Publications, Cambridge
// University Press, Google Books, and publisher/author sites. Cover art and
// book metadata remain the property of their respective publishers and authors.
//
// Every URL below returned HTTP 200 with image bytes when verified 2026-12-20.
// O'Reilly covers use the plain `/296w/` JPEG path (the `?format=webp` variant
// is served with a WebP body and a misleading image/jpeg header). Any slug that
// is unlisted or whose image fails to load falls back to the local monogram in
// components/BookCover.tsx.

const OL = (kind: "isbn" | "id", value: string) =>
  `https://covers.openlibrary.org/b/${kind}/${value}-M.jpg?default=false`;

export const BOOK_COVERS: Record<string, string> = {
  // Month 1–2 · foundations, ML and deep learning
  geron: "https://www.oreilly.com/covers/urn:orm:book:9798341607972/296w/",
  beck: OL("isbn", "9781098151249"),
  nield: OL("isbn", "9781098102937"),
  bruce: OL("isbn", "9781492072942"),
  raschka: OL("isbn", "9781633437166"),
  "ai-engineering": OL("isbn", "9781098166304"),
  "evals-ai-engineers": "https://www.oreilly.com/covers/urn:orm:book:9798341660717/296w/",
  "hands-on-llms": OL("isbn", "9781098150969"),
  "illustrated-guide-agents":
    "https://www.oreilly.com/covers/urn:orm:book:9798341662681/296w/",
  "building-ml-apps": "https://www.oreilly.com/covers/urn:orm:book:9781492045106/296w/",
  ddia: "https://www.oreilly.com/covers/urn:orm:book:9781098119058/296w/",
  "release-it": OL("isbn", "9781680502398"),
  "fundamentals-software-architecture": OL("isbn", "9781098175511"),
  // System design / interview / architecture
  "ml-system-design-interview":
    "https://bd-live-21.slatic.net/kf/S4fd935610db7482ca43e3f02fd844d95V.jpg",
  "system-design-interview":
    "https://m.media-amazon.com/images/S/compressed.photo.goodreads.com/books/1592265780i/54109255.jpg",
  "building-reasoning-model":
    "https://images.manning.com/360/480/resize/book/1/b918613-9a87-44e7-92d8-a16fad2f571e/Raschka2-HI.png",
  "designing-machine-learning-systems":
    "https://www.oreilly.com/covers/urn:orm:book:9781098107956/296w/",
  "staff-engineers-path":
    "https://www.oreilly.com/covers/urn:orm:book:9781098118723/296w/",
  "fluent-python-2e-ramalho": OL("isbn", "9781492056355"),
  "database-internals": "https://www.oreilly.com/covers/urn:orm:book:9781492040330/296w/",
  "domain-specific-slms":
    "https://images.manning.com/360/480/resize/book/6/d27ca06-ae7d-4260-b021-c8c5e7ecb315/Iozzia-HI.png",
  // IELTS
  "cambridge-ielts-21-academic":
    "https://assets.cambridge.org/97810098/26723/large_cover/9781009826723i.jpg",
  "official-cambridge-guide-to-ielts": OL("id", "10247579"),
  "ielts-advantage-writing-skills": OL("id", "7777032"),
  "ielts-advantage-speaking-listening": OL("id", "7620263"),
  // Free / reference shelf
  "mathematics-for-machine-learning":
    "https://mml-book.github.io/static/images/mml-book-cover.jpg",
  "operating-systems-three-easy-pieces": OL("isbn", "9781985086593"),
  "dive-into-deep-learning":
    "https://www.d2l.ai/static/landing/cover-second-edition.jpg",
  "understanding-deep-learning": OL("id", "15275026"),
  "software-engineering-at-google": OL("id", "10450993"),
  "think-stats": "https://greenteapress.com/thinkstats2/thinkstats2cover.jpg",
  "statistical-learning-python":
    "https://images.squarespace-cdn.com/content/v1/5ff2adbe3fe4fe33db902812/8b373fbe-d1b4-4351-b803-0d3cd5bba1b0/ISLP_cover.png?format=300w",
  "speech-and-language-processing": OL("id", "85431"),
  "architecture-patterns-python": OL("id", "12423995"),
  "llm-engineers-handbook":
    "https://books.google.com/books/content?vid=ISBN9781836200079&printsec=frontcover&img=1&zoom=1",
  "site-reliability-engineering": OL("isbn", "9781491929124"),
  "observability-engineering": OL("id", "12736555"),
  "cuda-for-llms":
    "https://images.manning.com/360/480/resize/book/7/17fff30-1f7d-478b-8956-4886364859c3/DOTD_arledge.png",
  "ai-systems-performance-engineering": OL("id", "15152287"),
  "acing-system-design-interview": OL("id", "15169429"),
};

/**
 * Return the verified cover URL for a book slug, or null when the slug is
 * missing or unlisted (callers show the local monogram fallback).
 */
export function getBookCoverUrl(slug?: string | null): string | null {
  if (!slug || !Object.prototype.hasOwnProperty.call(BOOK_COVERS, slug)) return null;
  return BOOK_COVERS[slug];
}
