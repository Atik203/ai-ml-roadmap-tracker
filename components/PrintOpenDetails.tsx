"use client";

import { useEffect } from "react";

/**
 * Print support for collapsed <details> on Settings: opens every disclosure
 * inside <main> before printing, then restores only the ones that were closed.
 */
export default function PrintOpenDetails() {
  useEffect(() => {
    let closedBeforePrint: HTMLDetailsElement[] = [];

    const openForPrint = () => {
      const closed = Array.from(document.querySelectorAll<HTMLDetailsElement>("main details")).filter(
        (details) => !details.open,
      );
      for (const details of closed) {
        if (!closedBeforePrint.includes(details)) closedBeforePrint.push(details);
        details.open = true;
      }
    };

    const restoreAfterPrint = () => {
      for (const details of closedBeforePrint) details.open = false;
      closedBeforePrint = [];
    };

    window.addEventListener("beforeprint", openForPrint);
    window.addEventListener("afterprint", restoreAfterPrint);
    return () => {
      window.removeEventListener("beforeprint", openForPrint);
      window.removeEventListener("afterprint", restoreAfterPrint);
    };
  }, []);

  return null;
}
