import type { Metadata } from "next";
import ExportProgress from "@/components/ExportProgress";
import ExportMarkdown from "@/components/ExportMarkdown";
import ImportProgress from "@/components/ImportProgress";
import IeltsScores from "@/components/IeltsScores";
import IeltsWritingCoach from "@/components/IeltsWritingCoach";
import LocalIeltsCourseCard from "@/components/LocalIeltsCourseCard";
import CalendarExport from "@/components/CalendarExport";
import InstallApp from "@/components/InstallApp";
import SettingsForm from "@/components/SettingsForm";
import SettingsDetails from "@/components/SettingsDetails";
import PrintOpenDetails from "@/components/PrintOpenDetails";
import AccountCard from "@/components/AccountCard";

export const metadata: Metadata = {
  title: "Settings & backup",
  description:
    "Set your start date, weekly hours target and IELTS target band; back up progress as JSON or Markdown, export your schedule to a calendar, and install the app.",
  alternates: { canonical: "/settings" },
};

export default function SettingsPage() {
  return (
    <main id="main-content" className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <PrintOpenDetails />
      <p className="text-xs font-bold tracking-[0.22em] text-accent uppercase">Settings</p>
      <h1 className="font-display mt-2 text-3xl font-semibold text-ink">Your study rhythm</h1>
      <p className="mt-2 max-w-2xl leading-relaxed text-ink-3">
        Set your start date, weekly hours target, IELTS target band and study-day layout — the
        dashboard opens on today’s tasks, and your momentum, pace projection and catch-up plan
        follow automatically. The default block week fits 3 subjects per day; switch to the
        original balanced layout anytime without losing progress.
      </p>

      <nav
        aria-label="Settings sections"
        className="no-print sticky top-[65px] z-20 mt-5 -mx-4 overflow-x-auto border-y border-line bg-page/90 px-4 py-2 backdrop-blur [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:top-0"
      >
        <ul className="flex gap-1.5 text-xs font-semibold">
          {[
            ["study", "Study"],
            ["account", "Account"],
            ["ielts", "IELTS"],
            ["protocol", "AI protocol"],
            ["backup", "Backup"],
            ["app", "App"],
          ].map(([id, label]) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className="inline-flex min-h-9 items-center rounded-full px-3 text-ink-2 ring-1 ring-line transition hover:text-accent hover:ring-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div id="study" className="mt-6 scroll-mt-28">
        <SettingsForm />
      </div>

      <div id="account" className="mt-6 scroll-mt-28">
        <AccountCard />
      </div>

      <div id="ielts" className="mt-6 grid scroll-mt-28 gap-6">
        <IeltsScores />
        <LocalIeltsCourseCard />
        <IeltsWritingCoach />
      </div>

      <section id="protocol" className="mt-6 scroll-mt-28 rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-6">
        <h2 className="font-display text-xl font-semibold text-ink">AI-native learning protocol</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink-3">
          <li>
            <span className="font-semibold text-ink-2">Attempt first (AI-off):</span> 20–30
            min solo or closed-book recall before using AI.
          </li>
          <li>
            <span className="font-semibold text-ink-2">AI as tutor:</span> hint → skeleton →
            critique → full solution, only after your attempt.
          </li>
          <li>
            <span className="font-semibold text-ink-2">AI full-send + verify:</span> boilerplate/plumbing
            only — still run, edge-test and measure every output.
          </li>
          <li>
            <span className="font-semibold text-ink-2">In Progress / Done / Known:</span> log your
            attempt before AI; Done and Known both require recorded evidence.
          </li>
        </ul>
        <SettingsDetails summary="Full protocol examples" className="mt-3">
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <span className="font-semibold text-ink-2">Attempt first (AI-off):</span> 20–30
              min solo or closed-book recall before using AI — required for core theory, DSA re-solves
              and checkpoint questions.
            </li>
            <li>
              <span className="font-semibold text-ink-2">AI as tutor:</span> hint → skeleton →
              critique my attempt → full solution only after logging the attempt. Use “Copy AI-tutor
              prompt” on any In Progress task to start from your own attempt.
            </li>
            <li>
              <span className="font-semibold text-ink-2">AI full-send + verify:</span> free
              generation for boilerplate/plumbing, but every output gets run, edge-tested and measured.
            </li>
            <li>
              Start a task (<span className="font-semibold text-ink-2">In Progress</span>) and log your
              attempt before touching AI; marking{" "}
              <span className="font-semibold text-ink-2">Done</span> now opens a short gate asking for
              the attempt + verified-by reflection — blank is refused.{" "}
              <span className="font-semibold text-ink-2">Known</span> skips a topic only with
              recorded evidence of prior mastery, and is counted separately from Done.
            </li>
          </ul>
        </SettingsDetails>
      </section>

      <section id="backup" className="mt-6 scroll-mt-28 rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-6">
        <h2 className="font-display text-xl font-semibold text-ink">Backup &amp; export</h2>
        <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-ink-3">
          One JSON file backs up everything; import restores it on any device.
        </p>
        <SettingsDetails summary="What the backup & exports contain" className="mt-0.5 max-w-3xl">
          <p>
            Download everything as one JSON file — task statuses, reflections and Known evidence,
            settings, DSA reviews, IELTS scores, activity + focus logs, weekly reviews, and
            book/project checklists. Import restores it on any device and pushes it to your account
            when logged in. The Markdown export builds a portable study log; the calendar export
            turns your start date into 224 all-day events.
          </p>
        </SettingsDetails>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <ExportProgress />
          <ImportProgress />
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <ExportMarkdown />
          <CalendarExport />
        </div>
      </section>

      <section id="app" className="mt-6 scroll-mt-28 rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-6">
        <h2 className="font-display text-xl font-semibold text-ink">App &amp; offline</h2>
        <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-ink-3">
          Install the tracker as an app for a full-screen, offline-capable shell. Progress edits
          queue on this device and sync automatically when you reconnect.
        </p>
        <div className="mt-4">
          <InstallApp />
        </div>
      </section>
    </main>
  );
}
