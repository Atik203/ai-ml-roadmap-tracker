# AI/ML Roadmap Tracker

A complete, day-by-day execution system for the 32-week **AI/ML Engineer Roadmap**
(AI/ML primary · Software secondary · Core CS integrated · DSA + IELTS throughout).

**Live site:** https://ai-ml-roadmap-tracker.vercel.app

## What's inside

- **1,059 timed tasks** across 32 weeks / 8 months — theory, exact book sections with
  printed + PDF page numbers, labs, software & core-CS threads, DSA (150 problems),
  and four-skill IELTS (160 tasks), each with sub-steps, done-when criteria,
  checkpoints, and interview focus
- **32 lab notebooks** + helper modules (`labs/month-01…08/`), each linked from its
  task card with GitHub view, one-click **Open in Colab**, and `.ipynb` download
- **40-book library** — page-indexed tech books, IELTS shelf, and free reference shelf
  (book *metadata only* is stored here; PDFs are never committed — see `content/books.json`)
- **Tier 1/2 projects** (`/projects`) — a production capstone spine plus one
  senior-signal build brief per month
- **AI-native learning protocol** — attempt-first reminders and verification reflections
  on completion, a **Known** status to skip mastered topics, and `Todo / In Progress /
  Done` progress synced across devices after GitHub login
- **Dashboard** with start-date-driven “Today” plan, per-week/day progress rings,
  settings + JSON progress export

## Tech stack

| Layer | Choice |
|---|---|
| Frontend/backend | Next.js 16 (App Router, TypeScript, Tailwind CSS 4) on Vercel |
| Database | Supabase Postgres — Prisma schema/migrations applied via Supabase CLI; runtime via Supabase JS + RLS |
| Auth | Supabase Auth (GitHub OAuth, owner-allowlisted in production) |
| Content | Versioned JSON in `content/` (today: 32 week files, 40 books, projects), seeded metadata in Postgres |

Lighthouse on the live site: **Accessibility 100 · Best Practices 100 · SEO 100**.

## Repository structure

```text
app/                  Next.js pages: /, /week/[week], /projects, /settings, /auth/callback
components/           Sidebar/nav, task cards, status toggle, progress rings, auth button
content/
  month-01…08/        week-01…32.json — day-by-day tasks (Day 1–7 per week) + coverage checklists
  books.json          40-book library with verified chapter/section page ranges
  projects.json       Tier 1 capstone spine + Tier 2 monthly briefs
labs/
  month-01…08/        weekly notebooks, helpers, READMEs, report templates
prisma/               data model (progress, attempts, scores, settings, gates)
supabase/
  migrations/         applied SQL migrations (schema, snake_case rename, RLS policies)
  config.jsonc        linked Supabase project configuration
docs/
  ARCHITECTURE.md     stack, content model, decisions
  books/              per-book TOC/page audits
  audits/             final UI/UX, content, and resources audit reports
scripts/              book-page merge + additions tooling
```

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

Optional — enable GitHub login + cross-device sync:

```bash
cp .env.example .env.local   # fill in your Supabase URL + publishable key
```

Without env vars the app is fully functional with browser-local progress.
Production auth additionally needs a GitHub OAuth app pointed at your Supabase
project callback (`https://<project-ref>.supabase.co/auth/v1/callback`) and the
app domains allowlisted in Supabase Auth → URL Configuration.

## Notebooks & Colab

Every lab card links the notebook on GitHub, **Open in Colab** (one click when
Colab is connected to GitHub; this repo is public), and `.ipynb` download as a
fallback. Run notebooks from their week folder — helper modules (`make_orders.py`,
`agent_tools.py`, …) sit beside them. Generated datasets are gitignored and
regenerable from the included scripts.

## Status

Complete: all 32 weeks live, final audits (UI/UX, content, resources) applied,
Lighthouse 100/100/100. Months deepen in place — new content ships as additional
`content/month-XX/week-*.json` files picked up automatically by the dynamic routes.

## License

MIT — see [LICENSE](LICENSE). Book *contents* remain © their publishers; this repo
stores only bibliographic metadata (titles, headings, page numbers).
