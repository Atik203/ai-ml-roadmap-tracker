"use client";

import { useEffect, useState } from "react";
import { Download, Smartphone } from "lucide-react";
import SettingsDetails from "./SettingsDetails";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

/**
 * PWA install affordance: shows the real install button when the browser
 * fires beforeinstallprompt, otherwise platform-specific "Add to Home Screen"
 * instructions. Also explains what works offline.
 */
export default function InstallApp() {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- display-mode is browser-only, read after mount
    if (standalone) setInstalled(true);
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPromptEvent(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setPromptEvent(null);
      setMsg("App installed ✓");
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        {installed ? (
          <span className="chip chip-emerald">
            <Smartphone className="size-3" aria-hidden /> Installed as an app
          </span>
        ) : promptEvent ? (
          <button
            type="button"
            onClick={async () => {
              try {
                await promptEvent.prompt();
                const choice = await promptEvent.userChoice;
                setMsg(choice.outcome === "accepted" ? "Installing…" : "Install dismissed — you can install later from the browser menu.");
                setPromptEvent(null);
              } catch {
                setMsg("Install prompt is not available right now.");
              }
            }}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-emerald-700 px-4 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
          >
            <Download className="size-4" aria-hidden /> Install app
          </button>
        ) : (
          <span className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-dashed border-line-2 px-4 text-xs font-medium text-ink-3">
            <Smartphone className="size-4" aria-hidden /> Install from your browser menu
          </span>
        )}
        {msg && (
          <span role="status" className="text-sm font-medium text-accent">
            {msg}
          </span>
        )}
      </div>
      <p className="mt-3 text-xs leading-relaxed text-ink-4">
        <span className="font-semibold text-ink-3">iPhone/iPad:</span> Share → Add to Home Screen.{" "}
        <span className="font-semibold text-ink-3">Android/desktop:</span> browser menu → Install app.
      </p>
      <SettingsDetails summary="Install steps & offline behaviour" className="mt-0.5">
        <p>
          <span className="font-semibold text-ink-3">iPhone / iPad:</span> Share → Add to Home Screen.{" "}
          <span className="font-semibold text-ink-3">Android / desktop Chrome or Edge:</span> browser menu →
          Install app (or the install icon in the address bar). Once installed, the app shell
          and pages you have visited open offline; task completions, reflections and DSA
          reviews queue on this device and sync when you reconnect.
        </p>
      </SettingsDetails>
    </div>
  );
}
