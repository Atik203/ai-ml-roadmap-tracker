import Link from "next/link";
import { ArrowRight, Home } from "lucide-react";

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="mx-auto w-full max-w-xl px-4 py-16 text-center sm:px-6"
    >
      <p className="text-[11px] font-bold tracking-[0.22em] text-emerald-700 uppercase">
        404
      </p>
      <h1 className="font-display mt-2 text-3xl font-semibold">Page not found</h1>
      <p className="mt-3 text-sm leading-relaxed text-neutral-600">
        That week or page doesn’t exist in this roadmap. Weeks run 1–32 (Months 1–8).
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none"
        >
          <Home className="size-4" aria-hidden /> Back to dashboard
        </Link>
        <Link
          href="/week/1"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-neutral-300 bg-white px-5 py-2.5 text-sm font-semibold text-neutral-700 transition hover:border-emerald-600 hover:text-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none"
        >
          Start at Week 1 <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </main>
  );
}
