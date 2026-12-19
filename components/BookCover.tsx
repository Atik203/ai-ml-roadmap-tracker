"use client";

import { useState } from "react";

type BookCoverProps = {
  title: string;
  author: string;
  coverUrl?: string | null;
  category?: string;
};

const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "for",
  "in",
  "into",
  "of",
  "on",
  "the",
  "to",
  "with",
]);

/** Up to two initials from the title, e.g. "Hands-On Machine Learning" -> "HM". */
function titleInitials(title: string): string {
  const words = title
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
  const significant = words.filter((w) => !STOP_WORDS.has(w.toLowerCase()));
  const source = significant.length > 0 ? significant : words;
  if (source.length === 0) return "?";
  if (source.length === 1) return source[0].slice(0, 2).toUpperCase();
  return `${source[0][0]}${source[1][0]}`.toUpperCase();
}

/**
 * Decorative 2:3 cover thumbnail for a book row. Shows the verified hotlinked
 * cover when available and falls back to a local monogram when the slug is
 * unlisted, the image fails to load, or the user is offline. The adjacent
 * title/author text already names the book, so the whole wrapper is
 * aria-hidden and the image uses an empty alt.
 */
export default function BookCover({ title, coverUrl, category }: BookCoverProps) {
  const [broken, setBroken] = useState(false);

  return (
    <div
      className="book-cover relative aspect-[2/3] w-14 shrink-0 overflow-hidden rounded-[4px] border border-line bg-surface-2 sm:w-16"
      data-category={category}
      aria-hidden="true"
    >
      {coverUrl && !broken ? (
        // eslint-disable-next-line @next/next/no-img-element -- remote covers are hotlinked; next/image is not used
        <img
          src={coverUrl}
          alt=""
          loading="lazy"
          decoding="async"
          width={128}
          height={192}
          referrerPolicy="no-referrer"
          className="size-full object-cover"
          onError={() => setBroken(true)}
        />
      ) : (
        <span className="flex size-full items-center justify-center bg-surface-2 text-xs font-semibold tracking-wide text-ink-3 select-none">
          {titleInitials(title)}
        </span>
      )}
    </div>
  );
}
