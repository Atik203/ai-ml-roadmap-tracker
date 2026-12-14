# Week 24 - Reproducibility and ablations

**Goal:** turn a demo into evidence another engineer can reproduce and challenge: remove-one ablations at fixed budget, seed variance, a leakage audit, an honest negative result, and a scoped results table (roadmap Week 24).

Notebook: `04-ablations-reproducibility.ipynb`

| Notebook § | Section in notebook |
|---|---|
| 1 | Mock pipeline (retrieval/rerank/generator stand-ins) with toggleable components and seeded pure-Python scoring; per-example randoms drawn config-independently (paired by seed) |
| 2 | Ablation table declared before running (full + one row per removed component) with fixed-budget guard (same n, same budget cap) |
| 3 | Ablation runner: every row over seeds 42-45, mean±std, paired delta CIs (small-sample t intervals) |
| 4 | Leakage audit checks (preprocessing fit-on-train, time order, duplicate IDs, target-derived columns) on a small demo frame with a planted leak the audit must catch |
| 5 | Negative-result write-up template over the smallest ablation delta; results-table formatter (delta + CI + cost + mandatory scope) |
| 6 | Run table; TODOs: ablation design for your pipeline, interval-supported claims, your-pipeline leakage audit, negative-result hypothesis |

**Setup:** pure Python standard library only (no numpy/sklearn/scipy needed); generated in-notebook (seed 42); no real pipeline, no downloads - swap the mock scoring functions for your Week 14-16/20 pipeline to run it for real, keeping the runner/audit/formatter unchanged.

**Done when:**
- [ ] Ablation table defined before running (one component per row, budget fixed)
- [ ] Each configuration run with 3-5 seeds; mean and std recorded (no single-seed claims)
- [ ] Preprocessing, time order and duplicates audited for leakage (target-derived features checked too)
- [ ] One negative result reported, with what it rules out and its scope
- [ ] Result table written with deltas, intervals and scope
- [ ] `reports/week-24.md` complete (mean±std primary metric + deltas); fresh-clone/repro check passes (identical `SUMMARY_W24`)

**Deliverable:** `reports/week-24.md` (template in this folder; paste the formatted results table). Metric: mean±std of the primary metric, delta vs full-system baseline, and cost.

## Estimated lab time

~5h of lab work this week per the task-card sub-step budget. Notebooks with TODO skeletons run longer if you implement every TODO yourself — budget accordingly.

Step mapping (notebook § → roadmap lab task): §1 = mock pipeline + swap (Lab step 1), §2 = Lab step 1 (ablation toggles), §3 = Lab step 2, §4 = Lab step 3, §5 = Lab steps 4+5, §6 = record (no lab task).
