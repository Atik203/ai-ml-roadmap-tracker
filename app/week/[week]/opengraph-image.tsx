import { ImageResponse } from "next/og";
import { getAvailableWeeks, getWeek, MONTH_NAMES } from "@/lib/content";

export const alt = "AI/ML Roadmap Tracker — weekly day plan";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return getAvailableWeeks().map((w) => ({ week: String(w.week) }));
}

export default async function Image({ params }: { params: Promise<{ week: string }> }) {
  const { week: weekParam } = await params;
  const weekNo = Number(weekParam);
  let theme = "Week plan";
  let month = 1;
  let goal = "";
  let taskCount = 0;
  let minutes = 0;
  try {
    const data = getWeek(weekNo);
    theme = data.theme;
    month = data.month;
    goal = data.goal;
    taskCount = data.tasks.length;
    minutes = data.tasks.reduce((n, t) => n + t.plannedMinutes, 0);
  } catch {
    /* fallback copy */
  }
  const titleSize = theme.length > 46 ? 50 : theme.length > 30 ? 60 : 70;
  const shortGoal = goal.length > 150 ? `${goal.slice(0, 147)}…` : goal;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "60px 76px",
          background: "#0b130f",
          color: "#f3efe4",
          fontFamily: "Arial, Helvetica, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 22, letterSpacing: 4, fontWeight: 700, color: "#6ee7b7" }}>
            WEEK {weekNo} OF 32 · MONTH {month} — {String(MONTH_NAMES[month] ?? "").toUpperCase()}
          </div>
          <div style={{ display: "flex", fontSize: 20, color: "rgba(255,255,255,0.6)" }}>
            ai-ml-roadmap-tracker.vercel.app
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: titleSize, lineHeight: 1.06, fontWeight: 700, letterSpacing: -1 }}>
            {theme}
          </div>
          {shortGoal && (
            <div style={{ display: "flex", marginTop: 22, fontSize: 25, lineHeight: 1.4, color: "rgba(255,255,255,0.72)" }}>
              {shortGoal}
            </div>
          )}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              display: "flex",
              padding: "10px 22px",
              borderRadius: 999,
              background: "rgba(16,185,129,0.16)",
              border: "1px solid rgba(110,231,183,0.35)",
              color: "#a7f3d0",
              fontSize: 22,
              fontWeight: 700,
            }}
          >
            {taskCount} tasks · {minutes}m planned
          </div>
          <div style={{ display: "flex", fontSize: 22, color: "rgba(255,255,255,0.62)" }}>
            day-by-day · exact book pages · labs · DSA · IELTS
          </div>
        </div>
      </div>
    ),
    size,
  );
}
