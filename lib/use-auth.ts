"use client";

import { useEffect, useState } from "react";
import { createClient, isSupabaseConfigured } from "./supabase/client";

/** Shared auth-session hook (email + ready), used by the sidebar and account cards. */
export function useAuthEmail() {
  const [email, setEmail] = useState<string | null>(null);
  const [ready, setReady] = useState(!isSupabaseConfigured);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const supabase = createClient();
    const sync = async () => {
      const { data } = await supabase.auth.getSession();
      setEmail(data.session?.user?.email ?? null);
      setReady(true);
    };
    void sync();
    const sub = supabase.auth.onAuthStateChange(
      (_e: string, session: { user?: { email?: string } } | null) => {
        setEmail(session?.user?.email ?? null);
        setReady(true);
      },
    ).data.subscription;
    return () => sub.unsubscribe();
  }, []);

  return { email, ready, configured: isSupabaseConfigured };
}
