"use client";

import { useId, useState } from "react";
import { Check, ClipboardCopy, Download, Share2, X } from "lucide-react";
import Modal from "./Modal";
import { toast } from "sonner";

export type ShareStats = {
  total: number;
  done: number;
  known: number;
  inProgress: number;
  streak: number;
  weeksTouched: number;
  weeksTotal: number;
};

const SITE_URL = "https://ai-ml-roadmap-tracker.vercel.app";

function pctOf(stats: ShareStats): number {
  return stats.total === 0 ? 0 : Math.round((stats.done / stats.total) * 100);
}

function summaryText(stats: ShareStats): string {
  return `I'm ${pctOf(stats)}% through a 32-week AI/ML Engineer roadmap — ${stats.done}/${stats.total} tasks done, ${stats.known} proven Known, ${stats.streak}-day streak, ${stats.weeksTouched}/${stats.weeksTotal} weeks touched. ${SITE_URL}`;
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

function drawShareCard(stats: ShareStats, canvas: HTMLCanvasElement) {
  const W = 1200;
  const H = 630;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return false;
  const pct = pctOf(stats);

  ctx.fillStyle = "#0b130f";
  ctx.fillRect(0, 0, W, H);

  // quiet dot grid
  ctx.fillStyle = "rgba(255,255,255,0.07)";
  for (let x = 24; x < W; x += 36) {
    for (let y = 24; y < H; y += 36) {
      ctx.beginPath();
      ctx.arc(x, y, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // emerald glow
  const glow = ctx.createRadialGradient(1060, 40, 10, 1060, 40, 420);
  glow.addColorStop(0, "rgba(16,185,129,0.32)");
  glow.addColorStop(1, "rgba(16,185,129,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(560, 0, 640, 520);

  ctx.fillStyle = "#6ee7b7";
  ctx.font = "700 22px Arial, Helvetica, sans-serif";
  ctx.fillText("AI/ML ENGINEER ROADMAP · 32 WEEKS", 72, 96);

  ctx.fillStyle = "#f3efe4";
  ctx.font = "700 168px Georgia, 'Times New Roman', serif";
  ctx.fillText(`${pct}%`, 64, 286);

  ctx.fillStyle = "rgba(255,255,255,0.74)";
  ctx.font = "500 30px Arial, Helvetica, sans-serif";
  ctx.fillText("of the 32-week roadmap complete", 72, 350);

  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(72, 396);
  ctx.lineTo(1128, 396);
  ctx.stroke();

  const items: [string, string][] = [
    [String(stats.done), "tasks done"],
    [String(stats.known), "proven Known"],
    [`${stats.streak}d`, "current streak"],
    [`${stats.weeksTouched}/${stats.weeksTotal}`, "weeks touched"],
  ];
  let x = 72;
  for (const [value, label] of items) {
    ctx.fillStyle = "#f3efe4";
    ctx.font = "700 44px Georgia, 'Times New Roman', serif";
    ctx.fillText(value, x, 472);
    ctx.fillStyle = "rgba(255,255,255,0.62)";
    ctx.font = "500 20px Arial, Helvetica, sans-serif";
    ctx.fillText(label, x, 504);
    x += 264;
  }

  ctx.fillStyle = "rgba(255,255,255,0.62)";
  ctx.font = "500 20px Arial, Helvetica, sans-serif";
  ctx.fillText("ai-ml-roadmap-tracker.vercel.app", 72, 580);
  ctx.textAlign = "right";
  ctx.fillText(
    new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }),
    1128,
    580,
  );
  ctx.textAlign = "left";
  return true;
}

export default function ShareProgressButton({ stats }: { stats: ShareStats }) {
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const titleId = useId();
  const pct = pctOf(stats);
  const summary = summaryText(stats);

  const close = () => {
    setOpen(false);
    setMsg(null);
  };

  const downloadPng = () => {
    try {
      const canvas = document.createElement("canvas");
      if (!drawShareCard(stats, canvas)) {
        setMsg("Could not generate the card image on this browser.");
      toast.error("Card download failed", { description: "This browser could not generate the PNG." });
        return;
      }
      canvas.toBlob((blob) => {
        if (!blob) {
          setMsg("Could not generate the card image on this browser.");
          return;
        }
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `roadmap-progress-${pct}pct.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        setMsg("Card downloaded ✓");
        toast.success("Progress card downloaded", { description: "PNG saved in your browser." });
      }, "image/png");
    } catch {
      setMsg("Could not generate the card image on this browser.");
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line-2 bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
      >
        <Share2 className="size-4" aria-hidden /> Share progress
      </button>

      {open && (
        <Modal labelledBy={titleId} onClose={close} className="max-w-lg">
          <div className="flex items-start justify-between gap-3">
            <h3 id={titleId} className="text-base font-semibold text-ink">
              Share your progress
            </h3>
            <button
              type="button"
              onClick={close}
              aria-label="Close share dialog"
              className="grid size-11 shrink-0 place-items-center rounded-lg text-ink-4 transition hover:bg-surface-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
          <p className="mt-1 text-sm leading-relaxed text-ink-3">
            A private-by-default card generated in your browser — nothing is uploaded or
            posted for you.
          </p>

          <div className="bg-grid-dark mt-4 overflow-hidden rounded-2xl bg-[#0b130f] p-5 text-[#f3efe4]">
            <p className="text-[10px] font-bold tracking-[0.2em] text-emerald-300 uppercase">
              AI/ML Engineer Roadmap · 32 weeks
            </p>
            <p className="font-display mt-1 text-5xl leading-none font-semibold">{pct}%</p>
            <p className="mt-1 text-sm text-white/70">of the 32-week roadmap complete</p>
            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/10 pt-3 text-xs sm:grid-cols-4">
              <div><span className="font-display block text-lg font-semibold">{stats.done}</span><span className="text-white/60">tasks done</span></div>
              <div><span className="font-display block text-lg font-semibold">{stats.known}</span><span className="text-white/60">proven Known</span></div>
              <div><span className="font-display block text-lg font-semibold">{stats.streak}d</span><span className="text-white/60">current streak</span></div>
              <div><span className="font-display block text-lg font-semibold">{stats.weeksTouched}/{stats.weeksTotal}</span><span className="text-white/60">weeks touched</span></div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={downloadPng}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-emerald-700 px-4 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              <Download className="size-4" aria-hidden /> Download PNG card
            </button>
            <button
              type="button"
              onClick={async () => {
                const ok = await copyText(summary);
                setMsg(ok ? "Summary copied ✓" : "Copy failed — select the text below and copy manually.");
                if (ok) toast.success("Progress summary copied");
                else toast.error("Copy failed", { description: "Select the summary text and copy manually." });
              }}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line-2 bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              <ClipboardCopy className="size-4" aria-hidden /> Copy summary
            </button>
            {msg && (
              <span role="status" className="inline-flex items-center gap-1.5 text-sm font-medium text-accent">
                <Check className="size-4" aria-hidden /> {msg}
              </span>
            )}
          </div>
          <p className="mt-3 rounded-xl bg-surface-2 p-3 text-xs leading-relaxed break-words text-ink-3 select-all">
            {summary}
          </p>
        </Modal>
      )}
    </>
  );
}
