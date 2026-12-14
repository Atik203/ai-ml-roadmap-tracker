# Architecture — AI/ML Roadmap Tracker (approved)

## Stack (verified live 2026-12-14)

| Layer | Choice | Notes |
|---|---|---|
| Repo | GitHub **public** `Atik203/ai-ml-roadmap-tracker` | Content + labs + app in one monorepo; book PDFs never committed (gitignored) |
| Frontend/backend | Next.js + TypeScript (App Router) on Vercel | No separate backend service; server actions/API routes |
| Database | Supabase Postgres; **Prisma schema/migrations** (SQL applied via Supabase CLI), runtime via Supabase JS + RLS | Project `ai-ml-roadmap-tracker`, ref `qljnxpexkifggplouxei`, region `ap-southeast-1`, status ACTIVE_HEALTHY; migrations applied 2026-12-14 |
| Auth | Supabase Auth, GitHub provider, **open to any GitHub user** (RLS per-user isolation; optional `OWNER_ONLY_LOGIN` env lock for single-user deployments) | User creates GitHub OAuth app; secrets only in dashboard/Vercel env |
| Storage | Not used (local-first) | Speaking recordings/artifacts are a possible future addition |
| Supabase ops | Supabase CLI v3.6.0 (`db push`, link, types) + optional MCP PAT | CLI is primary; OAuth MCP dynamic registration currently broken upstream ("Unrecognized client_id") |
| UI | Tailwind CSS 4 (custom design system in `app/globals.css`; no shadcn) | Mobile-first day view |

Secrets live only in: local `.env` (gitignored), Windows user env (`SUPABASE_ACCESS_TOKEN`,
`SUPABASE_MCP_PAT`, `SUPABASE_DB_PASSWORD`), Supabase dashboard, Vercel env vars. Never in chat or git.
Book PDFs stay local in `E:\ROADMAP\Books\Buy` — repo stores only section/page metadata.

## Content model (single source of truth: versioned JSON in `content/`)

`Book → Chapter → Section` (edition-locked printed + PDF page ranges, est. minutes,
required/skim/reference) · `Month → Week → Day → Task` (type, plannedMinutes, subSteps[],
bookRef, labPath, resources[], doneWhen[], checkpoint[]) · `ResourceLink`
(github notebook, YouTube with timestamps, LeetCode, docs, dataset, IELTS official).
User-generated: `TaskProgress` (todo/in_progress/done/blocked/skipped + actualMinutes + notes),
`DsaAttempt`, `IeltsScore`, `DailyLog`, `LabRun`, `MonthlyGate`.
Content files use stable slug IDs; week/book JSON is read server-side at runtime (`lib/content.ts`) — there is no seeding step. Per-user progress, settings, DSA reviews (`dsa_attempts`, problem_slug = roadmap taskId) and IELTS scores live in Postgres (Supabase JS + RLS, local-first with LWW merge + retry). Content fixes ship as git commits.

## Views

Dashboard (`/`: today card, DSA spaced-review queue, books library) · Week (`/week/[week]`: Day 1–7
cards with timed sub-steps, exact-to-study book card, resource previews incl. embedded video + GitHub
notebooks + Colab) · Tier projects (`/projects`) · Settings & backup (`/settings`: start date, IELTS
target + weekly scores, JSON export/import) · Auth (`/auth/callback`, `/auth/auth-code-error`).

## Status

Complete (2026-12-14; updated 2026-12-15): Months 1–8 were deepened one at a time (Weeks 1–4 pilot
first, same template throughout); all 32 weeks are live. Final audits (content, resources, UI/UX)
plus a 7-track deep audit have been applied — see `docs/audits/`.

Known source conflicts to resolve in Phase 0: Fluent Python assigned Week 1 but listed P2/after-M8;
Week 4 deload (4 focus + gate + 2 rest) vs its 23h budget/heavy MLP lab; week-budget (22h) vs
Day-cycle (~27h incl. buffer) minute totals; IELTS resources generic in PDF (pin exact sources).
