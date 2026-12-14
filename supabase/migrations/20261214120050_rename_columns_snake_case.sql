-- Rename Prisma camelCase columns to snake_case (matches @map in schema.prisma
-- and the RLS migration that follows). The init migration already applied
-- with camelCase columns, so this migration renames them in place.

alter table public.app_users rename column "displayName" to display_name;
alter table public.app_users rename column "githubLogin" to github_login;
alter table public.app_users rename column "createdAt" to created_at;

alter table public.task_progress rename column "userId" to user_id;
alter table public.task_progress rename column "taskId" to task_id;
alter table public.task_progress rename column "actualMinutes" to actual_minutes;
alter table public.task_progress rename column "completedAt" to completed_at;
alter table public.task_progress rename column "updatedAt" to updated_at;
alter table public.task_progress rename column "createdAt" to created_at;

alter table public.daily_logs rename column "userId" to user_id;
alter table public.daily_logs rename column "createdAt" to created_at;
alter table public.daily_logs rename column "updatedAt" to updated_at;

alter table public.dsa_attempts rename column "userId" to user_id;
alter table public.dsa_attempts rename column "problemSlug" to problem_slug;
alter table public.dsa_attempts rename column "failureMode" to failure_mode;
alter table public.dsa_attempts rename column "nextReview" to next_review;
alter table public.dsa_attempts rename column "updatedAt" to updated_at;
alter table public.dsa_attempts rename column "createdAt" to created_at;

alter table public.ielts_scores rename column "userId" to user_id;
alter table public.ielts_scores rename column "createdAt" to created_at;

alter table public.lab_runs rename column "userId" to user_id;
alter table public.lab_runs rename column "taskId" to task_id;
alter table public.lab_runs rename column "runLabel" to run_label;
alter table public.lab_runs rename column "createdAt" to created_at;

alter table public.monthly_gates rename column "userId" to user_id;
alter table public.monthly_gates rename column "repairNote" to repair_note;
alter table public.monthly_gates rename column "updatedAt" to updated_at;

alter table public.user_settings rename column "userId" to user_id;
alter table public.user_settings rename column "startDate" to start_date;
alter table public.user_settings rename column "updatedAt" to updated_at;
