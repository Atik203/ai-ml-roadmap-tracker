"use client";

import { useEffect, useState } from "react";
import { LogIn, LogOut } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { clearLocalProgress } from "@/lib/progress";
import { clearLocalSettings } from "@/lib/settings";

export default function AuthButton({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState<string | null>(null);

  // Sign out clears device-local progress/settings so a shared browser does
  // not leak the previous account's state into the next session.
  const handleSignOut = async () => {
    await createClient().auth.signOut();
    clearLocalProgress();
    clearLocalSettings();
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
        <button
          type="button"
          title={`Signed in as ${email} — sign out`}
          aria-label={`Signed in as ${email}. Sign out`}
          onClick={() => void handleSignOut()}
          className="grid size-11 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none"
        >
          <LogOut className="size-4" aria-hidden />
        </button>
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
      <span className="inline-flex cursor-not-allowed items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 text-xs text-white/50">
        <LogIn className="size-3.5" aria-hidden /> Login · setup pending
      </span>
    );
  }

  if (email) {
    return (
      <span className="inline-flex items-center gap-2">
        <span className="max-w-36 truncate text-xs text-white/70" title={email}>
          {email}
        </span>
        <button
          type="button"
          onClick={() => void handleSignOut()}
          className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none"
        >
          <LogOut className="size-3.5" aria-hidden /> Sign out
        </button>
      </span>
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
      className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-emerald-950 transition hover:bg-emerald-400 focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none"
    >
      <LogIn className="size-3.5" aria-hidden /> Continue with GitHub
    </button>
  );
}
