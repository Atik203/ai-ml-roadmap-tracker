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

/**
 * Split an ordered list into at most `groups` adjacent non-empty chunks whose
 * weights are as balanced as possible (minimising the heaviest chunk). Used to
 * spread a week's extra reading chapters across that week's study days.
 */
export function splitContiguousByWeight<T>(
  items: T[],
  weight: (item: T) => number,
  groups: number,
): T[][] {
  const n = items.length;
  if (n === 0) return [];
  const g = Math.max(1, Math.min(groups, n));
  const prefix = [0];
  for (const item of items) prefix.push(prefix[prefix.length - 1] + Math.max(0, weight(item)));
  const dp: number[][] = Array.from({ length: g + 1 }, () => new Array<number>(n + 1).fill(Infinity));
  const cut: number[][] = Array.from({ length: g + 1 }, () => new Array<number>(n + 1).fill(0));
  dp[0][0] = 0;
  for (let k = 1; k <= g; k++) {
    for (let i = k; i <= n; i++) {
      for (let j = k - 1; j < i; j++) {
        const cost = Math.max(dp[k - 1][j], prefix[i] - prefix[j]);
        if (cost < dp[k][i]) {
          dp[k][i] = cost;
          cut[k][i] = j;
        }
      }
    }
  }
  const chunks: T[][] = [];
  let i = n;
  for (let k = g; k >= 1; k--) {
    const j = cut[k][i];
    chunks.push(items.slice(j, i));
    i = j;
  }
  return chunks.reverse();
}
