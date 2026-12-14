import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const nextParam = searchParams.get("next") ?? "/";
  const next =
    nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/";

  if (code) {
    const supabase = await createClient();
    const { error, data } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && data.user) {
      // Owner allowlist (server-side, defence-in-depth): only listed GitHub
      // logins get a session. RLS alone would give ANY GitHub user a writable
      // namespace. Override via OWNER_GITHUB_LOGINS (comma-separated).
      const allowed = (process.env.OWNER_GITHUB_LOGINS ?? "Atik203")
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
      const ghLogin =
        (data.user.user_metadata?.user_name as string | undefined)?.toLowerCase() ??
        null;
      if (!ghLogin || !allowed.includes(ghLogin)) {
        await supabase.auth.signOut();
        return NextResponse.redirect(`${origin}/auth/auth-code-error`);
      }
      // Ensure the app_users row exists (FK target for progress tables).
      await supabase.from("app_users").upsert(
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
      const forwardedHost = request.headers.get("x-forwarded-host");
      const isLocal = process.env.NODE_ENV === "development";
      if (isLocal) return NextResponse.redirect(`${origin}${next}`);
      if (forwardedHost)
        return NextResponse.redirect(`https://${forwardedHost}${next}`);
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/auth/auth-code-error`);
}
