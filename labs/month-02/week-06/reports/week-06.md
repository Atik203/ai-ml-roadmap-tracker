# Week 06 — MLP training lab report

## Question & setup
Dataset / split / seed:
Devices / environment (torch version, CPU/GPU):

## Baseline vs changed metric
Metric for this week: test accuracy | test loss | per-layer grad norm.

| Run | Configuration | Metric | Note |
|---|---|---|---|
| 1 | Baseline | | |
| 2 | Change one variable | | |
| 3 | Repeat (fixed seed 42) | | |

Extra this week (if applicable): git SHA / data hash / MLflow run ID / seed per run:

## Failure case (what broke, why, fix)

## Done-when checklist
- [ ] NumPy forward/backward implemented; grads match PyTorch autograd on the same batch/init (max abs error recorded)
- [ ] SGD and Adam each trained at 3 learning rates; loss + grad-norm curves plotted
- [ ] ReLU/tanh/GELU compared at fixed budget; dead-unit fractions recorded
- [ ] Baseline = logistic regression (single Linear) on the same split; gaps reported
- [ ] One failed configuration explained (symptom, cause, fix); >=97%-style target claimed only with evidence
- [ ] Fresh-clone/repro check passes (notebook + tests run from a clean checkout)

## Next step
