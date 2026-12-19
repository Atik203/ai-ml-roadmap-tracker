"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

/**
 * Single source of truth for modal overlays. Only the topmost layer handles
 * Escape; every other Escape consumer was removed so two dialogs can never
 * close at once. One document listener is installed lazily (first layer) and
 * removed when the stack empties.
 */
type Layer = { id: symbol; onEscape: () => void };

const layers: Layer[] = [];
const listeners = new Set<() => void>();
let installed = false;

function notify(): void {
  for (const listener of listeners) listener();
}

function onKeyDown(event: KeyboardEvent): void {
  if (event.key !== "Escape" || layers.length === 0) return;
  event.preventDefault();
  event.stopPropagation();
  layers[layers.length - 1].onEscape();
}

function ensureListener(): void {
  if (installed || typeof document === "undefined") return;
  document.addEventListener("keydown", onKeyDown);
  installed = true;
}

function removeListenerIfEmpty(): void {
  if (!installed || layers.length > 0 || typeof document === "undefined") return;
  document.removeEventListener("keydown", onKeyDown);
  installed = false;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Register an active overlay; `isTop` tells it whether it owns Escape/focus. */
export function useOverlayLayer(active: boolean, onEscape: () => void): { isTop: boolean } {
  const idRef = useRef<symbol>(Symbol("overlay-layer"));
  const onEscapeRef = useRef(onEscape);

  useEffect(() => {
    onEscapeRef.current = onEscape;
  }, [onEscape]);

  useEffect(() => {
    if (!active) return;
    const layer: Layer = {
      id: idRef.current,
      // The ref indirection keeps the registered callback stable across
      // re-renders without re-registering the layer.
      onEscape: () => onEscapeRef.current(),
    };
    layers.push(layer);
    ensureListener();
    notify();
    return () => {
      const index = layers.indexOf(layer);
      if (index !== -1) layers.splice(index, 1);
      notify();
      removeListenerIfEmpty();
    };
  }, [active]);

  const isTop = useSyncExternalStore(
    subscribe,
    () => layers.length > 0 && layers[layers.length - 1].id === idRef.current,
    () => false,
  );
  return { isTop: active && isTop };
}

let inertCount = 0;
let savedOverflow: string | null = null;

/**
 * Make the app shell inert and lock body scroll while any overlay is active.
 * Both are ref-counted so stacked overlays restore state exactly once.
 * Dialogs/toasts rendered outside #app-shell (portals, sonner) stay live.
 */
export function useInertBackground(active: boolean): void {
  useEffect(() => {
    if (!active) return;
    if (inertCount === 0) {
      savedOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      const shell = document.getElementById("app-shell");
      if (shell) shell.inert = true;
    }
    inertCount += 1;
    return () => {
      inertCount -= 1;
      if (inertCount === 0) {
        document.body.style.overflow = savedOverflow ?? "";
        savedOverflow = null;
        const shell = document.getElementById("app-shell");
        if (shell) shell.inert = false;
      }
    };
  }, [active]);
}
