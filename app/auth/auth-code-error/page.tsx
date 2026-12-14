import Link from "next/link";

export default function AuthCodeError() {
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-16 text-center">
      <h1 className="font-display text-2xl font-semibold">Login didn’t finish</h1>
      <p className="mt-3 text-sm leading-relaxed text-neutral-600">
        The sign-in code was missing or expired. This usually means the GitHub OAuth
        app or Supabase redirect URLs are not configured yet for this domain — or the
        login took too long. Try again from the sidebar.
      </p>
      <Link
        href="/"
        className="mt-6 inline-block rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
      >
        Back to dashboard
      </Link>
    </main>
  );
}
