"use client";

import { useCallback, useEffect, useRef, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { useInertBackground, useOverlayLayer } from "@/lib/overlay-stack";

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Accessible modal dialog used across the app: traps Tab focus, closes on
 * Escape / backdrop click, and restores focus on unmount. Escape and body
 * scroll / inert are owned by lib/overlay-stack so only the top layer reacts.
 * Render it conditionally (`{open && <Modal …>}`); it is always "open" while mounted.
 */
export default function Modal({
  labelledBy,
  describedBy,
  onClose,
  children,
  className = "",
  initialFocusRef,
}: {
  labelledBy: string;
  describedBy?: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
  initialFocusRef?: RefObject<HTMLElement | null>;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Stable wrapper: the registry keeps this function in a ref, so callers may
  // pass a fresh onClose every render without re-registering the layer.
  const { isTop } = useOverlayLayer(true, () => onCloseRef.current());
  useInertBackground(true);

  const focusables = useCallback((): HTMLElement[] => {
    const panel = panelRef.current;
    if (!panel) return [];
    return Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (el) => el.offsetParent !== null || el === document.activeElement,
    );
  }, []);

  useEffect(() => {
    restoreRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const panel = panelRef.current;
    const initial = initialFocusRef?.current ?? focusables()[0] ?? panel;
    initial?.focus();

    return () => {
      // Restore focus to whatever opened the dialog (if it still exists).
      restoreRef.current?.focus?.();
    };
    // initialFocusRef is a stable ref object from the caller
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // A lower dialog must never steal Tab from the topmost one.
    if (!isTop) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const items = focusables();
      if (!items.length) {
        e.preventDefault();
        panelRef.current?.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      const panel = panelRef.current;
      if (e.shiftKey && (active === first || !panel?.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !panel?.contains(active))) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isTop, focusables]);

  if (typeof document === "undefined") return null;

  // A caller-provided max-w-* class replaces the compact default width
  // (Tailwind output order, not class order, decides which would otherwise win).
  const hasMaxWidth = /(^|\s)max-w-/.test(className);

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onCloseRef.current();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        tabIndex={-1}
        className={`max-h-[90vh] w-full ${hasMaxWidth ? "" : "max-w-md"} overflow-y-auto rounded-3xl bg-surface p-5 text-ink shadow-2xl outline-none sm:p-6 ${className}`}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}
