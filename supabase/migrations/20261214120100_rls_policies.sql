-- Row Level Security: every user-generated row is private to its owner.
-- Runtime access goes through Supabase Auth (authenticated role) + RLS.

alter table public.app_users enable row level security;
alter table public.task_progress enable row level security;
alter table public.daily_logs enable row level security;
alter table public.dsa_attempts enable row level security;
alter table public.ielts_scores enable row level security;
alter table public.lab_runs enable row level security;
alter table public.monthly_gates enable row level security;
alter table public.user_settings enable row level security;

grant select, insert, update on public.app_users to authenticated;
grant select, insert, update, delete
  on public.task_progress, public.daily_logs, public.dsa_attempts,
     public.ielts_scores, public.lab_runs, public.monthly_gates,
     public.user_settings
  to authenticated;

-- app_users: a user may only see/create/update their own profile row.
create policy "users view own profile"
  on public.app_users for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "users insert own profile"
  on public.app_users for insert
  to authenticated
  with check ((select auth.uid()) = id);

create policy "users update own profile"
  on public.app_users for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- user-owned tables: full access only to own rows.
create policy "users own task_progress"
  on public.task_progress for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "users own daily_logs"
  on public.daily_logs for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "users own dsa_attempts"
  on public.dsa_attempts for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "users own ielts_scores"
  on public.ielts_scores for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "users own lab_runs"
  on public.lab_runs for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "users own monthly_gates"
  on public.monthly_gates for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "users own user_settings"
  on public.user_settings for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
