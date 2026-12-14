import ExportProgress from "@/components/ExportProgress";
import SettingsForm from "@/components/SettingsForm";

export default function SettingsPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <p className="text-[11px] font-bold tracking-[0.22em] text-emerald-700 uppercase">
        Settings
      </p>
      <h1 className="font-display mt-2 text-3xl font-semibold">Your study rhythm</h1>
      <p className="mt-2 max-w-xl text-neutral-600">
        Set your Month 1 start date and a realistic weekly-hours target. The dashboard
        “Today” card follows your start date automatically.
      </p>

      <div className="mt-6">
        <SettingsForm />
      </div>

      <section className="mt-6 rounded-3xl border border-neutral-200/90 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="font-semibold">Backup &amp; export</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">
          Download every task status and your settings as one JSON file. Stored progress
          also lives in Supabase when you’re logged in — this export is your portable backup.
        </p>
        <div className="mt-4">
          <ExportProgress />
        </div>
      </section>
    </main>
  );
}
