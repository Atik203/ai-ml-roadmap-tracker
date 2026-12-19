"use client";

import { useEffect, useState } from "react";
import { Cloud, CloudOff, LogIn } from "lucide-react";
import { getSyncStatus, SYNC_EVENT } from "@/lib/progress";
import { useAuthEmail } from "@/lib/use-auth";
import AuthButton from "./AuthButton";
import SettingsDetails from "./SettingsDetails";

/**
 * Account & sync status card for Settings: makes local-only vs synced
 * explicit, surfaces failures and offers sign in / sign out (with the
 * device-clear confirmation in AuthButton).
 */
export default function AccountCard() {
  const { email, ready, configured } = useAuthEmail();
  const [online, setOnline] = useState(true);
  const [state, setState] = useState<"synced" | "pending" | "failed">("synced");

  useEffect(() => {
    const refresh = () => {
      setOnline(typeof navigator === "undefined" ? true : navigator.onLine);
      setState(getSyncStatus());
    };
    refresh();
    window.addEventListener(SYNC_EVENT, refresh);
    window.addEventListener("online", refresh);
    window.addEventListener("offline", refresh);
    return () => {
      window.removeEventListener(SYNC_EVENT, refresh);
      window.removeEventListener("online", refresh);
      window.removeEventListener("offline", refresh);
    };
  }, []);

  const status = !online
    ? "Offline — changes are saved on this device and sync when you reconnect."
    : state === "pending"
      ? "Syncing changes to your account…"
      : state === "failed"
        ? "Sync failed — your changes are saved on this device and will retry automatically."
        : email
          ? "Synced — your progress is stored in your account and this device."
          : configured
            ? "Saved on this device only — sign in to sync across devices."
            : "Local mode — progress is saved on this device.";

  return (
    <section className="rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink">Account &amp; sync</h2>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-3">
            {email ? <Cloud className="size-4 text-accent" aria-hidden /> : <CloudOff className="size-4 text-ink-4" aria-hidden />}
            {!ready ? "Checking session…" : email ? `Signed in as ${email}` : "Not signed in"}
          </p>
        </div>
        <AuthButton />
      </div>
      <p role="status" className="mt-3 text-sm leading-relaxed text-ink-3">
        {status}
      </p>
      <SettingsDetails summary="How sync works" className="mt-1.5">
        <p>
          Progress, reflections, DSA reviews, IELTS scores, settings and study logs sync per
          GitHub account. Signing out clears the copy on this device after confirmation;
          the account copy stays in Supabase and returns when you sign in again. Export a
          JSON backup from Backup &amp; export if you want a portable copy.
        </p>
      </SettingsDetails>
      {!email && configured && (
        <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-ink-4">
          <LogIn className="size-3.5" aria-hidden /> Sign-in is optional — everything works locally first.
        </p>
      )}
    </section>
  );
}
