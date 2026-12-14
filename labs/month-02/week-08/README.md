# Week 08 — Reproducible experiments and testing

**Goal:** make runs, data and tests reproducible -- code version + data version + config + seed + environment (roadmap Week 8).

Notebook: `04-reproducibility.ipynb` + starter suite `tests/test_training.py`

| Step | Section in notebook |
|---|---|
| 1 | Central `set_seed` (python/NumPy/torch/CUDA, deterministic flags); run-twice compare; 3-seed variance TODO |
| 2 | Checkpoint save/reload (weights + optimizer + epoch + config + seed) with identical-logits assertion |
| 3 | Local MLflow run logging (`./mlruns`, no server/account): params + metrics + checkpoint artifact |
| 4 | DVC dataset-versioning notes (commands in markdown, not executed) + recorded sha256 git-SHA discipline |
| 5 | Pytest pointers: `tests/test_training.py` -- shape test, seeded-determinism (`xfail`/TODO), mocked-provider skeleton |

**Setup:** small synthetic data generated in-notebook (seed 42); MLflow local file store; DVC with a LOCAL remote only (notes, no cloud); pytest for the suite. CPU is enough; deterministic-on-CPU is the check that must pass exactly.

**Done when:**
- [ ] Same experiment run twice seeded -> identical metrics/logits; unseeded baseline diffed and reported
- [ ] Checkpoint reload asserts identical logits on a fixed batch
- [ ] One MLflow run logged locally with params (incl. seed + data hash), metrics and artifact; run ID in the report
- [ ] Dataset versioned with DVC (local remote) and its hash recorded; pytest suite collects/runs network-free
- [ ] `reports/week-08.md` complete (seed variance + coverage); fresh-clone/repro check passes

**Deliverable:** `reports/week-08.md` (template in this folder). Metric: seed variance + coverage.

## Estimated lab time

~5h of lab work this week per the task-card sub-step budget. Notebooks with TODO skeletons run longer if you implement every TODO yourself — budget accordingly.
