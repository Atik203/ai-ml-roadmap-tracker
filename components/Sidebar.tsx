"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CheckCircle2,
  ExternalLink,
  FolderGit2,
  LayoutDashboard,
  Lock,
  Menu,
  Route,
  Settings as SettingsIcon,
  X,
} from "lucide-react";
import { countByStatus, getSyncStatus, SYNC_EVENT, useTaskProgress } from "@/lib/progress";
import AuthButton from "./AuthButton";
import ProgressBar from "./ProgressBar";

export type WeekNavItem = { week: number; theme: string; taskIds: string[] };
export type NavGroup = { month: number; label: string; weeks: WeekNavItem[] };
export type FutureMonth = { month: number; label: string };

const WEEK_SHORT_LABELS: Record<number, string> = {
  1: "Baseline & setup",
  2: "Supervised ML",
  3: "Model quality",
  4: "Deep-learning bridge",
  5: "PyTorch core",
  6: "Backprop & MLPs",
  7: "Training & CNNs",
  8: "Reproducibility",
  9: "Text & tokenizers",
  10: "Attention",
  11: "Transformer blocks",
  12: "Small GPT & decoding",
  13: "LLM foundations",
  14: "Embeddings & retrieval",
  15: "RAG quality",
  16: "RAG eval & applications",
  17: "Agent loops & tools",
  18: "Orchestration & memory",
  19: "LoRA adaptation",
  20: "Agent eval & safety",
  21: "Metrics & calibration",
  22: "Statistical tests",
  23: "Error analysis",
  24: "Ablations & reproducibility",
  25: "Deploy LLM service",
  26: "Async reliability",
  27: "Observability & SLOs",
  28: "Release & canary",
  29: "Reliability, drift & cost",
  30: "Production case study",
  31: "Interview practice",
  32: "Final review & next 90 days",
};

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-3 rounded-xl focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-500 text-emerald-950 shadow-lg shadow-emerald-500/20">
        <Route className="size-5" aria-hidden />
      </span>
      <span className="leading-tight">
        <span className="font-display block text-lg font-semibold text-white">Roadmap</span>
        <span className="block text-[10px] font-medium tracking-[0.18em] text-white/65 uppercase">
          AI/ML Engineer · 32 weeks
        </span>
      </span>
    </Link>
  );
}

export function SidebarNav({
  groups,
  futureMonths,
}: {
  groups: NavGroup[];
  futureMonths: FutureMonth[];
}) {
  const pathname = usePathname();
  const { map } = useTaskProgress();
  const allIds = groups.flatMap((g) => g.weeks.flatMap((w) => w.taskIds));
  const overall = countByStatus(map, allIds);
  const [syncState, setSyncState] = useState<"synced" | "pending" | "failed">(getSyncStatus());
  useEffect(() => {
    const handler = () => setSyncState(getSyncStatus());
    window.addEventListener(SYNC_EVENT, handler);
    handler();
    return () => window.removeEventListener(SYNC_EVENT, handler);
  }, []);

  // Keep the active week visible in the (scrollable) nav on deep links.
  useEffect(() => {
    const el = document.querySelector('[aria-current="page"]');
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
  }, [pathname]);

  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pt-6 pb-2">
        <Logo />
      </div>

      <div className="relative min-h-0 flex-1">
        <nav aria-label="Primary" className="sidebar-scroll h-full overflow-y-auto px-3 pt-3 pb-4">
        <Link
          href="/"
          aria-current={pathname === "/" ? "page" : undefined}
          className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none ${
            pathname === "/"
              ? "bg-emerald-500/15 text-emerald-300"
              : "text-white/70 hover:bg-white/5 hover:text-white"
          }`}
        >
          <LayoutDashboard className="size-4" aria-hidden /> Dashboard
        </Link>
        <Link
          href="/settings"
          aria-current={pathname === "/settings" ? "page" : undefined}
          className={`mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none ${
            pathname === "/settings"
              ? "bg-emerald-500/15 text-emerald-300"
              : "text-white/70 hover:bg-white/5 hover:text-white"
          }`}
        >
          <SettingsIcon className="size-4" aria-hidden /> Settings &amp; backup
        </Link>
        <Link
          href="/projects"
          aria-current={pathname === "/projects" ? "page" : undefined}
          className={`mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none ${
            pathname === "/projects"
              ? "bg-emerald-500/15 text-emerald-300"
              : "text-white/70 hover:bg-white/5 hover:text-white"
          }`}
        >
          <FolderGit2 className="size-4" aria-hidden /> Tier projects
        </Link>

        {groups.map((group) => (
          <div key={group.month}>
            <p className="px-3 pt-5 pb-1.5 text-[10px] font-semibold tracking-[0.18em] text-white/60 uppercase">
              Month {group.month} · {group.label}
            </p>
            <ul className="space-y-1">
              {group.weeks.map((w) => {
                const counts = countByStatus(map, w.taskIds);
                const active = pathname === `/week/${w.week}`;
                return (
                  <li key={w.week}>
                    <Link
                      href={`/week/${w.week}`}
                      aria-current={active ? "page" : undefined}
                      className={`group block rounded-xl px-3 py-2 transition focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none ${
                        active ? "bg-emerald-500/15" : "hover:bg-white/5"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          className={`grid size-6 shrink-0 place-items-center rounded-md text-[11px] font-bold ${
                            active ? "bg-emerald-500 text-emerald-950" : "bg-white/10 text-white/70 group-hover:text-white"
                          }`}
                        >
                          {w.week}
                        </span>
                        <span className={`min-w-0 flex-1 text-[13px] leading-snug font-medium ${active ? "text-emerald-200" : "text-white/75 group-hover:text-white"}`}>
                          {WEEK_SHORT_LABELS[w.week] ?? w.theme}
                        </span>
                        {counts.done === w.taskIds.length && w.taskIds.length > 0 && (
                          <CheckCircle2 className="size-4 shrink-0 text-emerald-400" role="img" aria-label="Week complete" />
                        )}
                      </span>
                      <span className="mt-2 flex items-center gap-2 pl-8.5">
                        <ProgressBar
                          done={counts.done}
                          total={w.taskIds.length}
                          className="h-1 flex-1 bg-white/10"
                          barClassName="bg-emerald-400"
                          label={`Week ${w.week} progress`}
                        />
                        <span className="text-[11px] text-white/55 tabular-nums">
                          {counts.done}/{w.taskIds.length}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}

        {futureMonths.length > 0 && (
          <>
            <p className="px-3 pt-5 pb-1.5 text-[10px] font-semibold tracking-[0.18em] text-white/60 uppercase">
              Coming next
            </p>
            <ul className="space-y-0.5">
              {futureMonths.map((m) => (
                <li
                  key={m.month}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-1 text-[13px] text-white/60"
                  aria-disabled
                >
                  <Lock className="size-3.5 shrink-0" aria-hidden />
                  <span className="truncate">
                    Month {m.month} · {m.label}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}

        <div className="px-3 pt-6">
          <a
            href="https://github.com/Atik203/ai-ml-roadmap-tracker"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md text-xs font-medium text-white/70 transition hover:text-emerald-300 focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none"
          >
            GitHub repo <ExternalLink className="size-3.5" aria-hidden />
          </a>
        </div>
        </nav>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#0b130f] to-transparent"
        />
      </div>

      <div className="shrink-0 border-t border-white/10 px-5 py-4">
        <p className="text-xs font-medium text-white/60">
          Progress ·{" "}
          <span className="text-white">
            {overall.done}/{allIds.length} done
          </span>
          {overall.in_progress > 0 && <span className="text-amber-300"> · {overall.in_progress} doing</span>}
          {overall.skipped > 0 && <span className="text-white/60"> · {overall.skipped} known</span>}
        </p>
        <ProgressBar done={overall.done} total={allIds.length} className="mt-2 bg-white/10" barClassName="bg-emerald-400" label="Overall progress" />
        <p role="status" className="mt-1.5 text-[11px] text-white/45">
          {syncState === "pending"
            ? "Syncing…"
            : syncState === "failed"
              ? "Sync failed — saved on this device, will retry"
              : "Progress saved"}
        </p>
        <div className="mt-4">
          <AuthButton />
        </div>
      </div>
    </div>
  );
}

export function DesktopSidebar(props: { groups: NavGroup[]; futureMonths: FutureMonth[] }) {
  return (
    <aside className="sticky top-0 hidden h-screen w-72 shrink-0 bg-[#0b130f] lg:block">
      <SidebarNav {...props} />
    </aside>
  );
}

export function MobileHeader(props: { groups: NavGroup[]; futureMonths: FutureMonth[] }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }
      if (e.key !== "Tab") return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusables = panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])',
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  return (
    <>
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-white/10 bg-[#0b130f] px-4 py-3 lg:hidden">
        <span className="flex items-center gap-2.5">
          <span className="grid size-8 place-items-center rounded-lg bg-emerald-500 text-emerald-950">
            <Route className="size-4" aria-hidden />
          </span>
          <span className="font-display text-white">Roadmap</span>
        </span>
        <span className="flex items-center gap-2">
          <AuthButton compact />
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open navigation"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-haspopup="dialog"
            className="grid size-11 place-items-center rounded-lg text-white/80 transition hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none"
          >
            <Menu className="size-5" aria-hidden />
          </button>
        </span>
      </header>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <div
            aria-hidden="true"
            onClick={close}
            className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
          />
          <div
            id="mobile-nav"
            ref={panelRef}
            className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-[#0b130f] shadow-2xl"
          >
            <button
              ref={closeRef}
              type="button"
              onClick={close}
              aria-label="Close navigation"
              className="absolute top-4 right-4 z-10 grid size-11 place-items-center rounded-lg text-white/70 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none"
            >
              <X className="size-5" aria-hidden />
            </button>
            <div
              onClick={(e) => {
                const a = (e.target as HTMLElement).closest("a");
                if (a && a.getAttribute("href")?.startsWith("/")) close();
              }}
            >
              <SidebarNav {...props} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
