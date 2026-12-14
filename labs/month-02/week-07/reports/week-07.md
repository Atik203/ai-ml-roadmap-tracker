# Week 07 — CNN / transfer lab report

## Question & setup
Dataset / split / seed:
Devices / environment (torch version, CPU/GPU):

## Baseline vs changed metric
Metric for this week: validation accuracy | macro-F1 | train-val gap.

| Run | Configuration | Metric | Note |
|---|---|---|---|
| 1 | Baseline | | |
| 2 | Change one variable | | |
| 3 | Repeat (fixed seed 42) | | |

Extra this week (if applicable): git SHA / data hash / MLflow run ID / seed per run:

## Failure case (what broke, why, fix)

## Done-when checklist
- [ ] Small CNN trained; train vs val loss plotted every epoch
- [ ] SGD+momentum vs Adam compared at matched epochs
- [ ] Augmentation, dropout, weight decay each added ONE at a time (own table row each)
- [ ] Pretrained backbone: frozen-head vs unfrozen fine-tune compared, or honest offline fallback recorded
- [ ] Diagnosis written (overfit/underfit/data/eval-mode) from gap numbers + curve shape
- [ ] Fresh-clone/repro check passes (notebook + tests run from a clean checkout)

## Next step
