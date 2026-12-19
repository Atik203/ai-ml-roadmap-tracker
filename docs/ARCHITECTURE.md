# Architecture — AI/ML Roadmap Tracker

## Stack (verified live 2026-12-15)

| Layer | Choice | Notes |
|---|---|---|
| Repo | GitHub **public** `Atik203/ai-ml-roadmap-tracker` | Content + labs + app in one monorepo; book PDFs never committed (gitignored) |
| Frontend/backend | Next.js 16 (App Router, React 19, TypeScript, Tailwind CSS 4) on Vercel | No separate backend service; Route Handlers for `/auth/callback` + `/search-index` |
| Database | Supabase Postgres; **Prisma schema/migrations** (SQL applied via Supabase CLI), runtime via Supabase JS + RLS | Project ref `qljnxpexkifggplouxei`, region `ap-southeast-1`; migrations applied 2026-12-14 |
| Auth | Supabase Auth, GitHub provider, **open to any GitHub user** (RLS per-user isolation; optional `OWNER_ONLY_LOGIN` env lock) | Callback allowlists vercel.app hosts / configured site; never trusts an arbitrary host header |
| Storage | Not used (local-first) | Speaking recordings/artifacts are a possible future addition |
| UI | Tailwind CSS 4 + semantic CSS-variable theme (warm paper / deep forest dark), no shadcn | Editorial display/body type, mobile-first day view, print styles |
| Distribution | PWA (manifest + `public/sw.js` offline shell) | Installable; visited pages/assets cached; RSC data requests never intercepted; `/search-index` is network-first with cache fallback (cache version `roadmap-v2`) |
| Feedback | sonner toasts (bottom-right) | Success/error/loading for exports, saves, imports, reviews and local-course actions |

Secrets live only in: local `.env.local` (gitignored), Windows user env
(`SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD`), Supabase dashboard, Vercel env vars.
Never in chat or git. Book PDFs stay local in `E:\ROADMAP\Books\Buy` — the repo stores
only section/page metadata.

## Content model (single source of truth: versioned JSON in `content/`)

`Book → Chapter → Section` (edition-locked printed + PDF page ranges, est. minutes,
required/skim/reference) · `Month → Week → Day → Task` (type, plannedMinutes, subSteps[],
bookRef, labPath, resources[], doneWhen[], checkpoint[]) · `ResourceLink`
(leetcode, youtube with `startSec`/`endSec`, docs, dataset, IELTS official, local-book).

Week JSON also carries `checkpointQuestions`, `minimumViableWeek`, `interviewFocus`,
`labSetup/labBaseline/labMetric`, `weekBudgetMinutes` and `budgetReconciliation`.
Content files use stable slug IDs; the app reads them server-side at runtime
(`lib/content.ts`) — there is no seeding step. Fixes ship as git commits.

**Study-day layout:** content JSON keeps the canonical Balanced days untouched. A generated
`content/block-schedule.json` maps week → day → ordered task IDs for the default **Block week**
layout (2–3 subjects/day). See [BLOCK-SCHEDULE.md](./BLOCK-SCHEDULE.md) and the generator
`scripts/build_block_schedule.py --write|--check`. `user_settings.schedule` JSONB also stores
`scheduleMode` (`block` default / `balanced`), included in JSON backups.

### Per-user state (local-first)

Postgres: `task_progress` (status + JSON note with attempt/verified/Known evidence),
`dsa_attempts` (`problem_slug` = roadmap taskId by design; `next_review`),
`ielts_scores`, `user_settings`, gate/lab tables. RLS scopes every row to `auth.uid()`.

Browser stores (single source of keys in `lib/storage-keys.ts`): progress + notes + LWW
metadata, persistent sync outboxes (progress + reviews), DSA review entries with interval
step/reps, IELTS scores + draft, activity log, focus-seconds log, weekly reviews, book
chapter progress, project checks/artifacts, quiz results, view prefs and theme.

Sync is local-first: mutations write localStorage first, then upsert; failures (and
offline writes) go to a **persistent outbox** that retries on `online`, on a 15 s timer
while failed, and on login. Merge is last-write-wins by per-task timestamp; sign-out
clears all per-account device data after confirmation (device theme/density are kept).

### Progress definition

Progress rings/bars/percentages count **required work only**: `type !== "rest"` and
`!optional` (1,016 of 1,066 tasks). **Done + Known = complete**; Known is also reported
separately so it is never conflated with Done. Rest days and optional flex tasks remain
visible in the plan but cannot hold a week below 100%.

## Views

- **Dashboard (`/`)** — hero, start-date-driven Today list with inline status controls,
  momentum band (13-week activity heatmap/streak, pace projection from the weekly-hours
  target, focus log, catch-up planner, share card), DSA spaced-review queue with recall
  grading, full 32-week map with current-week spotlight, book library with shelf filters
  and chapter trackers.
- **Week (`/week/[week]`)** — statically generated page with goal/key-model/artifact/lab-setup
  cards, day overview, sticky day rail with today/complete markers, task cards (density +
  hide-completed controls, exact pages, lab/Colab/raw links, YouTube facade, copy-tutor
  prompt, focus timer, status/reflection dialogs), interview focus + minimum-viable week,
  timed checkpoint quiz, weekly review journal. A client `WeekPlan` island renders the active
  study-day layout (Block week default or Balanced) with a layout badge linking to Settings.
- **Portfolio projects (`/projects`)** — Tier 1 capstone milestones + Tier 2 monthly
  briefs as checklists with artifact links; portfolio readiness + next action; status toggles.
- **Settings & backup (`/settings`)** — start date, weekly-hours + IELTS target, study-day
  layout (Block week vs Balanced week), account & sync status, IELTS
  scores/trend/calculator/writing drill, JSON backup/restore, Markdown study-log export,
  `.ics` calendar export, PWA install.
- **System routes** — `/auth/callback`, `/auth/auth-code-error`, `/search-index` (lazy
  command-palette index), `/manifest.webmanifest`, `/sitemap.xml`, `/robots.txt`,
  `/opengraph-image`, `/week/[week]/opengraph-image`, `/sw.js`, `/offline.html`.

## Security & a11y

HSTS, frame denial, nosniff, referrer + permissions policies; OAuth callback validates
`next` and host; RLS on all tables; no `dangerouslySetInnerHTML`/eval. Skip link, landmarks,
focus-visible rings (including forced-colors), modal focus trap/restore, roving status
toggles, labelled progress/rings, reduced-motion CSS, 44 px touch targets on mobile, and
semantic light/dark contrast tokens.

## Status

Complete (2026-12-15): all 32 weeks live and hardened by the seven-track audit wave.
2026-12-17: default Block week study layout (3 subjects/day, content unchanged) with Balanced
fallback in Settings; schedule invariants covered by `npm test` and `scripts/build_block_schedule.py --check`.
Lengthy week pages are mitigated by compact/hide-completed views and `content-visibility`;
an adaptive re-planning engine and broader end-to-end/CI test coverage remain future work.

Known source conflicts are documented in week `assumptions`/`budgetReconciliation` rather
than silently resolved; several PDF-vs-roadmap discrepancies are flagged there (for
example the Week 31 lab title counts vs four mock rounds).
