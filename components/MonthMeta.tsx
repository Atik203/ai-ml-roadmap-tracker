import Link from "next/link";

/**
 * Compact, derived month metadata for the curriculum map headers.
 * Intentionally local (not in lib/terminology.ts): explains why each month
 * follows the previous one without touching content JSON.
 */
export const MONTH_DEPENDENCIES: Record<number, string> = {
  1: "Entry point: fixes the baseline and capstone brief that every later month extends.",
  2: "M1's baseline model becomes the component you train, checkpoint and make reproducible.",
  3: "M2's training loops are the substrate for attention, transformer blocks and a small GPT.",
  4: "M3's from-scratch model becomes a measured RAG slice with citations and abstention.",
  5: "M4's retrieval and eval gates become a bounded agent with typed tools and an approval gate.",
  6: "M5's agent trajectories need honest measurement before they can be trusted or shipped.",
  7: "M6's evaluation gates become deployment gates: SLOs, canary rollout and tested rollback.",
  8: "M7's deployed service is the subject of the case study, postmortem and interview stories.",
};

const MAX_VISIBLE_BOOKS = 4;

export type MonthMilestone = { weeks: string; deliverable: string };
export type MonthBrief = { id: string; title: string };
export type MonthBook = { title: string; category?: string };

/** Prefix non-tech titles so IELTS and reference books read at a glance. */
export function bookDisplayTitle(book: MonthBook): string {
  const category = book.category ?? "tech";
  if (category === "tech") return book.title;
  const label =
    category === "ielts"
      ? "IELTS"
      : category === "reference"
        ? "Reference"
        : `${category.charAt(0).toUpperCase()}${category.slice(1)}`;
  return `[${label}] ${book.title}`;
}

const LINK_CLASS =
  "inline-flex min-h-11 w-full min-w-0 items-center rounded-md text-accent hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none";

export default function MonthMeta({
  month,
  milestone,
  brief,
  books,
}: {
  month: number;
  milestone: MonthMilestone | null;
  brief: MonthBrief | null;
  books: MonthBook[];
}) {
  const dependency = MONTH_DEPENDENCIES[month];
  const visibleBooks = books.slice(0, MAX_VISIBLE_BOOKS);
  const moreBooks = books.length - visibleBooks.length;
  const allBookTitles = books.map(bookDisplayTitle);

  return (
    <div data-month-meta={month} className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
      {milestone ? (
        <Link href="/projects#tier1-capstone" title={milestone.deliverable} className={LINK_CLASS}>
          <span className="line-clamp-2 min-w-0 leading-relaxed print:line-clamp-none">
            <span className="font-semibold text-ink-2">
              Capstone milestone{milestone.weeks ? ` · ${milestone.weeks}` : ""}:
            </span>{" "}
            {milestone.deliverable}
          </span>
        </Link>
      ) : null}

      {brief ? (
        <Link
          href={`/projects#${brief.id}`}
          title={`Monthly Tier 2 brief · ${brief.title}`}
          className={LINK_CLASS}
        >
          <span className="line-clamp-2 min-w-0 leading-relaxed print:line-clamp-none">
            <span className="font-semibold text-ink-2">Monthly Tier 2 brief · </span>
            {brief.title}
          </span>
        </Link>
      ) : null}

      <Link
        href="/#books"
        title={
          allBookTitles.length > 0
            ? `Books this month (${books.length}): ${allBookTitles.join("; ")}`
            : "Books this month: none planned"
        }
        className={LINK_CLASS}
      >
        <span className="line-clamp-2 min-w-0 leading-relaxed print:line-clamp-none">
          <span className="font-semibold text-ink-2">Books this month ({books.length}): </span>
          {visibleBooks.length > 0
            ? visibleBooks.map(bookDisplayTitle).join(" · ")
            : "none planned"}
          {moreBooks > 0 ? ` · +${moreBooks} more` : ""}
        </span>
      </Link>

      {dependency ? (
        <p className="min-w-0 self-center leading-relaxed text-ink-3">
          <span className="font-semibold text-ink-2">
            {month === 1 ? "Why start here:" : `Why it follows M${month - 1}:`}
          </span>{" "}
          {dependency}
        </p>
      ) : null}
    </div>
  );
}
