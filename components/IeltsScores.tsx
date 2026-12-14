"use client";

import { useEffect, useMemo, useState } from "react";
import { Trash2 } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

type ScoreEntry = { week: number; skill: string; band: number; source: string };

const SKILLS = [
  { value: "listening", label: "Listening" },
  { value: "reading", label: "Reading" },
  { value: "writing-t1", label: "Writing Task 1" },
  { value: "writing-t2", label: "Writing Task 2" },
  { value: "speaking", label: "Speaking" },
  { value: "overall", label: "Overall (full mock)" },
];

const KEY = "roadmap-ielts-scores-v1";

function skillLabel(v: string) {
  return SKILLS.find((s) => s.value === v)?.label ?? v;
}

function loadLocal(): ScoreEntry[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(raw) ? (raw as ScoreEntry[]) : [];
  } catch {
    return [];
  }
}

export default function IeltsScores() {
  const [entries, setEntries] = useState<ScoreEntry[]>([]);
  const [week, setWeek] = useState("1");
  const [skill, setSkill] = useState("writing-t2");
  const [band, setBand] = useState("");
  const [source, setSource] = useState("");
  const [saved, setSaved] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    setEntries(loadLocal());
    if (!isSupabaseConfigured) return;
    const supabase = createClient();
    let sub: { unsubscribe: () => void } | undefined;
    const sync = async () => {
      const { data } = await supabase.auth.getSession();
      const uid = data.session?.user?.id ?? null;
      setUserId(uid);
      if (!uid) return;
      const { data: rows } = await supabase
        .from("ielts_scores")
        .select("week,skill,band,fix")
        .eq("user_id", uid)
        .order("week", { ascending: false });
      if (rows?.length) {
        const remote = (rows as unknown as { week: number; skill: string; band: number | null; fix: string | null }[])
          .filter((r) => r.band != null)
          .map((r) => ({ week: r.week, skill: r.skill, band: r.band as number, source: r.fix ?? "" }));
        setEntries((prev) => {
          const merged = [...remote];
          for (const e of prev) {
            if (!merged.some((m) => m.week === e.week && m.skill === e.skill)) merged.push(e);
          }
          merged.sort((a, b) => b.week - a.week);
          try { localStorage.setItem(KEY, JSON.stringify(merged)); } catch { /* ignore */ }
          return merged;
        });
      }
    };
    void sync();
    sub = supabase.auth.onAuthStateChange(() => void sync()).data.subscription;
    return () => sub?.unsubscribe();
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
    setEntries(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
  };

  const add = () => {
    const w = Number(week);
    const b = Number(band);
    if (!Number.isInteger(w) || w < 1 || w > 32 || !(b >= 3 && b <= 9)) return;
    const entry: ScoreEntry = { week: w, skill, band: b, source: source.trim() };
    persist([entry, ...entries.filter((e) => !(e.week === w && e.skill === skill))]);
    if (isSupabaseConfigured && userId) {
      void createClient()
        .from("ielts_scores")
        .upsert(
          {
            id: `${userId}:${w}:${skill}`,
            user_id: userId,
            week: w,
            skill,
            band: b,
            fix: source.trim() || null,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id,week,skill" },
        )
        .then(({ error }: { error: unknown }) => { if (error) console.error("ielts score sync failed", error); });
    }
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  };

  const remove = (weekNum: number, skillVal: string) => {
    persist(entries.filter((e) => !(e.week === weekNum && e.skill === skillVal)));
    if (isSupabaseConfigured && userId) {
      void createClient()
        .from("ielts_scores")
        .delete()
        .eq("user_id", userId)
        .eq("week", weekNum)
        .eq("skill", skillVal)
        .then(({ error }: { error: unknown }) => { if (error) console.error("ielts score delete failed", error); });
    }
  };

  const inputCls =
    "mt-1.5 min-h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-sm focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/30 focus:outline-none lg:min-h-0";

  return (
    <section className="rounded-3xl border border-neutral-200/90 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-lg font-semibold">IELTS weekly scores</h2>
      <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">
        Log externally-marked bands (Write &amp; Improve, Cambridge mocks, examiner
        feedback) — never self-scores. Writing Task 2 and Speaking only move with real
        feedback. Syncs to Supabase when logged in; otherwise stays on this device.
      </p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-semibold">Week</span>
          <select value={week} onChange={(e) => setWeek(e.target.value)} className={inputCls}>
            {Array.from({ length: 32 }, (_, i) => i + 1).map((w) => (
              <option key={w} value={w}>Week {w}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-semibold">Skill</span>
          <select value={skill} onChange={(e) => setSkill(e.target.value)} className={inputCls}>
            {SKILLS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-semibold">Band (3.0–9.0)</span>
          <input type="number" min={3} max={9} step={0.5} value={band}
            onChange={(e) => setBand(e.target.value)} placeholder="e.g. 6.5" className={inputCls} />
        </label>
        <label className="block">
          <span className="text-sm font-semibold">Marked by / source</span>
          <input type="text" value={source} onChange={(e) => setSource(e.target.value)}
            placeholder="Write & Improve / Cambridge 17 T2 / mock examiner" className={inputCls} />
        </label>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <button type="button" onClick={add}
          className="inline-flex min-h-11 items-center rounded-full bg-emerald-700 px-4 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none">
          Log score
        </button>
        {saved && <span role="status" className="text-sm font-medium text-emerald-700">Saved ✓</span>}
      </div>

      {averages.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          {averages.map((a) => (
            <span key={a.skill} className="rounded-full bg-cyan-50 px-3 py-1.5 text-xs font-semibold text-cyan-800 ring-1 ring-cyan-200">
              {skillLabel(a.skill)}: {a.avg.toFixed(1)} avg ({a.n})
            </span>
          ))}
        </div>
      )}

      {entries.length > 0 ? (
        <ul className="mt-5 divide-y divide-neutral-100">
          {entries.map((e) => (
            <li key={`${e.week}-${e.skill}`} className="flex items-center gap-3 py-2.5 text-sm">
              <span className="font-semibold text-neutral-800 tabular-nums">W{e.week}</span>
              <span className="min-w-0 flex-1 truncate text-neutral-700">
                {skillLabel(e.skill)} — band {e.band.toFixed(1)}
                {e.source ? <span className="text-neutral-500"> · {e.source}</span> : null}
              </span>
              <button type="button" onClick={() => remove(e.week, e.skill)}
                aria-label={`Delete Week ${e.week} ${skillLabel(e.skill)} score`}
                className="grid size-9 shrink-0 place-items-center rounded-lg text-neutral-400 transition hover:bg-red-50 hover:text-red-600 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none">
                <Trash2 className="size-4" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-5 text-sm text-neutral-500">
          No scores yet — after your first externally-marked essay or mock, log it here.
          (Template: <span className="font-medium text-neutral-700">labs/ielts-band-sheet.md</span> in the repo.)
        </p>
      )}
    </section>
  );
}
