# AI/ML Roadmap Tracker

A complete, day-by-day execution system for the 32-week **AI/ML Engineer Roadmap**
(AI/ML primary · Software secondary · Core CS integrated · DSA + IELTS throughout).

**Live site:** https://ai-ml-roadmap-tracker.vercel.app

## What's inside

- **1,066 timed tasks** across 32 weeks / 8 months — theory, exact book sections with
  printed + PDF page numbers, labs, software & core-CS threads, DSA (159 tasks · 150 unique problems — the exact NeetCode 150 set, plus 9 mixed-pattern mocks),
  and four-skill IELTS (160 tasks), each with sub-steps, done-when criteria,
  checkpoints, and interview focus. Progress counts **1,016 required tasks**; rest days
  and optional flex tasks never block 100%, and **Known** counts as covered.
- **32 lab notebooks** + helper modules (`labs/month-01…08/`), each linked from its
  task card with GitHub view, one-click **Open in Colab**, and a raw `.ipynb` link.
- **40-book library** — 19 page-indexed books (17 core tech + 2 reference), 21 catalogue entries (no local copy indexed — no pages invented), IELTS shelf, and free reference shelf; 15 titles link to verified publisher/free pages, with per-chapter reading trackers
  (book *metadata only* is stored here; PDFs are never committed — see `content/books.json`).
- **Portfolio projects** (`/projects`) — a Tier 1 capstone spine plus one
  monthly Tier 2 brief, with tickable milestones/deliverables, portfolio readiness
  and an artifact link per project.
- **AI-native learning protocol** — per-task Attempt-first / Full-send+verify tags,
  attempt + verification required before **Done** (gated dialog, saved with the task), an
  evidence-gated **Known** status (editable evidence; reported separately from Done), a
  copy-ready **AI-tutor prompt**, embedded YouTube previews with segments, and progress synced across devices after GitHub login.
- **A real daily driver** — a **Curriculum at a glance** band (8 phases, 5 tracks,
  evidence ladder), start-date-driven Today list with inline status controls,
  13-week activity heatmap + streak, pace projection from your weekly-hours target,
  focus-time logging, catch-up planner, weekly review journal, timed checkpoint quiz,
  DSA spaced-repetition grading (Again/Hard/Good/Easy), IELTS band trend vs target,
  overall-band calculator, Writing Task 2 timer, and command-palette search (`⌘K`/`Ctrl K`)
  across all tasks, weeks, books and projects.
- **Portable and resilient** — JSON backup/restore, Markdown/Obsidian study-log export,
  `.ics` schedule export, installable PWA with an offline shell and a persistent sync
  outbox, dark/light theme, compact/hide-completed week views, print-friendly day plans.
  An optional **owner-only local IELTS Advantage** library can be enabled in Settings
  (files stay local; see `docs/LOCAL-IELTS.md`).

## Tech stack

| Layer | Choice |
|---|---|
| Frontend/backend | Next.js 16 (App Router, TypeScript, Tailwind CSS 4) on Vercel |
| Database | Supabase Postgres — Prisma schema/migrations applied via Supabase CLI; runtime via Supabase JS + RLS |
| Auth | Supabase Auth (GitHub OAuth — open to any GitHub user; RLS isolates each user's own rows) |
| Content | Versioned JSON in `content/` (32 week files, 40 books, projects), only per-user progress/settings/scores/reviews in Postgres |

Deep-audited 2026-12-14, then a seven-track audit (visual design, accessibility, content,
resources/links, frontend code/perf, UX/product, labs) on 2026-12-15 — findings, fixes and
remaining items in `docs/audits/deep-audit-2026-12-14.md` and
`docs/audits/full-audit-2026-12-15.md`.

## Repository structure

```text
app/                  Next.js routes: /, /week/[week], /projects, /settings, /auth/*
                      + search-index, sitemap, robots, manifest, OG images
components/           Dashboard islands, task cards, command palette, review queue,
                      IELTS tools, book/project trackers, exports, theme + dialogs
content/
  month-01…08/        week-01…32.json — day-by-day tasks (Day 1–7 per week) + coverage checklists
  books.json          40-book library (19 page-indexed with verified chapter/section ranges; 21 catalogue stubs)
  reading-plan.json   optional cover-to-cover extra reading for the five Month 1-3 books (generated)
  projects.json       Tier 1 capstone spine + Tier 2 monthly briefs
labs/
  month-01…08/        weekly notebooks, helpers, READMEs, report templates
prisma/               data model (progress, attempts, scores, settings, gates)
supabase/
  migrations/         applied SQL migrations (schema, snake_case rename, RLS policies)
docs/
  ARCHITECTURE.md     stack, content model, decisions
  books/              per-book TOC/page audits
  audits/             deep audit, seven-track audit, UI/UX, content, resources reports
public/               PWA icons, offline shell, service worker
```

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck  # TypeScript
npm run lint       # ESLint
npm run build      # production build
```

Optional — enable GitHub login + cross-device sync:

```bash
cp .env.example .env.local   # fill in your Supabase URL + publishable key
```

Without env vars the app is fully functional with browser-local progress (theme,
command palette, offline outbox included). Production auth additionally needs a GitHub
OAuth app pointed at your Supabase project callback
(`https://<project-ref>.supabase.co/auth/v1/callback`) and the app domains allowlisted
in Supabase Auth → URL Configuration.

## Notebooks & Colab

Every lab card links the notebook on GitHub, **Open in Colab** (one click when Colab is
connected to GitHub; this repo is public), and a **Raw `.ipynb`** link as a fallback.
Run notebooks from their week folder — helper modules (`make_orders.py`,
`agent_tools.py`, …) sit beside them. Generated datasets are gitignored and regenerable
from the included scripts. Notebook outputs are intentionally stripped; the lab audit
smoke-ran all 32 notebooks successfully in isolated copies.

## Status

Complete: all 32 weeks live, hardened by the 2026-12-15 audit/fix wave. Progress math,
Done/Known semantics, sync/outbox, date handling, imports, accessibility blockers and
link targets were corrected; new product features (search, momentum, catch-up, quizzes,
trackers, IELTS tools, PWA, exports) shipped. See
`docs/audits/full-audit-2026-12-15.md` for what changed and the honest remaining items
(notably a few lab-vs-JSON traceability gaps and GPU-only full LoRA training).

An optional local IELTS Advantage course integration is documented in
[`docs/LOCAL-IELTS.md`](docs/LOCAL-IELTS.md); it is disabled by default and uploads nothing.

## License

MIT — see [LICENSE](LICENSE). Book *contents* remain © their publishers; this repo
stores only bibliographic metadata (titles, headings, page numbers).
