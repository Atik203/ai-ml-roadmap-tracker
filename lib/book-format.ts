/** Pure formatting helpers shared by server pages and book UI. */

export type PageFields = {
  printedPageStart?: number | null;
  printedPageEnd?: number | null;
  pdfPageStart?: number | null;
  pdfPageEnd?: number | null;
};

/** "109–146" (or "109" when single page, null when unknown). */
export function formatPageRange(
  start?: number | null,
  end?: number | null,
): string | null {
  if (start == null) return null;
  if (end == null || end === start) return String(start);
  return `${start}–${end}`;
}

export function printedPages(c: PageFields): string | null {
  return formatPageRange(c.printedPageStart, c.printedPageEnd);
}

export function pdfPages(c: PageFields): string | null {
  return formatPageRange(c.pdfPageStart, c.pdfPageEnd);
}

/** Number of printed pages, falling back to PDF pages; used for reading pace. */
export function chapterPageCount(c: PageFields): number {
  if (c.printedPageStart != null && c.printedPageEnd != null) {
    return Math.max(0, c.printedPageEnd - c.printedPageStart + 1);
  }
  if (c.pdfPageStart != null && c.pdfPageEnd != null) {
    return Math.max(0, c.pdfPageEnd - c.pdfPageStart + 1);
  }
  return 0;
}

/** Short display title: the part before the subtitle colon. */
export function shortBookTitle(title: string): string {
  const head = title.split(":")[0]?.trim();
  return head || title.trim();
}

/**
 * Expand a task bookRef chapter value into chapter keys. Handles numbers,
 * appendix letters (A, B, ...) and ranges such as "1-2" or "3-4".
 */
export function expandChapterRef(value: string | number): string[] {
  const s = String(value).trim();
  if (s.includes("-")) {
    const [a, b] = s.split("-", 2);
    if (/^\d+$/.test(a) && /^\d+$/.test(b) && Number(a) <= Number(b)) {
      const out: string[] = [];
      for (let n = Number(a); n <= Number(b); n++) out.push(String(n));
      return out;
    }
  }
  return [s];
}
