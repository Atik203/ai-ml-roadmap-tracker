"use client";

import type { ReactNode } from "react";

/**
 * Tier-2 disclosure for Settings: a native <details> holding the full help
 * text behind a short, keyboard- and forced-colors-safe summary. The native
 * list-item marker is kept (no flex on <summary>), and no interactive
 * controls go inside the summary.
 */
export default function SettingsDetails({
  summary = "Details",
  children,
  className,
  id,
}: {
  summary?: string;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <details
      id={id}
      className={`text-xs leading-relaxed text-ink-4 ${className ?? ""}`.trim()}
    >
      <summary className="min-h-11 cursor-pointer py-2.5 text-xs leading-6 font-semibold text-ink-3 underline-offset-2 hover:text-accent hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none sm:min-h-9 sm:py-1.5">
        {summary}
      </summary>
      <div className="mt-1.5 border-l-2 border-line-2 pl-3 [&_code]:rounded [&_code]:bg-surface-2 [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-ink-2">
        {children}
      </div>
    </details>
  );
}
