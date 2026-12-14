import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const nextParam = searchParams.get("next") ?? "/";
  const next =
    nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/";

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return NextResponse.redirect(`${origin}/auth/auth-code-error`);
  }

  if (code) {
    const supabase = await createClient();
    const { error, data } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && data.user) {
      // Public by design: any GitHub user may sign in and follow the roadmap
      // with their own progress (RLS scopes every row to its owner, so users
      // cannot read or write each other's data). A deployment that wants a
      // single-user lock can set OWNER_ONLY_LOGIN=<github-login> in env.
      const ownerOnly = process.env.OWNER_ONLY_LOGIN?.trim().toLowerCase();
      if (ownerOnly) {
        const ghLogin =
          (data.user.user_metadata?.user_name as string | undefined)?.toLowerCase() ??
          null;
        if (ghLogin !== ownerOnly) {
          await supabase.auth.signOut();
          return NextResponse.redirect(`${origin}/auth/auth-code-error`);
        }
      }
      // Ensure the app_users row exists (FK target for progress tables).
      const { error: upsertError } = await supabase.from("app_users").upsert(
        {
          id: data.user.id,
          email: data.user.email ?? null,
          display_name:
            (data.user.user_metadata?.full_name as string | undefined) ??
            (data.user.user_metadata?.name as string | undefined) ??
            null,
          github_login:
            (data.user.user_metadata?.user_name as string | undefined) ?? null,
        },
        { onConflict: "id" },
      );
      if (upsertError) console.error("app_users upsert failed", upsertError);

      // Redirect only to this app: in production accept the Vercel-forwarded
      // host only when it is a vercel.app domain, otherwise the configured site
      // or the request origin. Never trust an arbitrary Host header.
      const isLocal = process.env.NODE_ENV === "development";
      const forwardedHost = request.headers.get("x-forwarded-host");
      const configuredSite = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
      let base = origin;
      if (!isLocal) {
        if (forwardedHost && /^(?:[a-z0-9-]+\.)*vercel\.app$/i.test(forwardedHost)) {
          base = `https://${forwardedHost}`;
        } else if (configuredSite) {
          base = configuredSite;
        }
      }
      return NextResponse.redirect(`${base}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/auth/auth-code-error`);
}
