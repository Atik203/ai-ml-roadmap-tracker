"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  FolderGit2,
  LayoutDashboard,
  Lock,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Route,
  Search,
  Settings as SettingsIcon,
  X,
} from "lucide-react";
import { countByStatus, getSyncStatus, SYNC_EVENT, useTaskProgress } from "@/lib/progress";
import { useTodayPosition } from "@/lib/today";
import { PALETTE_EVENT, openPalette } from "@/lib/palette";
import { useAuthEmail } from "@/lib/use-auth";
import { useSidebarCollapsed } from "@/lib/sidebar-prefs";
import { useInertBackground, useOverlayLayer } from "@/lib/overlay-stack";
import AuthButton from "./AuthButton";
import ProgressBar from "./ProgressBar";
import ThemeToggle from "./ThemeToggle";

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
    <Link
      href="/"
      className="flex min-h-11 items-center gap-3 rounded-xl focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-500 text-emerald-950 shadow-lg shadow-emerald-500/20">
        <Route className="size-5" aria-hidden />
      </span>
      <span className="leading-tight">
        <span className="font-display block text-lg font-semibold text-white">Roadmap</span>
        <span className="block text-xs font-medium tracking-[0.18em] text-white/65 uppercase">
          AI/ML Engineer · 32 weeks
        </span>
      </span>
    </Link>
  );
}

function useSyncState() {
  const [online, setOnline] = useState(true);
  const [state, setState] = useState<"synced" | "pending" | "failed">("synced");
  useEffect(() => {
    const refresh = () => {
      setOnline(typeof navigator === "undefined" ? true : navigator.onLine);
      setState(getSyncStatus());
    };
    refresh();
    window.addEventListener(SYNC_EVENT, refresh);
    window.addEventListener("online", refresh);
    window.addEventListener("offline", refresh);
    return () => {
      window.removeEventListener(SYNC_EVENT, refresh);
      window.removeEventListener("online", refresh);
      window.removeEventListener("offline", refresh);
    };
  }, []);
  return { online, state };
}

function syncLabel(
  online: boolean,
  state: "synced" | "pending" | "failed",
  signedIn: boolean,
  configured: boolean,
): string {
  if (!online) return "Offline — saved on this device, will sync when online";
  if (state === "pending") return "Syncing…";
  if (state === "failed") return "Sync failed — saved on this device, will retry";
  if (configured && signedIn) return "Synced to your account";
  return configured ? "Saved on this device — sign in to sync" : "Saved on this device";
}

/** Persistent screen-reader live region rendered on every viewport (header). */
export function SyncLiveRegion() {
  const { online, state } = useSyncState();
  const { email, configured } = useAuthEmail();
  return (
    <span role="status" aria-live="polite" className="sr-only">
      {syncLabel(online, state, !!email, configured)}
    </span>
  );
}

export function SidebarNav({
  groups,
  futureMonths,
  navId,
  collapseToggle,
}: {
  groups: NavGroup[];
  futureMonths: FutureMonth[];
  /** Only the desktop instance owns the stable id targeted by the toggle. */
  navId?: string;
  collapseToggle?: ReactNode;
}) {
  const pathname = usePathname();
  const { map } = useTaskProgress();
  const { online, state: syncState } = useSyncState();
  const { email, configured } = useAuthEmail();
  const pos = useTodayPosition();
  const allIds = groups.flatMap((g) => g.weeks.flatMap((w) => w.taskIds));
  const overall = countByStatus(map, allIds);
  const overallCovered = overall.done + overall.skipped;

  // Month accordions: month of the open week (or of "today") is expanded by
  // default; user toggles are kept as explicit overrides so navigating never
  // fights the learner.
  const routeWeekMatch = /^\/week\/(\d+)/.exec(pathname);
  const routeWeek = routeWeekMatch ? Number(routeWeekMatch[1]) : null;
  const routeMonth = routeWeek ? Math.floor((routeWeek - 1) / 4) + 1 : null;
  const todayMonth = pos.week ? Math.floor((pos.week - 1) / 4) + 1 : null;
  const defaultOpenMonth = routeMonth ?? todayMonth ?? groups[0]?.month ?? 1;
  const [monthOverrides, setMonthOverrides] = useState<Record<number, boolean>>({});
  const isMonthOpen = (month: number) => monthOverrides[month] ?? month === defaultOpenMonth;

  // Keep the active week visible in the (scrollable) nav on deep links.
  useEffect(() => {
    const el = document.querySelector('[aria-current="page"]');
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
  }, [pathname, defaultOpenMonth]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 px-5 pt-6 pb-2">
        <Logo />
      </div>

      <div className="relative min-h-0 flex-1">
        <nav id={navId} aria-label="Primary" className="sidebar-scroll h-full overflow-y-auto overscroll-contain px-3 pt-3 pb-4">
          <Link
            href="/"
            aria-current={pathname === "/" ? "page" : undefined}
            className={`flex min-h-11 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none ${
              pathname === "/"
                ? "bg-emerald-500/15 text-emerald-300"
                : "text-white/70 hover:bg-white/5 hover:text-white"
            }`}
          >
            <LayoutDashboard className="size-4" aria-hidden /> Dashboard
          </Link>

          {pos.started && pos.week && pos.day && pos.href && (
            <Link
              href={pos.href}
              className="mt-1 flex min-h-11 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-emerald-200 transition hover:bg-white/5 focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none"
            >
              <span className="grid size-5 place-items-center rounded-full bg-emerald-500/20 text-xs font-bold text-emerald-300" aria-hidden>
                ●
              </span>
              <span className="flex-1">Jump to today</span>
              <span className="rounded-md bg-white/10 px-2 py-0.5 text-xs font-bold tracking-wide text-emerald-200 tabular-nums">
                W{pos.week}·D{pos.day}
              </span>
            </Link>
          )}

          <button
            type="button"
            onClick={openPalette}
            className="mt-1 flex min-h-11 w-full items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-left text-sm text-white/65 transition hover:border-white/20 hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none"
          >
            <Search className="size-4 shrink-0" aria-hidden />
            <span className="flex-1">Search roadmap…</span>
            <kbd className="rounded-md bg-white/10 px-2 py-0.5 font-sans text-xs font-semibold text-white/60">
              ⌘K
            </kbd>
          </button>

          {groups.map((group) => {
            const monthIds = group.weeks.flatMap((w) => w.taskIds);
            const monthCounts = countByStatus(map, monthIds);
            const monthOpen = isMonthOpen(group.month);
            return (
            <div key={group.month}>
              <button
                type="button"
                aria-expanded={monthOpen}
                aria-controls={`month-${group.month}-weeks`}
                onClick={() =>
                  setMonthOverrides((prev) => ({
                    ...prev,
                    [group.month]: !(prev[group.month] ?? group.month === defaultOpenMonth),
                  }))
                }
                className="flex w-full items-center justify-between gap-2 rounded-lg px-3 pt-5 pb-1.5 text-left transition hover:bg-white/5 focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none"
              >
                <span className="text-xs font-semibold tracking-[0.18em] text-white/60 uppercase">
                  Month {group.month} · {group.label}
                </span>
                <span className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-white/55 tabular-nums">
                  {monthCounts.done + monthCounts.skipped}/{monthIds.length}
                  <ChevronDown
                    className={`size-3.5 transition-transform ${monthOpen ? "rotate-180" : ""}`}
                    aria-hidden
                  />
                </span>
              </button>
              <ul id={`month-${group.month}-weeks`} className={monthOpen ? "space-y-1" : "hidden"}>
                {group.weeks.map((w) => {
                  const counts = countByStatus(map, w.taskIds);
                  const covered = counts.done + counts.skipped;
                  const active = pathname === `/week/${w.week}`;
                  const isNow = pos.week === w.week;
                  return (
                    <li key={w.week}>
                      <Link
                        href={`/week/${w.week}`}
                        aria-current={active ? "page" : undefined}
                        className={`group block rounded-xl px-3 py-2 transition focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none ${
                          active
                            ? "bg-emerald-500/15"
                            : isNow
                              ? "bg-white/[0.06] ring-1 ring-emerald-400/25"
                              : "hover:bg-white/5"
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <span
                            className={`grid size-6 shrink-0 place-items-center rounded-md text-xs font-bold ${
                              active || isNow
                                ? "bg-emerald-500 text-emerald-950"
                                : "bg-white/10 text-white/70 group-hover:text-white"
                            }`}
                          >
                            {w.week}
                          </span>
                          <span
                            className={`min-w-0 flex-1 text-[13px] leading-snug font-medium ${
                              active ? "text-emerald-200" : "text-white/75 group-hover:text-white"
                            }`}
                          >
                            {WEEK_SHORT_LABELS[w.week] ?? w.theme}
                          </span>
                          {isNow && !active && (
                            <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs font-bold tracking-wide text-emerald-300 uppercase">
                              Now
                            </span>
                          )}
                          {covered === w.taskIds.length && w.taskIds.length > 0 && (
                            <CheckCircle2 className="size-4 shrink-0 text-emerald-400" role="img" aria-label="Week done" />
                          )}
                        </span>
                        <span className="mt-2 flex items-center gap-2 pl-8.5">
                          <ProgressBar
                            done={counts.done}
                            known={counts.skipped}
                            total={w.taskIds.length}
                            className="h-1 flex-1 bg-white/10"
                            barClassName="bg-emerald-400"
                            label={`Week ${w.week} progress`}
                          />
                          <span className="text-xs text-white/55 tabular-nums">
                            {covered}/{w.taskIds.length}
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
            );
          })}

          {futureMonths.length > 0 && (
            <>
              <p className="px-3 pt-5 pb-1.5 text-xs font-semibold tracking-[0.18em] text-white/60 uppercase">
                Coming next
              </p>
              <ul className="space-y-0.5">
                {futureMonths.map((m) => (
                  <li
                    key={m.month}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-1 text-[13px] text-white/60"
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

        </nav>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#0b130f] to-transparent"
        />
      </div>

      <div className="shrink-0 border-t border-white/10 px-5 py-4">
        <p className="text-xs font-medium text-white/60">
          Progress ·{" "}
          <span className="text-status-done-ink">
            {overallCovered} of {allIds.length} done
          </span>
          {overall.in_progress > 0 && <span className="text-status-progress"> · {overall.in_progress} doing</span>}
          {overall.skipped > 0 && <span className="text-white/60"> · {overall.skipped} known</span>}
        </p>
        <ProgressBar
          done={overall.done}
          known={overall.skipped}
          total={allIds.length}
          className="mt-2 bg-white/10"
          barClassName="bg-emerald-400"
          label="Overall progress"
        />
        <p role="status" className="mt-1.5 text-xs leading-snug text-white/55">
          {syncLabel(online, syncState, !!email, configured)}
        </p>

        {/* Utility links live with the account/theme controls, not in Primary. */}
        <div className="mt-4 border-t border-white/10 pt-3">
          <h2 className="sr-only">More</h2>
          <nav aria-label="More" className="flex flex-col">
            <Link
              href="/settings"
              aria-current={pathname === "/settings" ? "page" : undefined}
              className={`mt-1 flex min-h-11 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none ${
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
              className={`mt-1 flex min-h-11 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none ${
                pathname === "/projects"
                  ? "bg-emerald-500/15 text-emerald-300"
                  : "text-white/70 hover:bg-white/5 hover:text-white"
              }`}
            >
              <FolderGit2 className="size-4" aria-hidden /> Tier projects
            </Link>
            <a
              href="https://github.com/Atik203/ai-ml-roadmap-tracker"
              target="_blank"
              rel="noreferrer"
              className="mt-1 inline-flex min-h-11 items-center gap-1.5 rounded-md px-3 text-xs font-medium text-white/70 transition hover:text-emerald-300 focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none"
            >
              GitHub repo <ExternalLink className="size-3.5" aria-hidden />
              <span className="sr-only">(opens in new tab)</span>
            </a>
          </nav>
        </div>

        {collapseToggle && <div className="mt-2">{collapseToggle}</div>}
        <div className="mt-3">
          <AuthButton />
        </div>
        <div className="mt-2">
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}

export function DesktopSidebar(props: { groups: NavGroup[]; futureMonths: FutureMonth[] }) {
  const { collapsed, setCollapsed } = useSidebarCollapsed();

  const collapseToggle = (
    <button
      type="button"
      onClick={() => setCollapsed(true)}
      aria-expanded={true}
      aria-controls="desktop-nav"
      aria-label="Collapse navigation"
      title="Collapse navigation"
      className="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-white/70 transition hover:bg-white/5 hover:text-white focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none"
    >
      <PanelLeftClose className="size-4" aria-hidden /> Collapse navigation
    </button>
  );

  return (
    <aside
      className={`sticky top-0 hidden h-screen shrink-0 border-r border-white/10 bg-[#0b130f] transition-[width] duration-300 motion-reduce:transition-none lg:block ${
        collapsed ? "w-16" : "w-72"
      }`}
    >
      {collapsed ? (
        <div className="flex h-full flex-col items-center gap-2 py-6">
          <Link
            href="/"
            aria-label="Roadmap home"
            title="Roadmap home"
            className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-500 text-emerald-950 shadow-lg shadow-emerald-500/20 focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none"
          >
            <Route className="size-5" aria-hidden />
          </Link>
          <button
            type="button"
            onClick={openPalette}
            aria-label="Search roadmap"
            title="Search roadmap (Ctrl/⌘ K)"
            className="grid size-11 place-items-center rounded-xl text-white/70 transition hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none"
          >
            <Search className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            aria-expanded={false}
            aria-controls="desktop-nav"
            aria-label="Expand navigation"
            title="Expand navigation"
            className="grid size-11 place-items-center rounded-xl text-white/70 transition hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none"
          >
            <PanelLeftOpen className="size-5" aria-hidden />
          </button>
        </div>
      ) : (
        <SidebarNav {...props} navId="desktop-nav" collapseToggle={collapseToggle} />
      )}
    </aside>
  );
}

export function MobileHeader(props: { groups: NavGroup[]; futureMonths: FutureMonth[] }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const close = () => setOpen(false);

  const { isTop } = useOverlayLayer(open, close);
  useInertBackground(open);
  const isTopRef = useRef(isTop);
  useEffect(() => {
    isTopRef.current = isTop;
  }, [isTop]);

  // Opening the command palette from inside the drawer closes the drawer so
  // the two overlays never stack.
  useEffect(() => {
    const onPalette = () => setOpen(false);
    window.addEventListener(PALETTE_EVENT, onPalette);
    return () => window.removeEventListener(PALETTE_EVENT, onPalette);
  }, []);

  useEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      // Topmost-only focus trap: Escape is handled by the overlay stack.
      if (!isTopRef.current) return;
      if (e.key !== "Tab") return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusables = panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])',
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
      // useInertBackground's cleanup lifts inert before this runs, so the
      // trigger can take focus again.
      trigger?.focus();
    };
  }, [open]);

  return (
    <>
      <header className="site-header sticky top-0 z-40 flex items-center justify-between gap-2 border-b border-white/10 bg-[#0b130f] px-3 py-2.5 lg:hidden">
        <Link
          href="/"
          className="flex min-h-11 items-center gap-2.5 rounded-lg focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none"
        >
          <span className="grid size-8 place-items-center rounded-lg bg-emerald-500 text-emerald-950">
            <Route className="size-4" aria-hidden />
          </span>
          <span className="font-display text-white">Roadmap</span>
        </Link>
        <span className="flex items-center gap-1">
          <SyncLiveRegion />
          <button
            type="button"
            onClick={openPalette}
            aria-label="Search roadmap"
            title="Search roadmap (Ctrl/⌘ K)"
            className="grid size-11 place-items-center rounded-full text-white/80 transition hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none"
          >
            <Search className="size-4" aria-hidden />
          </button>
          <AuthButton compact />
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open navigation"
            aria-expanded={open}
            aria-controls={open ? "mobile-nav" : undefined}
            aria-haspopup="dialog"
            className="grid size-11 place-items-center rounded-lg text-white/80 transition hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none"
          >
            <Menu className="size-5" aria-hidden />
          </button>
        </span>
      </header>
      {open && typeof document !== "undefined" && createPortal(
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <div
            aria-hidden="true"
            onClick={close}
            className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
          />
          <div
            id="mobile-nav"
            ref={panelRef}
            className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col overflow-hidden bg-[#0b130f] shadow-2xl"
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
              className="min-h-0 flex-1 overflow-hidden"
              onClick={(e) => {
                const a = (e.target as HTMLElement).closest("a");
                if (a && a.getAttribute("href")?.startsWith("/")) close();
              }}
            >
              <SidebarNav {...props} />
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
