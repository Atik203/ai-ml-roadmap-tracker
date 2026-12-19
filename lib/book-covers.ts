// Static allow-list of verified book cover thumbnails keyed by book slug.
//
// Covers are hotlinked at runtime — no third-party artwork, image files or PDFs
// are stored in this repository. Sources: Open Library Covers API (Internet
// Archive), O'Reilly Media cover service, Manning Publications, Cambridge
// University Press, Google Books, Lulu, Amazon, and publisher/author sites.
// Cover art and book metadata remain the property of their respective
// publishers and authors.
//
// Every URL below returned HTTP 200 with image bytes when verified 2026-12-20.
// O'Reilly covers use the plain `/296w/` JPEG path (the `?format=webp` variant
// is served with a WebP body and a misleading image/jpeg header). Any slug that
// is unlisted or whose image fails to load falls back to the local monogram in
// components/BookCover.tsx.

const OL = (kind: "isbn" | "id", value: string) =>
  `https://covers.openlibrary.org/b/${kind}/${value}-L.jpg?default=false`;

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
    "https://m.media-amazon.com/images/I/71ZPgUTDn6L._AC_UF1000,1000_QL80_.jpg",
  "operating-systems-three-easy-pieces":
    "https://assets.lulu.com/cover_thumbs/1/5/15gjeeky-front-shortedge-384.jpg",
  "dive-into-deep-learning":
    "https://assets.cambridge.org/97810093/89433/large_cover/9781009389433i.jpg",
  "understanding-deep-learning":
    "https://udlbook.github.io/udlbook/assets/book_cover-B3FyEkB6.jpg",
  "software-engineering-at-google": "https://abseil.io/img/swe_at_google.2.cover.jpg",
  "think-stats": "https://greenteapress.com/thinkstats2/thinkstats2cover.jpg",
  "statistical-learning-python":
    "https://m.media-amazon.com/images/S/compressed.photo.goodreads.com/books/1687777554i/178815107.jpg",
  "speech-and-language-processing":
    "https://m.media-amazon.com/images/S/compressed.photo.goodreads.com/books/1372043104i/908048.jpg",
  "architecture-patterns-python":
    "https://www.oreilly.com/covers/urn:orm:book:9781492052197/296w/",
  "llm-engineers-handbook":
    "https://www.oreilly.com/covers/urn:orm:book:9781836200079/296w/",
  "site-reliability-engineering":
    "https://www.oreilly.com/covers/urn:orm:book:9798341607675/296w/",
  "observability-engineering":
    "https://www.oreilly.com/covers/urn:orm:book:9781492076438/296w/",
  "cuda-for-llms":
    "https://images.manning.com/360/480/resize/book/d/15cd976-7042-4d0a-b8e5-8b9a0f5589d0/Arledge-HI.png",
  "ai-systems-performance-engineering":
    "https://www.oreilly.com/covers/urn:orm:book:9798341627772/296w/",
  "acing-system-design-interview":
    "https://images.manning.com/360/480/resize/book/3/72243dc-baff-4471-8804-2e7e0c237c13/Tan2-MEAP-HI.png",
};

/**
 * Return the verified cover URL for a book slug, or null when the slug is
 * missing or unlisted (callers show the local monogram fallback).
 */
export function getBookCoverUrl(slug?: string | null): string | null {
  if (!slug || !Object.prototype.hasOwnProperty.call(BOOK_COVERS, slug)) return null;
  return BOOK_COVERS[slug];
}
