"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/view-prefs";

export default function ThemeToggle({
  variant = "sidebar",
}: {
  variant?: "sidebar" | "icon";
}) {
  const { theme, mounted, toggleTheme } = useTheme();
  const isDark = mounted && theme === "dark";
  const label = isDark ? "Switch to light theme" : "Switch to dark theme";

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={label}
        title={label}
        className="grid size-11 place-items-center rounded-full text-white/80 transition hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none"
      >
        {isDark ? <Sun className="size-4" aria-hidden /> : <Moon className="size-4" aria-hidden />}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-white/15 px-3 text-xs font-medium text-white/80 transition hover:border-white/30 hover:bg-white/5 hover:text-white focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none"
    >
      {isDark ? <Sun className="size-3.5" aria-hidden /> : <Moon className="size-3.5" aria-hidden />}
      {isDark ? "Light theme" : "Dark theme"}
    </button>
  );
}
