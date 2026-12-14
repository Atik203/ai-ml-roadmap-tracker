"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Home, RotateCcw } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="main-content" className="mx-auto w-full max-w-xl px-4 py-16 text-center sm:px-6">
      <p className="text-[11px] font-bold tracking-[0.22em] text-accent uppercase">Something went wrong</p>
      <h1 className="font-display mt-2 text-3xl font-semibold text-ink">This page hit a snag</h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-3">
        Your saved progress is safe on this device. Try loading the page again — if it keeps
        failing, head back to the dashboard or open Settings → Backup to export a JSON copy.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-emerald-700 px-5 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
        >
          <RotateCcw className="size-4" aria-hidden /> Try again
        </button>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line-2 bg-surface px-5 text-sm font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
        >
          <Home className="size-4" aria-hidden /> Back to dashboard
        </Link>
      </div>
    </main>
  );
}
