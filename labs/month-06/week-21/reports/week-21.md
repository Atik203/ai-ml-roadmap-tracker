# Week 21 - Metrics + calibration lab report

## Question & setup
Dataset / split / seed: synthetic 5,000 rows, 250 positives (5%), time-ordered chronological 70/15/15; seed 42; NumPy logistic model, deliberately over-confident raw scores
Devices / environment (python version; sklearn used or guarded-skip - state which):
Cost matrix assumed (C_FN / C_FP) and who bears each cost:

## Baseline vs changed metric
Metric for this week: PR-AUC | Brier score | ECE | expected decision cost

| Run | Configuration | Metric | Note |
|---|---|---|---|
| 1 | Baseline: raw (uncalibrated) model at threshold 0.5 | PR-AUC / Brier / ECE / cost: | |
| 2 | Change one variable: calibrated probabilities (Platt / isotonic - state which) + validation-chosen threshold | | |
| 3 | Repeat (fixed seed 42) | | |

Extra this week: confusion matrix at thresholds 0.1/0.2/0.3/0.5/0.7 (test); ROC-AUC vs PR-AUC with prevalence baseline; reliability bins before/after calibration (paste or summarise); bootstrap 95% CI for PR-AUC and Brier; chosen threshold, expected cost at chosen threshold vs raw-0.5 baseline vs always-negative

## Threshold justification (TODO - yours)
Cost values defended, chosen threshold defended from validation only, and what happens if prevalence doubles:

## CI interpretation (TODO - yours)
One plain-English sentence for the PR-AUC interval, plus one uncertainty source the bootstrap does not cover:

## Failure case (what broke, why, fix)

## Done-when checklist
- [ ] Confusion matrix at several thresholds; accuracy trap at 5% prevalence explained
- [ ] ROC/PR curves with both AUCs; PR-AUC reported against prevalence
- [ ] Reliability + Brier + ECE before/after calibration (method stated: Platt / isotonic / sklearn-guarded)
- [ ] Bootstrap 95% CI with plain-English interpretation
- [ ] Threshold and calibration selected on validation, never on test; expected cost reported
- [ ] One failure explained with fix (roadmap; e.g. threshold tuned on test, miscalibrated probabilities)
- [ ] Fresh-clone/repro check passes (identical SUMMARY_W21 on re-run)

## Next step
