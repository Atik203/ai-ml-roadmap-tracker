# Week 01 — Baseline and engineering setup

**Goal:** measure what you already know, reproduce a run, keep evidence.

| Step | Notebook section | Done-when (short) |
|---|---|---|
| 1 | Load & inspect (`01-diagnostic.ipynb`) | shape/types/missing/dupes recorded |
| 2 | SQLite ingestion + joins | idempotent load; SQL totals == pandas |
| 3 | Splits + vectorise | disjoint 70/15/15; distance ≥10× faster |
| 4 | Hand gradient descent | loss decreases; closed-form + bootstrap CI |
| 5 | Capstone brief + report | scope, baseline, metric, 3 skill gaps |

Setup: California housing (iid) + seed-42 synthetic orders (`make_orders.py`, 5,000 orders / 500 customers / 12 months).
Deliverable: see `reports/week-01.md`.

**Colab:** run the bootstrap cell first — it clones this repo and cd's into this folder (helper imports assume this folder is the working directory).

## Estimated lab time

~5h of lab work this week per the task-card sub-step budget. Notebooks with TODO skeletons run longer if you implement every TODO yourself — budget accordingly.
