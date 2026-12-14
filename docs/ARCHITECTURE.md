# Architecture — AI/ML Roadmap Tracker (approved)

## Stack (verified live 2026-12-14)

| Layer | Choice | Notes |
|---|---|---|
| Repo | GitHub **public** `Atik203/ai-ml-roadmap-tracker` | Content + labs + app in one monorepo; book PDFs never committed (gitignored) |
| Frontend/backend | Next.js + TypeScript (App Router) on Vercel | No separate backend service; server actions/API routes |
| Database | Supabase Postgres; **Prisma schema/migrations** (SQL applied via Supabase CLI), runtime via Supabase JS + RLS | Project `ai-ml-roadmap-tracker`, ref `qljnxpexkifggplouxei`, region `ap-southeast-1`, status ACTIVE_HEALTHY; migrations applied 2026-12-14 |
| Auth | Supabase Auth, GitHub provider, **open to any GitHub user** (RLS per-user isolation; optional `OWNER_ONLY_LOGIN` env lock for single-user deployments) | User creates GitHub OAuth app; secrets only in dashboard/Vercel env |
| Storage | Supabase Storage (private bucket) | Speaking recordings/artifacts (Phase 2+) |
| Supabase ops | Supabase CLI v3.6.0 (`db push`, link, types) + optional MCP PAT | CLI is primary; OAuth MCP dynamic registration currently broken upstream ("Unrecognized client_id") |
| UI | Tailwind + shadcn/ui | Mobile-first day view |

Secrets live only in: local `.env` (gitignored), Windows user env (`SUPABASE_ACCESS_TOKEN`,
`SUPABASE_MCP_PAT`, `SUPABASE_DB_PASSWORD`), Supabase dashboard, Vercel env vars. Never in chat or git.
Book PDFs stay local in `E:\ROADMAP\Books\Buy` — repo stores only section/page metadata.

## Content model (single source of truth, seeded to Postgres)

`Book → Chapter → Section` (edition-locked printed + PDF page ranges, est. minutes,
required/skim/reference) · `Month → Week → Day → Task` (type, plannedMinutes, subSteps[],
bookRef, labPath, resources[], doneWhen[], checkpoint[]) · `ResourceLink`
(github notebook, YouTube with timestamps, LeetCode, docs, dataset, IELTS official).
User-generated: `TaskProgress` (todo/in_progress/done/blocked/skipped + actualMinutes + notes),
`DsaAttempt`, `IeltsScore`, `DailyLog`, `LabRun`, `MonthlyGate`.
Content files use stable slug IDs → idempotent seeding; content fixes ship as git commits.

## Views

Dashboard (today, progress, re-solves due, gate countdown) · Month · Week (Learn/Practice + Day 1–7)
· Day (time-boxed blocks, Todo/In-Progress/Done per task & sub-step, "exact to study" book card,
resource buttons incl. GitHub notebooks + Colab, run table) · DSA board · IELTS board/band sheet ·
Books library · Labs/artifacts (→ GitHub) · Weekly report export (Markdown) · Settings (start date, schedule).

## Phases

0. **Content audit** — Month 1 (Weeks 1–4) day-by-day JSON from roadmap PDF/`roadmap.json`;
   TOC/page audit of the 5 purchased books; coverage checklist. *Gate: user approves Week 1 sample.*
1. **Skeleton** — Next.js + Prisma schema/migrations via Supabase CLI (`db push --dry-run`, then apply),
   auth, status tracking; Vercel preview deployment.
2. **Month 1 pilot** — load Weeks 1–4 + lab folders/templates; DSA/IELTS/books views; report export.
3. **QA gate** — coverage vs PDF, fresh-clone lab runs, persistence, mobile/a11y, JSON export.
4. **Months 2–8** — deepen one month at a time using the same template.

Known source conflicts to resolve in Phase 0: Fluent Python assigned Week 1 but listed P2/after-M8;
Week 4 deload (4 focus + gate + 2 rest) vs its 23h budget/heavy MLP lab; week-budget (22h) vs
Day-cycle (~27h incl. buffer) minute totals; IELTS resources generic in PDF (pin exact sources).
