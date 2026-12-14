"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Save } from "lucide-react";
import { useSettings } from "@/lib/settings";

export default function SettingsForm() {
  const { settings, save } = useSettings();
  const [startDate, setStartDate] = useState("");
  const [weeklyHours, setWeeklyHours] = useState("");
  const [ieltsTarget, setIeltsTarget] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setStartDate(settings.startDate ?? "");
    setWeeklyHours(settings.weeklyHours != null ? String(settings.weeklyHours) : "");
    setIeltsTarget(settings.ieltsTarget != null ? String(settings.ieltsTarget) : "");
  }, [settings.startDate, settings.weeklyHours, settings.ieltsTarget]);

  return (
    <form
      className="rounded-3xl border border-neutral-200/90 bg-white p-5 shadow-sm sm:p-6"
      onSubmit={(e) => {
        e.preventDefault();
        save({
          startDate: startDate || null,
          weeklyHours: weeklyHours ? Number(weeklyHours) : null,
          ieltsTarget: ieltsTarget ? Number(ieltsTarget) : null,
        });
        setSaved(true);
        window.setTimeout(() => setSaved(false), 2500);
      }}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-semibold">Start date (Day 1 of Week 1)</span>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="mt-1.5 min-h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-sm focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/30 focus:outline-none"
          />
          <span className="mt-1 block text-xs text-neutral-500">
            Day 1 of Week 1 is your first focus day. The cycle then runs Day 1–7
            (Week 4 uses the deload template automatically).
          </span>
        </label>
        <label className="block">
          <span className="text-sm font-semibold">Weekly hours target</span>
          <input
            type="number"
            min={1}
            max={60}
            step={1}
            value={weeklyHours}
            onChange={(e) => setWeeklyHours(e.target.value)}
            placeholder="Roadmap default: 22"
            className="mt-1.5 min-h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-sm focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/30 focus:outline-none"
          />
          <span className="mt-1 block text-xs text-neutral-500">
            Your plan at a glance. The roadmap budgets ~22h/week; set your realistic
            number — minimum-viable weeks keep the lab + 1 DSA + 1 speaking recording.
          </span>
        </label>
        <label className="block">
          <span className="text-sm font-semibold">IELTS target band (overall)</span>
          <input
            type="number"
            min={4}
            max={9}
            step={0.5}
            value={ieltsTarget}
            onChange={(e) => setIeltsTarget(e.target.value)}
            placeholder="e.g. 7.0 (set from your Week 1 diagnostic)"
            className="mt-1.5 min-h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-sm focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/30 focus:outline-none lg:min-h-0"
          />
          <span className="mt-1 block text-xs text-neutral-500">
            Writing and Speaking only improve with external feedback (Write &amp; Improve
            / examiner-style review) — self-scores run ~0.5–1.0 band high. Log per-skill
            results in your weekly band sheet.
          </span>
        </label>
      </div>
      <div className="mt-5 flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
        <button
          type="submit"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-white transition hover:bg-emerald-800 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none"
        >
          <Save className="size-4" aria-hidden /> Save settings
        </button>
        {saved && (
          <span role="status" className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700">
            <CheckCircle2 className="size-4" aria-hidden /> Saved
          </span>
        )}
        <span className="text-xs text-neutral-500">Syncs to Supabase when logged in.</span>
      </div>
    </form>
  );
}
