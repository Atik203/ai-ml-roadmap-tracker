/**
 * Calendar helpers that stay in the learner's local calendar.
 *
 * Study dates are calendar days (YYYY-MM-DD), not instants. Doing arithmetic
 * in UTC on the parsed parts avoids DST off-by-one bugs, and formatting from
 * local getters avoids the classic `toISOString()` UTC-day shift.
 */
export function localDateStr(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function parseYmd(s: string): { y: number; m: number; d: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;
  const check = new Date(Date.UTC(y, m - 1, d));
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) {
    return null;
  }
  return { y, m, d };
}

export function addDaysStr(ymd: string, days: number): string {
  const p = parseYmd(ymd);
  if (!p) return ymd;
  const d = new Date(Date.UTC(p.y, p.m - 1, p.d + days));
  return d.toISOString().slice(0, 10);
}

/** One-based weekday of a date, Monday = 1 … Sunday = 7. */
export function weekdayOfYmd(ymd: string): number {
  const p = parseYmd(ymd);
  if (!p) return 1;
  const day = new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay(); // 0 = Sunday
  return ((day + 6) % 7) + 1;
}

/** Monday of the calendar week containing `ymd`. */
export function mondayOfYmd(ymd: string): string {
  return addDaysStr(ymd, -(weekdayOfYmd(ymd) - 1));
}

/** Start of the study week containing `ymd`, which may begin on any weekday. */
export function weekStartOfYmd(ymd: string, weekStart: number): string {
  const offset = (weekdayOfYmd(ymd) - weekStart + 7) % 7;
  return addDaysStr(ymd, -offset);
}

/** Whole calendar days from `startYmd` to `endYmd` (negative if end is earlier). */
export function dayDiffISO(startYmd: string, endYmd: string = localDateStr()): number {
  const a = parseYmd(startYmd);
  const b = parseYmd(endYmd);
  if (!a || !b) return 0;
  return Math.round(
    (Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d)) / 86_400_000,
  );
}

export function ymdToLocalDate(ymd: string): Date | null {
  const p = parseYmd(ymd);
  if (!p) return null;
  return new Date(p.y, p.m - 1, p.d);
}

export function formatPrettyDate(ymd: string): string {
  const d = ymdToLocalDate(ymd);
  if (!d) return ymd;
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatShortDate(ymd: string): string {
  const d = ymdToLocalDate(ymd);
  if (!d) return ymd;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/** "3:07" or "1h 07m" style duration from seconds. */
export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h > 0) return `${h}h ${String(m).padStart(2, "0")}m`;
  const sec = s % 60;
  return m > 0 ? `${m}m` : `${sec}s`;
}
