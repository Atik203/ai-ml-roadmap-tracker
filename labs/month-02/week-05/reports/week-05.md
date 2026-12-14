# Week 05 — PyTorch core lab report

## Question & setup
Dataset / split / seed:
Devices / environment (torch version, CPU/GPU):

## Baseline vs changed metric
Metric for this week: maximum absolute error vs reference | step time | samples/sec.

| Run | Configuration | Metric | Note |
|---|---|---|---|
| 1 | Baseline | | |
| 2 | Change one variable | | |
| 3 | Repeat (fixed seed 42) | | |

Extra this week (if applicable): git SHA / data hash / MLflow run ID / seed per run:

## Failure case (what broke, why, fix)

## Done-when checklist
- [ ] Notebook runs top-to-bottom from the week folder; shapes/dtypes/devices asserted at boundaries
- [ ] Max abs error vs reference recorded (manual linear + autograd-vs-closed-form)
- [ ] Matmul timed CPU vs GPU (GPU numbers, or honest CPU-only note if no GPU)
- [ ] Data-vs-compute profile recorded; larger cost named and reduced, then re-timed
- [ ] One batch-boundary failure (shape/dtype/device) explained with its fix
- [ ] Fresh-clone/repro check passes (notebook + tests run from a clean checkout)

## Next step
