"use client";

import { useEffect, useId, useState } from "react";
import { LogIn, LogOut } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { clearLocalProgress } from "@/lib/progress";
import { clearLocalSettings } from "@/lib/settings";
import Modal from "./Modal";
import { toast } from "sonner";

export default function AuthButton({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const titleId = useId();

  const clearDevice = () => {
    clearLocalProgress();
    clearLocalSettings();
  };

  // Sign-out clears device-local study data AFTER confirmation so a shared
  // browser does not leak the previous account's state into the next session.
  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await createClient().auth.signOut();
      clearDevice();
      setConfirmOpen(false);
      toast.success("Signed out", { description: "Device-local study data was cleared." });
    } catch (err) {
      console.error("sign out failed", err);
      setSigningOut(false);
    }
  };

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const supabase = createClient();
    const sync = async () => {
      const { data } = await supabase.auth.getSession();
      setEmail(data.session?.user?.email ?? null);
    };
    void sync();
    const sub = supabase.auth.onAuthStateChange(
      (_e: string, session: { user?: { email?: string } } | null) =>
        setEmail(session?.user?.email ?? null),
    ).data.subscription;
    return () => sub.unsubscribe();
  }, []);

  const confirmDialog = confirmOpen ? (
    <Modal labelledBy={titleId} onClose={() => (signingOut ? undefined : setConfirmOpen(false))}>
      <h3 id={titleId} className="text-base font-semibold text-ink">
        Sign out of this device?
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-ink-3">
        This removes the progress, reflections, DSA reviews, IELTS scores, settings,
        book/project checklists and study logs saved on this device. Your synced
        account data stays in Supabase and returns when you sign in again. Export a
        JSON backup first if you want a local copy.
      </p>
      <div className="mt-5 flex justify-end gap-2">
        <button
          type="button"
          disabled={signingOut}
          onClick={() => setConfirmOpen(false)}
          className="inline-flex min-h-11 items-center rounded-full border border-line-2 px-4 text-sm font-semibold text-ink-2 transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={signingOut}
          onClick={() => void handleSignOut()}
          className="inline-flex min-h-11 items-center rounded-full bg-emerald-700 px-4 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        >
          {signingOut ? "Signing out…" : "Sign out & clear device"}
        </button>
      </div>
    </Modal>
  ) : null;

  if (compact) {
    if (!isSupabaseConfigured) {
      return (
        <span
          title="Login · setup pending"
          className="grid size-11 cursor-not-allowed place-items-center rounded-full border border-white/20 text-white/50"
        >
          <LogIn className="size-4" aria-hidden />
        </span>
      );
    }
    if (email) {
      return (
        <>
          <button
            type="button"
            title={`Signed in as ${email} — sign out`}
            aria-label={`Signed in as ${email}. Sign out`}
            onClick={() => setConfirmOpen(true)}
            className="grid size-11 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none"
          >
            <LogOut className="size-4" aria-hidden />
          </button>
          {confirmDialog}
        </>
      );
    }
    return (
      <button
        type="button"
        title="Continue with GitHub"
        aria-label="Continue with GitHub"
        onClick={() =>
          void createClient().auth.signInWithOAuth({
            provider: "github",
            options: { redirectTo: `${window.location.origin}/auth/callback` },
          })
        }
        className="grid size-11 place-items-center rounded-full bg-emerald-500 text-emerald-950 transition hover:bg-emerald-400 focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none"
      >
        <LogIn className="size-4" aria-hidden />
      </button>
    );
  }

  if (!isSupabaseConfigured) {
    return (
      <span className="inline-flex min-h-11 w-full cursor-not-allowed items-center justify-center gap-2 rounded-full border border-white/15 px-3 text-xs text-white/50">
        <LogIn className="size-3.5" aria-hidden /> Login · setup pending
      </span>
    );
  }

  if (email) {
    return (
      <>
        <span className="flex w-full flex-col gap-2">
          <span className="truncate text-xs text-white/70" title={email}>
            {email}
          </span>
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full bg-white/10 px-3 text-xs font-medium text-white transition hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none"
          >
            <LogOut className="size-3.5" aria-hidden /> Sign out
          </button>
        </span>
        {confirmDialog}
      </>
    );
  }

  return (
    <button
      type="button"
      onClick={() =>
        void createClient().auth.signInWithOAuth({
          provider: "github",
          options: { redirectTo: `${window.location.origin}/auth/callback` },
        })
      }
      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-emerald-500 px-3.5 text-xs font-semibold text-emerald-950 transition hover:bg-emerald-400 focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none"
    >
      <LogIn className="size-3.5" aria-hidden /> Continue with GitHub
    </button>
  );
}
