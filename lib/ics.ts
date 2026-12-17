/** Minimal RFC 5545 helpers for the calendar export of a learner's schedule. */

export function icsEscape(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

/** Fold content lines at 75 octets (continuation lines start with a space). */
export function icsFold(line: string): string {
  if (line.length <= 75) return line;
  const parts: string[] = [];
  let rest = line;
  let first = true;
  while (rest.length > 0) {
    const limit = first ? 75 : 74;
    parts.push((first ? "" : " ") + rest.slice(0, limit));
    rest = rest.slice(limit);
    first = false;
  }
  return parts.join("\r\n");
}

export function compactYmd(ymd: string): string {
  return ymd.replace(/-/g, "");
}

export type CalendarDay = {
  week: number;
  day: number;
  /** Calendar date (yyyy-mm-dd) this study slot falls on. */
  date: string;
  theme: string;
  titles: { title: string; minutes: number }[];
};

/**
 * Build an all-day calendar for the 32-week plan. The caller supplies the
 * calendar date of every study slot (it depends on the learner's chosen
 * weekdays), so each study day is one all-day event listing its tasks.
 */
export function buildScheduleIcs(days: CalendarDay[]): string {
  const dtstamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//AI/ML Roadmap Tracker//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:AI/ML Engineer Roadmap · 32 weeks",
  ];
  for (const d of days) {
    const next = addDaysYmd(d.date, 1);
    const total = d.titles.reduce((n, t) => n + t.minutes, 0);
    const summary = `W${d.week}·D${d.day} — ${d.theme}`;
    const description = [
      `${d.titles.length} tasks · ${total} min planned`,
      "",
      ...d.titles.map((t) => `- [ ] ${t.title} (${t.minutes}m)`),
      "",
      "AI-native protocol: attempt first (AI-off), then AI as tutor, verify everything. Open the day plan for links, lab notebooks and checkpoints.",
    ].join("\n");
    lines.push(
      "BEGIN:VEVENT",
      `UID:w${d.week}-d${d.day}-roadmap@ai-ml-roadmap-tracker`,
      `DTSTAMP:${dtstamp}`,
      `DTSTART;VALUE=DATE:${compactYmd(d.date)}`,
      `DTEND;VALUE=DATE:${compactYmd(next)}`,
      `SUMMARY:${icsEscape(summary)}`,
      `DESCRIPTION:${icsEscape(description)}`,
      "TRANSP:TRANSPARENT",
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.map(icsFold).join("\r\n") + "\r\n";
}

function addDaysYmd(ymd: string, days: number): string {
  const [y, m, d] = ymd.split("-").map(Number);
  const dt = new Date(Date.UTC(y, (m ?? 1) - 1, (d ?? 1) + days));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
}
