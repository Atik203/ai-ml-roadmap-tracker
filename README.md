# AI/ML Roadmap Tracker

Personal study/execution site for the 32-week AI/ML Engineer roadmap
(AI/ML primary · Software secondary · Core CS integrated · DSA + IELTS throughout).

- **Frontend:** Next.js (TypeScript) on Vercel — Month → Week → Day → Task views,
  every task markable **Todo / In Progress / Done**, direct links to GitHub lab
  notebooks, videos, LeetCode, docs and book sections.
- **Backend/DB:** Supabase Postgres (project `ai-ml-roadmap-tracker`, `ap-southeast-1`) —
  Prisma schema/migrations applied via Supabase CLI, runtime access via Supabase JS + RLS;
  Supabase Auth (GitHub login, owner-only) + Storage.
- **Content:** versioned JSON in `content/` (books, months/weeks/days/tasks),
  seeded into Postgres. User progress/notes/scores live only in the database.
- **Labs:** `labs/month-01/week-01…04/` notebooks/scripts/reports, linked from each task.

> Purchased book PDFs are never committed to this repo — only section/page metadata.

## Opening notebooks

This repo is **private**, so Colab's one-click `colab.research.google.com/github/…`
links only work when Colab is connected to your GitHub account (anonymous fetch → 404).
With GitHub connected in Colab, **Open in Colab** on each task card opens the notebook
directly. Fallbacks that always work:

1. Open **Notebook on GitHub** in the tracker (works while logged into GitHub), or
   use **Download .ipynb** on the task card.
2. In Colab: **File → Upload** → select the downloaded `.ipynb`.
3. Run week notebooks from their week folder (relative helper imports like
   `make_orders.py` / `agent_tools.py` sit beside the notebook — upload those too
   if the notebook imports them).

If the repo is ever made public, one-click Colab GitHub links work again with no
code change needed beyond restoring the direct Colab URL pattern.

## Status

- [x] Architecture approved (see `docs/ARCHITECTURE.md`)
- [x] Supabase project provisioned · GitHub repo created (private)
- [ ] Phase 0: Month 1 day-by-day content + book page audit
- [ ] Phase 1: Next.js skeleton deployed on Vercel (preview)
- [ ] Phase 2: Month 1 pilot content + labs live

Structure:

```text
content/   books.json, month-01/week-01..04.json (day-by-day tasks)
labs/      month-01/week-01..04/ notebooks, scripts, reports/
supabase/  config.jsonc, migrations/ (CLI-managed, linked project)
docs/      ARCHITECTURE.md, books/
apps/web/  (or repo root) Next.js app — Phase 1
```
