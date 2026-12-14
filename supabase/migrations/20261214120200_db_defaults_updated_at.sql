-- Deep-audit P0 fix (2026-12-14): live task_progress/user_settings had 0 rows.
-- id / updated_at are NOT NULL with no defaults (Prisma @default(cuid())/@updatedAt
-- never fire because runtime uses Supabase JS, not Prisma), so every JS upsert
-- was rejected NOT NULL and failed silently. Add DB defaults + updated_at
-- trigger so any writer (JS now supplies values too) works.

alter table public.task_progress alter column id set default gen_random_uuid()::text;
alter table public.task_progress alter column updated_at set default now();
alter table public.user_settings alter column id set default gen_random_uuid()::text;
alter table public.user_settings alter column updated_at set default now();
alter table public.daily_logs alter column id set default gen_random_uuid()::text;
alter table public.daily_logs alter column updated_at set default now();
alter table public.dsa_attempts alter column id set default gen_random_uuid()::text;
alter table public.dsa_attempts alter column updated_at set default now();
alter table public.monthly_gates alter column id set default gen_random_uuid()::text;
alter table public.monthly_gates alter column updated_at set default now();

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_task_progress_updated_at on public.task_progress;
create trigger trg_task_progress_updated_at
  before update on public.task_progress
  for each row execute function public.set_updated_at();

drop trigger if exists trg_user_settings_updated_at on public.user_settings;
create trigger trg_user_settings_updated_at
  before update on public.user_settings
  for each row execute function public.set_updated_at();

drop trigger if exists trg_daily_logs_updated_at on public.daily_logs;
create trigger trg_daily_logs_updated_at
  before update on public.daily_logs
  for each row execute function public.set_updated_at();

drop trigger if exists trg_dsa_attempts_updated_at on public.dsa_attempts;
create trigger trg_dsa_attempts_updated_at
  before update on public.dsa_attempts
  for each row execute function public.set_updated_at();

drop trigger if exists trg_monthly_gates_updated_at on public.monthly_gates;
create trigger trg_monthly_gates_updated_at
  before update on public.monthly_gates
  for each row execute function public.set_updated_at();

-- Bound user-writable payload sizes (quota defence; reflection notes are short JSON).
alter table public.task_progress
  add constraint task_progress_note_len check (note is null or char_length(note) <= 20000);
alter table public.task_progress
  add constraint task_progress_task_id_len check (char_length(task_id) <= 300);
