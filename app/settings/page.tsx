import ExportProgress from "@/components/ExportProgress";
import SettingsForm from "@/components/SettingsForm";
import ImportProgress from "@/components/ImportProgress";
import IeltsScores from "@/components/IeltsScores";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Settings & backup" };

export default function SettingsPage() {
  return (
    <main id="main-content" className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <p className="text-[11px] font-bold tracking-[0.22em] text-emerald-700 uppercase">
        Settings
      </p>
      <h1 className="font-display mt-2 text-3xl font-semibold">Your study rhythm</h1>
      <p className="mt-2 max-w-xl text-neutral-600">
        Set your start date and a realistic weekly-hours target. The dashboard
        “Today” card follows your start date automatically.
      </p>

      <div className="mt-6">
        <SettingsForm />
      </div>

      <div className="mt-6">
        <IeltsScores />
      </div>

      <section className="mt-6 rounded-3xl border border-neutral-200/90 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-semibold">AI-native learning protocol</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-neutral-600">
          <li>
            <span className="font-semibold text-neutral-800">Attempt first (AI-off):</span> 20–30
            min solo or closed-book recall before using AI — required for core theory, DSA re-solves
            and checkpoint questions.
          </li>
          <li>
            <span className="font-semibold text-neutral-800">AI as tutor:</span> hint → skeleton →
            critique my attempt → full solution only after logging the attempt.
          </li>
          <li>
            <span className="font-semibold text-neutral-800">AI full-send + verify:</span> free
            generation for boilerplate/plumbing, but every output gets run, edge-tested and measured.
          </li>
          <li>
            Start a task (<span className="font-semibold text-neutral-800">In Progress</span>) and log your
            attempt before touching AI; marking{" "}
            <span className="font-semibold text-neutral-800">Done</span> then requires the
            attempt + verified-by reflection — blank is refused.{" "}
            <span className="font-semibold text-neutral-800">Known</span> skips a topic only with
            recorded evidence of prior mastery, and is counted separately from Done.
          </li>
        </ul>
      </section>

      <section className="mt-6 rounded-3xl border border-neutral-200/90 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-semibold">Backup &amp; export</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">
          Download every task status, your reflection notes (attempt / verified / Known evidence) and your settings as one JSON file. Stored progress
          also lives in Supabase when you’re logged in — this export is your portable backup — Import progress (JSON) restores it on any device or browser.
        </p>
        <div className="mt-4">
          <span className="flex flex-wrap gap-3"><ExportProgress /><ImportProgress /></span>
        </div>
      </section>
    </main>
  );
}
