"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Calculator, LineChart, Trash2 } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { useSettings } from "@/lib/settings";
import { EVENTS, STORAGE_KEYS } from "@/lib/storage-keys";
import { toast } from "sonner";
import SettingsDetails from "./SettingsDetails";

type ScoreEntry = { week: number; skill: string; band: number; source: string };

const SKILLS = [
  { value: "listening", label: "Listening" },
  { value: "reading", label: "Reading" },
  { value: "writing-t1", label: "Writing Task 1" },
  { value: "writing-t2", label: "Writing Task 2" },
  { value: "speaking", label: "Speaking" },
  { value: "overall", label: "Overall (full mock)" },
] as const;

const BAND_OPTIONS = Array.from({ length: 13 }, (_, i) => 3 + i * 0.5);

function skillLabel(v: string) {
  return SKILLS.find((s) => s.value === v)?.label ?? v;
}

function isScoreEntry(raw: unknown): raw is ScoreEntry {
  if (!raw || typeof raw !== "object") return false;
  const e = raw as Record<string, unknown>;
  return (
    typeof e.week === "number" &&
    Number.isInteger(e.week) &&
    e.week >= 1 &&
    e.week <= 32 &&
    typeof e.skill === "string" &&
    typeof e.band === "number" &&
    Number.isFinite(e.band) &&
    e.band >= 3 &&
    e.band <= 9
  );
}

function loadLocal(): ScoreEntry[] {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEYS.ielts) ?? "[]") as unknown;
    if (!Array.isArray(raw)) return [];
    return raw.filter(isScoreEntry).map((e) => ({ ...e, source: typeof e.source === "string" ? e.source : "" }));
  } catch {
    return [];
  }
}

function sortEntries(list: ScoreEntry[]): ScoreEntry[] {
  return [...list].sort((a, b) => b.week - a.week || a.skill.localeCompare(b.skill));
}

/** IELTS overall band: average of four skills rounded to the nearest half band (.25/.75 round up). */
export function overallBand(values: number[]): number | null {
  if (values.length !== 4 || values.some((v) => !Number.isFinite(v))) return null;
  const avg = values.reduce((a, b) => a + b, 0) / 4;
  return Math.round(avg * 2) / 2;
}

function BandTrendChart({
  entries,
  skill,
  target,
}: {
  entries: ScoreEntry[];
  skill: string;
  target: number | null;
}) {
  const W = 560;
  const H = 190;
  const padL = 34;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const x = (week: number) => padL + ((week - 1) / 31) * (W - padL - padR);
  const y = (band: number) => padT + ((9 - band) / 6) * (H - padT - padB);
  const points = entries
    .filter((e) => e.skill === skill)
    .map((e) => ({ week: e.week, band: e.band }))
    .sort((a, b) => a.week - b.week);

  if (points.length === 0) {
    return (
      <p className="mt-3 rounded-2xl border border-dashed border-line-2 bg-surface-2 px-4 py-6 text-center text-sm text-ink-3">
        No {skillLabel(skill)} scores logged yet — the trend appears after your first
        externally-marked result.
      </p>
    );
  }

  const path = points.map((p, i) => `${i === 0 ? "M" : "L"}${x(p.week).toFixed(1)},${y(p.band).toFixed(1)}`).join(" ");
  const summary = `Band trend for ${skillLabel(skill)}: ${points
    .map((p) => `week ${p.week} band ${p.band.toFixed(1)}`)
    .join(", ")}${target != null ? `; target band ${target.toFixed(1)}` : ""}.`;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="mt-3 h-auto w-full"
      role="img"
      aria-label={summary}
    >
      {[3, 5, 7, 9].map((b) => (
        <g key={b}>
          <line x1={padL} x2={W - padR} y1={y(b)} y2={y(b)} stroke="var(--line)" strokeWidth="1" />
          <text x={padL - 8} y={y(b) + 3.5} textAnchor="end" fontSize="10" fill="var(--ink-4)">
            {b.toFixed(1)}
          </text>
        </g>
      ))}
      {[1, 8, 16, 24, 32].map((w) => (
        <text key={w} x={x(w)} y={H - 8} textAnchor="middle" fontSize="10" fill="var(--ink-4)">
          W{w}
        </text>
      ))}
      {target != null && target >= 3 && target <= 9 && (
        <g>
          <line
            x1={padL}
            x2={W - padR}
            y1={y(target)}
            y2={y(target)}
            stroke="var(--warn)"
            strokeWidth="1.5"
            strokeDasharray="5 5"
          />
          <text x={W - padR} y={y(target) - 5} textAnchor="end" fontSize="10" fontWeight="700" fill="var(--warn)">
            target {target.toFixed(1)}
          </text>
        </g>
      )}
      {points.length > 1 && (
        <path d={path} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      )}
      {points.map((p) => (
        <g key={p.week}>
          <circle cx={x(p.week)} cy={y(p.band)} r="4.5" fill="var(--surface)" stroke="var(--accent)" strokeWidth="2.5" />
          <text x={x(p.week)} y={y(p.band) - 9} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--ink-2)">
            {p.band.toFixed(1)}
          </text>
        </g>
      ))}
    </svg>
  );
}

function OverallBandCalculator({ entries }: { entries: ScoreEntry[] }) {
  const [vals, setVals] = useState<Record<string, string>>({
    listening: "",
    reading: "",
    writing: "",
    speaking: "",
  });

  // Prefill each select from the latest externally-marked result for that skill
  // (without an effect: the displayed value is derived, edits layer on top).
  const latest = useMemo(() => {
    const bySkill = new Map<string, number>();
    for (const e of [...entries].sort((a, b) => a.week - b.week)) bySkill.set(e.skill, e.band);
    return bySkill;
  }, [entries]);
  const valueFor = (key: "listening" | "reading" | "writing" | "speaking") => {
    if (vals[key] !== "") return vals[key];
    const skill = key === "writing" ? "writing-t2" : key;
    const band = latest.get(skill);
    return band != null ? band.toFixed(1) : "";
  };
  const effective = {
    listening: valueFor("listening"),
    reading: valueFor("reading"),
    writing: valueFor("writing"),
    speaking: valueFor("speaking"),
  };
  const nums = Object.values(effective).map((v) => Number(v));
  const ready = Object.values(effective).every((v) => v !== "") && nums.every((n) => Number.isFinite(n));
  const result = ready ? overallBand(nums) : null;

  return (
    <div className="rounded-2xl border border-line bg-surface-2 p-4">
      <p className="flex items-center gap-2 text-xs font-bold tracking-wide text-ink-3 uppercase">
        <Calculator className="size-3.5 text-accent" aria-hidden /> Overall band calculator
      </p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {(
          [
            ["listening", "Listening"],
            ["reading", "Reading"],
            ["writing", "Writing"],
            ["speaking", "Speaking"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="block text-xs font-semibold text-ink-2">
            {label}
            <select
              name={`calc-${key}`}
              value={valueFor(key)}
              onChange={(e) => setVals((v) => ({ ...v, [key]: e.target.value }))}
              className="mt-1 block min-h-11 w-full rounded-xl border border-line-2 bg-surface px-2.5 text-sm text-ink focus:border-accent focus:ring-2 focus:ring-accent/30 focus:outline-none"
            >
              <option value="">Select…</option>
              {BAND_OPTIONS.map((b) => (
                <option key={b} value={b.toFixed(1)}>
                  {b.toFixed(1)}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <p className="mt-3 text-sm text-ink-2" role="status" aria-live="polite">
        {result != null ? (
          <>
            Overall band: <span className="font-display text-2xl font-semibold text-ink tabular-nums">{result.toFixed(1)}</span>
          </>
        ) : (
          <span className="text-xs text-ink-4">Pick four bands to calculate the overall score.</span>
        )}
      </p>
      <p className="mt-1 text-xs leading-relaxed text-ink-4">
        Average of four skills, rounded to nearest half band.
      </p>
      <SettingsDetails className="mt-0.5">
        <p>
          Average of the four skills rounded to the nearest half band (.25 and .75 round up).
          Official results come from a full test — use this for mock planning.
        </p>
      </SettingsDetails>
    </div>
  );
}

export default function IeltsScores() {
  const { settings } = useSettings();
  const [entries, setEntries] = useState<ScoreEntry[]>([]);
  const [week, setWeek] = useState("1");
  const [skill, setSkill] = useState<string>("writing-t2");
  const [band, setBand] = useState("");
  const [source, setSource] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [syncNote, setSyncNote] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [chartSkill, setChartSkill] = useState("writing-t2");
  const baseId = useId();
  const savedTimer = useRef<number | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate device-stored scores after mount
    setEntries(loadLocal());
    const reload = () => setEntries(loadLocal());
    window.addEventListener(EVENTS.ielts, reload);
    window.addEventListener("storage", reload);
    if (!isSupabaseConfigured) {
      return () => {
        window.removeEventListener(EVENTS.ielts, reload);
        window.removeEventListener("storage", reload);
      };
    }
    const supabase = createClient();
    const sync = async () => {
      const { data } = await supabase.auth.getSession();
      const uid = data.session?.user?.id ?? null;
      setUserId(uid);
      if (!uid) return;
      const { data: rows, error: pullError } = await supabase
        .from("ielts_scores")
        .select("week,skill,band,fix")
        .eq("user_id", uid);
      if (pullError) {
        console.error("ielts scores pull failed", pullError);
        return;
      }
      type Row = { week: number; skill: string; band: number | null; fix: string | null };
      const remote = ((rows ?? []) as Row[])
        .filter((r) => r.band != null)
        .map((r) => ({ week: r.week, skill: r.skill, band: r.band as number, source: r.fix ?? "", valid: true }));
      const remoteEntries = remote.filter(isScoreEntry);
      const local = loadLocal();
      const keyOf = (e: ScoreEntry) => `${e.week}:${e.skill}`;
      const remoteKeys = new Set(remoteEntries.map(keyOf));
      // Local-only results (logged offline / signed out) are pushed up once.
      const localOnly = local.filter((e) => !remoteKeys.has(keyOf(e)));
      if (localOnly.length > 0) {
        const { error: pushError } = await supabase.from("ielts_scores").upsert(
          localOnly.map((e) => ({
            id: `${uid}:${e.week}:${e.skill}`,
            user_id: uid,
            week: e.week,
            skill: e.skill,
            band: e.band,
            fix: e.source.trim() || null,
          })),
          { onConflict: "user_id,week,skill" },
        );
        if (pushError) console.error("ielts scores push failed", pushError);
      }
      const merged = sortEntries([
        ...remoteEntries,
        ...localOnly,
      ]);
      setEntries(merged);
      try {
        localStorage.setItem(STORAGE_KEYS.ielts, JSON.stringify(merged));
      } catch {
        /* ignore */
      }
    };
    void sync();
    const sub = supabase.auth.onAuthStateChange(() => void sync()).data.subscription;
    return () => {
      window.removeEventListener(EVENTS.ielts, reload);
      window.removeEventListener("storage", reload);
      sub?.unsubscribe();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (savedTimer.current) window.clearTimeout(savedTimer.current);
    };
  }, []);

  const averages = useMemo(() => {
    const by = new Map<string, number[]>();
    for (const e of entries) by.set(e.skill, [...(by.get(e.skill) ?? []), e.band]);
    return [...by.entries()].map(([s, bs]) => ({
      skill: s,
      avg: Math.round((bs.reduce((a, b) => a + b, 0) / bs.length) * 10) / 10,
      n: bs.length,
    }));
  }, [entries]);

  const persist = (next: ScoreEntry[]) => {
    const sorted = sortEntries(next);
    setEntries(sorted);
    try {
      localStorage.setItem(STORAGE_KEYS.ielts, JSON.stringify(sorted));
    } catch {
      /* ignore */
    }
  };

  const add = () => {
    const w = Number(week);
    const b = Number(band);
    const rawBand = band.trim();
    let msg: string | null = null;
    if (!Number.isInteger(w) || w < 1 || w > 32) msg = "Choose a week between 1 and 32.";
    else if (rawBand === "" || !Number.isFinite(b)) msg = "Enter a band score between 3.0 and 9.0, e.g. 6.5.";
    else if (b < 3 || b > 9) msg = "Band must be between 3.0 and 9.0.";
    else if (Math.abs(b * 2 - Math.round(b * 2)) > 1e-9) msg = "Bands move in 0.5 steps — use e.g. 6.0 or 6.5, not 6.3.";
    if (msg) {
      setError(msg);
      toast.error("Score not logged", { description: msg });
      return;
    }
    setError(null);
    const entry: ScoreEntry = { week: w, skill, band: b, source: source.trim() };
    const next = [entry, ...entries.filter((e) => !(e.week === w && e.skill === skill))];
    persist(next);
    setBand("");
    setSource("");
    if (isSupabaseConfigured && userId) {
      setSyncNote(null);
      void createClient()
        .from("ielts_scores")
        .upsert(
          {
            id: `${userId}:${w}:${skill}`,
            user_id: userId,
            week: w,
            skill,
            band: b,
            fix: entry.source || null,
          },
          { onConflict: "user_id,week,skill" },
        )
        .then(({ error }: { error: unknown }) => {
          if (error) {
            console.error("ielts score sync failed", error);
            setSyncNote("Saved on this device — cloud sync failed. It will retry next time you sign in.");
            toast.error("Cloud sync failed", { description: "The band is saved on this device." });
          }
        });
    }
    toast.success("IELTS score logged", { description: `W${w} · ${skillLabel(skill)} · band ${b.toFixed(1)}` });
    setSaved(true);
    if (savedTimer.current) window.clearTimeout(savedTimer.current);
    savedTimer.current = window.setTimeout(() => setSaved(false), 2000);
  };

  const remove = (weekNum: number, skillVal: string) => {
    if (!window.confirm(`Delete the Week ${weekNum} ${skillLabel(skillVal)} score?`)) return;
    persist(entries.filter((e) => !(e.week === weekNum && e.skill === skillVal)));
    toast.success("IELTS score deleted", { description: `Week ${weekNum} · ${skillLabel(skillVal)}` });
    if (isSupabaseConfigured && userId) {
      void createClient()
        .from("ielts_scores")
        .delete()
        .eq("user_id", userId)
        .eq("week", weekNum)
        .eq("skill", skillVal)
        .then(({ error }: { error: unknown }) => {
          if (error) console.error("ielts score delete failed", error);
        });
    }
  };

  const inputCls =
    "mt-1.5 min-h-11 w-full rounded-xl border border-line-2 bg-surface px-3 py-2.5 text-sm text-ink focus:border-accent focus:ring-2 focus:ring-accent/30 focus:outline-none";
  const target = settings.ieltsTarget;

  return (
    <section className="rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink">IELTS weekly scores</h2>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-3">
            Log externally-marked bands only — never self-scores.
          </p>
          <SettingsDetails summary="About IELTS scores" className="mt-0.5 max-w-2xl">
            <p>
              Log externally-marked bands (Write &amp; Improve, Cambridge mocks, examiner
              feedback) — never self-scores. Writing Task 2 and Speaking only move with real
              feedback. Syncs to Supabase when logged in; otherwise stays on this device.
            </p>
          </SettingsDetails>
        </div>
        {target != null && (
          <span className="chip chip-cyan">Target overall: {target.toFixed(1)}</span>
        )}
      </div>

      <form
        className="mt-4"
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block">
            <span className="text-sm font-semibold text-ink-2">Week</span>
            <select
              name="ielts-week"
              value={week}
              onChange={(e) => setWeek(e.target.value)}
              className={inputCls}
            >
              {Array.from({ length: 32 }, (_, i) => i + 1).map((w) => (
                <option key={w} value={w}>
                  Week {w}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-sm font-semibold text-ink-2">Skill</span>
            <select
              name="ielts-skill"
              value={skill}
              onChange={(e) => setSkill(e.target.value)}
              className={inputCls}
            >
              {SKILLS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-sm font-semibold text-ink-2">Band (3.0–9.0)</span>
            <input
              type="number"
              name="ielts-band"
              inputMode="decimal"
              min={3}
              max={9}
              step={0.5}
              value={band}
              onChange={(e) => {
                setBand(e.target.value);
                if (error) setError(null);
              }}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${baseId}-band-error` : `${baseId}-band-help`}
              placeholder="e.g. 6.5"
              className={inputCls}
            />
            <span id={`${baseId}-band-help`} className="mt-1 block text-xs text-ink-4">
              0.5 steps only.
            </span>
          </label>
          <label className="block">
            <span className="text-sm font-semibold text-ink-2">Marked by / source</span>
            <input
              type="text"
              name="ielts-source"
              autoComplete="off"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              maxLength={160}
              placeholder="Write & Improve / Cambridge 17 T2"
              className={inputCls}
            />
          </label>
        </div>
        {error && (
          <p id={`${baseId}-band-error`} role="alert" className="mt-2 text-sm font-medium text-danger">
            {error}
          </p>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="inline-flex min-h-11 items-center rounded-full bg-emerald-700 px-4 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
          >
            Log score
          </button>
          <span role="status" className="text-sm font-medium text-accent">
            {saved ? "Saved ✓" : ""}
          </span>
          {syncNote && (
            <span role="status" className="text-xs font-medium text-warn">
              {syncNote}
            </span>
          )}
        </div>
      </form>

      {averages.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          {averages.map((a) => (
            <span key={a.skill} className="chip chip-cyan">
              {skillLabel(a.skill)}: {a.avg.toFixed(1)} avg ({a.n})
            </span>
          ))}
        </div>
      )}

      {/* Trend + calculator */}
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-surface-2 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-2 text-xs font-bold tracking-wide text-ink-3 uppercase">
              <LineChart className="size-3.5 text-accent" aria-hidden /> Band trend vs target
            </p>
            <label className="flex items-center gap-2 text-xs text-ink-4">
              <span className="sr-only">Skill shown in the trend chart</span>
              <select
                name="ielts-chart-skill"
                value={chartSkill}
                onChange={(e) => setChartSkill(e.target.value)}
                aria-label="Skill shown in the trend chart"
                className="min-h-11 rounded-full border border-line-2 bg-surface px-3 text-xs font-semibold text-ink-2 focus:border-accent focus:ring-2 focus:ring-accent/30 focus:outline-none sm:min-h-9"
              >
                {SKILLS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <BandTrendChart entries={entries} skill={chartSkill} target={target} />
          <p className="mt-2 text-xs leading-relaxed text-ink-4">
            Dashed line = Settings target; points = logged results.
          </p>
          <SettingsDetails className="mt-0.5">
            <p>
              Weeks run 1–32 on the axis; the dashed line is your Settings target band
              (overall). Solid points are your logged, externally-marked results.
            </p>
          </SettingsDetails>
        </div>
        <OverallBandCalculator entries={entries} />
      </div>

      {entries.length > 0 ? (
        <ul className="mt-5 divide-y divide-line">
          {entries.map((e) => (
            <li key={`${e.week}-${e.skill}`} className="flex items-center gap-3 py-2.5 text-sm">
              <span className="w-9 shrink-0 font-semibold text-ink-2 tabular-nums">W{e.week}</span>
              <span className="min-w-0 flex-1 text-ink-2">
                {skillLabel(e.skill)} — band {e.band.toFixed(1)}
                {e.source ? <span className="block text-xs break-words text-ink-4">{e.source}</span> : null}
              </span>
              <button
                type="button"
                onClick={() => remove(e.week, e.skill)}
                aria-label={`Delete Week ${e.week} ${skillLabel(e.skill)} score`}
                className="grid size-11 shrink-0 place-items-center rounded-lg text-ink-3 transition hover:bg-danger/10 hover:text-danger focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
              >
                <Trash2 className="size-4" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-5 text-sm text-ink-4">
          No scores yet — after your first externally-marked essay or mock, log it here.
          (Template:{" "}
          <a
            href="https://github.com/Atik203/ai-ml-roadmap-tracker/blob/main/labs/ielts-band-sheet.md"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-accent underline-offset-2 hover:underline"
          >
            labs/ielts-band-sheet.md
          </a>{" "}
          in the repo.)
        </p>
      )}
    </section>
  );
}
