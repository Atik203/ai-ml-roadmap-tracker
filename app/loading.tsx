export default function Loading() {
  return (
    <main id="main-content" aria-busy="true" className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <span role="status" className="sr-only">
        Loading…
      </span>
      <div aria-hidden="true" className="animate-pulse">
        <div className="h-4 w-32 rounded bg-neutral-300/70" />
        <div className="mt-3 h-9 w-2/3 max-w-md rounded bg-neutral-300/70" />
        <div className="mt-3 h-4 w-1/2 max-w-sm rounded bg-neutral-300/50" />
        <div className="mt-8 space-y-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="rounded-2xl border border-neutral-200/90 bg-white p-5">
              <div className="h-3 w-40 rounded bg-neutral-200" />
              <div className="mt-3 h-4 w-3/4 rounded bg-neutral-200" />
              <div className="mt-2 h-3 w-1/2 rounded bg-neutral-100" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
