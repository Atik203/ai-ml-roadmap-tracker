# Week 21 - Metrics, calibration and uncertainty

**Goal:** build the metric set from the decision, calibrate probabilities, and report uncertainty (point estimate + interval + threshold) so a result survives review (roadmap Week 21).

Notebook: `01-metrics-calibration.ipynb`

| Notebook § | Section in notebook |
|---|---|
| 1 | Synthetic 5,000-row, 5%-positive (250) time-ordered dataset; chronological 70/15/15 split; NumPy logistic model with deliberately over-confident raw scores |
| 2 | Confusion matrix, precision/recall/F1 at thresholds 0.1-0.7 (pure NumPy sweep) |
| 3 | ROC and PR curves; ROC-AUC + PR-AUC (average precision) in pure NumPy |
| 4 | Calibration: reliability bins, Brier, ECE; NumPy Platt + isotonic (PAVA) fallbacks; guarded sklearn `CalibratedClassifierCV` cell (try/except skip if unavailable) |
| 5 | Bootstrap 95% CI for PR-AUC and Brier (1,000 resamples, seed 42) |
| 6 | Cost-matrix threshold selection on validation (harness real); run table; TODOs: threshold justification, CI interpretation, calibration choice |

**Setup:** generated in-notebook only (seed 42); explicit cost matrix assumed C_FN=10, C_FP=1 (defend/replace it - core TODO); no downloads, no real data. sklearn is optional: without it the notebook uses the pure-NumPy Platt/isotonic metrics, and the guarded cell prints a clear skip message.

**Done when:**
- [ ] Confusion matrix at several thresholds recorded; accuracy shown to be misleading at 5% prevalence
- [ ] ROC and PR curves plotted/computed with both AUCs (PR-AUC against the prevalence baseline)
- [ ] Reliability curve + Brier + ECE reported before and after calibration (Platt or isotonic)
- [ ] 95% bootstrap interval for the chosen metric, with a plain-English interpretation
- [ ] Threshold picked from the cost matrix on validation (never test); expected cost reported
- [ ] `reports/week-21.md` complete (PR-AUC/Brier/ECE/cost); fresh-clone/repro check passes (identical `SUMMARY_W21`)

**Deliverable:** `reports/week-21.md` (template in this folder). Metric: PR-AUC, Brier score, ECE, expected decision cost (baseline: 0.5 threshold on the uncalibrated model).

## Estimated lab time

~5h of lab work this week per the task-card sub-step budget. Notebooks with TODO skeletons run longer if you implement every TODO yourself — budget accordingly.

Step mapping (notebook § → roadmap lab task): §1 = data/model (no lab task), §2 = Lab step 1, §3 = Lab step 2, §4 = Lab step 3, §5 = Lab step 4, §6 = Lab step 5.
