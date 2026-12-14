# Labs - Month 6 (Evaluation, statistics and reliable ML)

Mock-first throughout: no real API keys, no cloud, no downloads during scaffolding/validation. Measurement engines (confusion/ROC/PR + calibration + bootstrap harness, paired bootstrap + McNemar + power + corrections + peeking simulation, slice metrics + Cohen's kappa + OOD generator, mock-pipeline ablation runner + leakage audit + results formatter) are real and runnable; the core exercises stay TODO-marked (threshold justification, test/decision interpretation, taxonomy design + labelling, ablation design for your pipeline).

| Week | Notebook | Theme | Roadmap metric |
|---|---|---|---|
| 21 | `week-21/01-metrics-calibration.ipynb` | Synthetic 5,000-row 5%-positive time-ordered data, confusion at thresholds, ROC/PR curves, Platt/isotonic calibration (guarded `CalibratedClassifierCV` + pure-numpy fallback), Brier/ECE/reliability, bootstrap 95% CI, cost-matrix threshold harness | PR-AUC / Brier / ECE / expected cost |
| 22 | `week-22/02-paired-tests-ab.ipynb` | Two model outputs on the same 1,000 correlated examples, paired bootstrap CI for accuracy delta, McNemar from discordant pairs (no scipy needed; guarded scipy cross-check), power/sample-size calculator, Bonferroni + BH-FDR, A/B peeking simulation, decision template | Delta / 95% CI / p-value / effect size |
| 23 | `week-23/03-error-analysis.ipynb` | 200-error labelling worksheet (taxonomy + slice metadata schema), per-slice metrics + worst slice, Cohen's kappa from the confusion matrix, inter-annotator agreement, shifted-distribution OOD stress generator + drop measurement, top-3-fixes template | Worst-slice accuracy / kappa / OOD drop |
| 24 | `week-24/04-ablations-reproducibility.ipynb` | Toggleable mock pipeline (retrieval/rerank/generator stand-ins, pure python), remove-one ablation runner at fixed budget over seeds 42-45 (mean±std, paired t-intervals), leakage audit (preprocessing/time/duplicates/target-derived), negative-result template, results-table formatter (delta + CI + scope) | Mean±std primary metric / deltas / cost |

Run all notebooks from their week folder (`cd labs/month-06/week-2X`). Seed is 42 throughout. All datasets are generated in-notebook at runtime; nothing dataset-sized is committed. Weekly evidence goes in each week's `reports/` folder (`reports/week-2X.md`); data provenance in each week's `data/README.md`.
