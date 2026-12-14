"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useTodayPosition } from "@/lib/today";

/**
 * Marks the current week's card on the dashboard (`data-current="true"`)
 * so CSS can spotlight it without turning the whole week grid into JS.
 */
export default function CurrentWeekSpotlight() {
  const pos = useTodayPosition();
  const pathname = usePathname();
  useEffect(() => {
    if (!pos.week) return;
    const el = document.querySelector<HTMLElement>(`[data-week="${pos.week}"]`);
    if (!el) return;
    const month = Math.floor((pos.week - 1) / 4) + 1;
    const monthEl = el.closest<HTMLElement>(`[data-month="${month}"]`);
    el.setAttribute("data-current", "true");
    monthEl?.setAttribute("data-current", "true");
    return () => {
      el.removeAttribute("data-current");
      monthEl?.removeAttribute("data-current");
    };
  }, [pos.week, pathname]);
  return null;
}
