import { ImageResponse } from "next/og";

export const alt = "AI/ML Roadmap Tracker — a 32-week, day-by-day AI/ML engineer roadmap";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 76px",
          background: "#0b130f",
          color: "#f3efe4",
          fontFamily: "Arial, Helvetica, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 22, letterSpacing: 4, fontWeight: 700, color: "#6ee7b7" }}>
            AI/ML ENGINEER ROADMAP · 32 WEEKS
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 64,
              height: 64,
              borderRadius: 18,
              background: "#10b981",
              color: "#0b130f",
              fontSize: 30,
              fontWeight: 800,
            }}
          >
            32
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 78, lineHeight: 1.04, fontWeight: 700, letterSpacing: -1.5 }}>
            Know where you stand.
          </div>
          <div style={{ display: "flex", fontSize: 78, lineHeight: 1.04, fontWeight: 700, color: "#6ee7b7" }}>
            Then move, day by day.
          </div>
          <div style={{ display: "flex", marginTop: 24, fontSize: 27, color: "rgba(255,255,255,0.74)" }}>
            1,066 timed tasks · exact book pages · 32 labs · NeetCode 150 · IELTS
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.16)",
            paddingTop: 22,
            fontSize: 22,
            color: "rgba(255,255,255,0.66)",
          }}
        >
          <span style={{ display: "flex" }}>Open source · free · syncs with GitHub</span>
          <span style={{ display: "flex" }}>ai-ml-roadmap-tracker.vercel.app</span>
        </div>
      </div>
    ),
    size,
  );
}
