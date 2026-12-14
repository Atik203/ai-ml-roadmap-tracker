# Month 6 coverage checklist — Weeks 21–24

Proves every Theory item, Reading, Lab step, Setup, Baseline/Metric/Failure, Run table, Done-When item,
Checkpoint question, Software/Core thread, DSA problem, IELTS task, Interview-focus item, artifact and the
Month 6 gate from PDF Weeks 21–24 (printed pp. 51–58) and the Month 6 practice sheets (DSA p. 59, IELTS
p. 60) maps to ≥1 task in `week-21.json` … `week-24.json`. Front matter used: Day 1–7 template (p. ii),
deload rule (p. iv), buy table (p. v), book chapter map (p. ix), Month 6 gate (p. 81). Book edition/offset
audit: `docs/books/month-06-index.md` + `content/books-additions-month-06.json`.

## Allocation rules applied (assumptions)

- **Normal weeks (21–23):** Day 1 deep/free, Day 2 class, Day 3 class, Day 4 deep/free, Day 5 deep/free,
  Day 6 review 2 h (DSA re-solve/error-log 45 + writing/speaking review 45 + mock/checkpoint 30),
  Day 7 rest (0 min). Focus-day blocks per p. ii: AI/ML 150, Software 30, Core 30, DSA 45,
  Writing/English 45. Unfilled block time = flex/buffer, **not tasked**. Software/Core are tasked
  3×/week (90 min each line) as in Months 1–5; the remaining block occurrences stay flex.
  AI/ML sub-block overrun: only W24 Day 3 = 160 (+10, deload two-lab day); every day total stays
  ≤ the 300-min ceiling (W21 245/250/200/200/230 · W22 265/250/220/180/210 · W23 245/240/220/200/210 ·
  W24 245/250/280/260, Day-5 gate block 120 + optional DSA 45).
- **Week 24 DELOAD (explicit assumption, p. iv):** Days 1–4 focus, **Day 5 = 2 h Month-6 gate/review**
  (gate task 90 + IELTS Speaking 30 = 120), Days 6–7 rest. No Day 6 review day in Week 24.
  DSA #5 sits on gate Day 5 as an **optional** 45-min task outside the 120-min gate block.
  IELTS Speaking sits inside the gate block at 30 min (timed 12 + review 18).
- **DSA:** exactly 1/focus day in PDF sheet order, 5/week = 20. Every DSA task embeds the practice-sheet
  daily method in its `subSteps` (5 restate invariant/edge cases · 30 solve · 5 complexity aloud ·
  5 compare + log failure). Per-problem invariant/complexity are derived (sheet p. 59 states only the
  generic “state the invariant before coding / derive from the optimal solution”; see §P8).
- **IELTS:** 1/focus day in slot order (Writing T1 D1 · Listening D2 · Reading D3 · Writing T2 D4 ·
  Speaking D5), official minutes + review to fill the 45-min slot (Week 24 Speaking = 30 in gate
  block). Listening is assigned "Full test" in all four weeks — see §P7.
- Pages: merged from books.json (printed + PDF verified against purchased copies); sole exception Fluent Python Ch.1 pending purchased-copy audit.
  (per brief; verified merge data is in `content/books.json` for pre-existing slugs and in
  `docs/books/month-06-index.md` / `content/books-additions-month-06.json` for DDIA). Assigned refs:
  evals-ai-engineers Ch 2 (W21), Ch 11 (W22), Ch 3 (W23), Ch 9 (W24). Optional support only:
  ai-engineering Ch 3 (W21 theory 1.1, W23 theory 1.4), Ch 4 (W22 theory 1.3, W24 theory 1.1);
  bruce Ch 5 (W21 theory 1.2), Ch 2 (W21 theory 1.5, W23 theory 1.3, W24 theory 1.2), Ch 3 (W22 theory 1.1);
  ddia Ch 1 (W21 Day 2 core — the only DDIA attachment; §P9).
  **Evals cross-check: MATCH on all four assigned chapters** (Ch 2 LLMs and Evaluation Basics,
  Ch 11 Data Analysis for Traces, Ch 3 Error Analysis, Ch 9 Continuous Integration and Deployment
  for LLM Agents in `books.json` = week-page assignments) — no mismatch, nothing forced (§P9).
- **External URLs (verified by fetch 2026-12-14, official domains only):** scikit-learn metrics page
  (`scikit-learn.org/stable/modules/model_evaluation.html`), scikit-learn `cohen_kappa_score` page
  (`scikit-learn.org/stable/modules/generated/sklearn.metrics.cohen_kappa_score.html`), SciPy stats
  reference (`docs.scipy.org/doc/scipy/reference/stats.html`), Made With ML evaluation lesson
  (`madewithml.com/courses/mlops/evaluation/`). All other resources reuse Months 1–5 verified URLs
  (LeetCode `https://leetcode.com/problems/<slug>/` with slugs derived from the PDF problem names;
  IELTS official samples / band descriptors / assessment criteria / Write & Improve / British Council
  mocks by the sheet's Resource column); local-book and dataset resources carry `url: null`
  (“your copy” / built in lab).
- **Week-budget reconciliation:** `weekBudgetMinutes` uses the prescribed Month 6 set
  (read 150 · lab 300 · DSA 225 · IELTS 210 · software 90 · core 90 · review 120 · **buffer 150**), which
  sums to 1335 min (22.25 h) — 15 min over the PDF 22 h line, whose buffer is 135 (flagged in every week's
  `assumptions[]`/`budgetReconciliation[]`; set buffer to 135 for a strict 22 h sum). Planned tasks match
  the PDF `lab`/`dsa`/`software`/`core` lines exactly and the `review` line (W24: gate 90 inside the
  Day-5 block). Reading tasks sum to the PDF reading rows (W21 75, W22 75, W23 65, W24 75) — the gaps
  to the uniform 150 line are flex/buffer, not tasked (§P2). IELTS slot-fill = 225 vs 210 line (+15) in
  W21–23; W24 IELTS = 210 exactly. `theory`+`math` = 120/wk are AI/ML-block study not itemised in the
  budget lines. Buffer is never a task. Per-week arithmetic is in each file's `budgetReconciliation`.
  Planned totals (from tasks): W21 1245 · W22 1245 · W23 1235 · W24 1200.

Day-6 review and rest tasks (referenced by pattern in the week tables): `m6-w21-d6-review-dsa-resolve`,
`m6-w21-d6-review-writing-speaking`, `m6-w21-d7-rest`; `m6-w22-d6-review-dsa-resolve`,
`m6-w22-d6-review-writing-speaking`, `m6-w22-d7-rest`; `m6-w23-d6-review-dsa-resolve`,
`m6-w23-d6-review-writing-speaking`, `m6-w23-d7-rest`; `m6-w24-d6-rest`, `m6-w24-d7-rest`
(W24 Day 6 is rest under the deload rule — the review content sits in the Day 5 gate task, §P6).

Task counts: W21 33 · W22 33 · W23 33 · W24 32 = **131 tasks**. Types overall: theory 20 · reading 8 ·
lab 20 · math 4 · software 12 · core-cs 12 · dsa 20 · ielts 20 · review 9 · gate 1 · rest 5.
Lab tasks carry the prescribed paths (`labs/month-06/week-21/01-metrics-calibration.ipynb`,
`…/week-22/02-paired-tests-ab.ipynb`, `…/week-23/03-error-analysis.ipynb`,
`…/week-24/04-ablations-reproducibility.ipynb`). Lab notebook files themselves are out of scope for this
content task (main agent owns `labs/`).

---

## Week 21 — Metrics, calibration and uncertainty (PDF pp. 51–52) · budget 22 h

| Source item | Maps to task(s) |
|---|---|
| Why/Concept/Key model (accuracy/precision/recall/F1/ROC-AUC/PR-AUC; calibration + Brier/ECE; CIs/uncertainty; metric = decision cost, point + interval + threshold) | Week-level `goal`/`keyModel`; theories 1.1–1.3/1.5, lab steps 1–5 |
| Theory 1.1 Confusion matrix (precision/recall/F1 formulas; imbalance makes accuracy misleading) | `m6-w21-d1-theory-1.1-confusion-matrix` (+ lab step 1, Day 2 math; optional ai-engineering Ch 3 support ref) |
| Theory 1.2 ROC versus PR (ranking across thresholds vs positive-class focus at rare positives) | `m6-w21-d2-theory-1.2-roc-versus-pr` (+ lab step 2; optional bruce Ch 5 support ref) |
| Theory 1.3 Calibration (reliability diagram; Brier/ECE summarise the gap) | `m6-w21-d3-theory-1.3-calibration` (+ lab step 3) |
| Theory 1.4 Thresholds (cost matrix on validation; 0.5 is a choice) | `m6-w21-d5-theory-1.4-thresholds-cost` (+ lab step 5; Day 5 by dependency, §P4) |
| Theory 1.5 Uncertainty (bootstrap intervals; aleatoric vs epistemic) | `m6-w21-d4-theory-1.5-uncertainty` (+ lab step 4; optional bruce Ch 2 support ref) |
| Reading: Evals Ch 2 LLM evaluation basics (45) | `m6-w21-d1-read-evals-ch2` (`bookRef` evals-ai-engineers Ch 2; heading cross-checked vs books.json) |
| Reading: scikit-learn Docs model evaluation metrics (30) | `m6-w21-d2-read-sklearn-metrics` (resource-only, verified official scikit-learn URL; `bookRef` null) |
| Read-with-purpose ×2 | Purpose-note substep in both reading tasks |
| Worked example (TP=40/FP=10/FN=20/TN=930 → P 0.80, R 0.667, F1 0.727, accuracy 0.970 from the 930 TN) | `m6-w21-d2-math-worked-example-confusion` (recomputed); week-level `workedExample` |
| Checkpoint Q1 accuracy high yet useless · Q2 when PR-AUC · Q3 what ECE misses | `m6-w21-d1-theory-1.1-confusion-matrix` / `m6-w21-d2-theory-1.2-roc-versus-pr` / `m6-w21-d3-theory-1.3-calibration` (`checkpoint` fields) + `m6-w21-d6-review-mock-checkpoint` |
| Setup: 5,000 rows, 5% positives; time-ordered split; explicit cost matrix; seed 42 | `m6-w21-d1-lab-step1-confusion-thresholds` (details/resource); week-level `labSetup` |
| Lab 1: confusion matrix at several thresholds | `m6-w21-d1-lab-step1-confusion-thresholds` |
| Lab 2: ROC + PR curves, both AUCs | `m6-w21-d2-lab-step2-roc-pr-curves` |
| Lab 3: calibrate (isotonic or Platt), recompute Brier + ECE | `m6-w21-d3-lab-step3-calibrate-platt-isotonic` |
| Lab 4: bootstrap 95% interval for the chosen metric | `m6-w21-d4-lab-step4-bootstrap-interval` |
| Lab 5: threshold from cost matrix, expected cost (+ write-up) | `m6-w21-d5-lab-step5-threshold-cost-writeup` |
| Baseline: 0.5 threshold uncalibrated · Metric: PR-AUC, Brier, ECE, expected cost · Failure: preprocessing leakage / threshold after seeing test (+ Learn failure modes: threshold tuned on test, miscalibration, CI ignoring dependence) | Lab steps 1/3/4/5 `doneWhen`/`checkpoint`; week-level `labBaseline`/`labMetric`/`labFailure` |
| Run table (1 baseline · 2 change one variable · 3 repeat fixed seed) | Lab 2 (baseline table → curve/AUC view; seed-42 posture stated) + lab 5 (baseline vs changed report line) |
| Done 1: artifact (metrics notebook + plain-English CI interpretation) · 2: baseline/changed metric · 3: one failure explained · 4: fresh-clone passes | All four in `m6-w21-d5-lab-step5-threshold-cost-writeup` (`doneWhen`) |
| Lab write-up (one page) | `m6-w21-d5-lab-step5-threshold-cost-writeup` (write-up substep) |
| Production note: ship calibration method + threshold with the model; re-check after retrain | Lab step 5 substeps; `m6-w21-d5-software-results-table-smoke`; week-level `productionNote` |
| Software: results table + plots linking every number to a run manifest | `m6-w21-d1-software-results-table-manifest` · `m6-w21-d3-software-plots-provenance` · `m6-w21-d5-software-results-table-smoke` |
| Core CS: data integrity, immutable artifacts, reproducibility | `m6-w21-d2-core-cs-data-integrity-immutable` (optional ddia Ch 1 support ref) · `m6-w21-d4-core-cs-reproducibility-manifest` · `m6-w21-d5-core-cs-immutable-audit-applied` |
| Interview: Explain precision/recall · Compare ROC-AUC vs PR-AUC · Debug miscalibrated model · Measure a CI · Design a metric set (pick 3, 2 stretch) | `interviewFocus[]` (5 items) + `m6-w21-d6-review-mock-checkpoint` (all five rehearsed at outline level, one aloud in full) |
| Artifact: Metrics notebook on a small dataset + plain-English CI interpretation | `m6-w21-d5-lab-step5-threshold-cost-writeup`; week-level `artifact` |

## Week 22 — Statistical testing and experiment design (PDF pp. 53–54) · budget 22 h

| Source item | Maps to task(s) |
|---|---|
| Why/Concept/Key model (paired comparisons, McNemar, paired bootstrap, correction, power, effect size; claim = effect + CI + test + decision) | Week-level `goal`/`keyModel`; theories 1.1–1.5, lab steps 1–5 |
| Theory 1.1 Hypothesis testing (p-value = P(data ≥ this extreme \| H0), not P(H0 true)) | `m6-w22-d1-theory-1.1-hypothesis-testing` (+ lab step 1; optional bruce Ch 3 support ref) |
| Theory 1.2 Paired tests (same examples; McNemar discordant pairs; paired bootstrap) | `m6-w22-d1-theory-1.2-paired-tests` (+ labs 1–2; Day 1 by dependency, §P4) |
| Theory 1.3 Effect size (delta + interval; significant ≠ important) | `m6-w22-d2-theory-1.3-effect-size` (+ lab steps 2/5; optional ai-engineering Ch 4 support ref) |
| Theory 1.4 Multiple comparisons (Bonferroni/FDR control) | `m6-w22-d3-theory-1.4-multiple-comparisons` (+ lab step 4) |
| Theory 1.5 Power (effect/variance/n; compute before, not after a null) | `m6-w22-d3-theory-1.5-power` (+ lab step 3; Day 3 before 1.4, §P4) |
| Reading: Evals Ch 11 Data analysis for traces (45) | `m6-w22-d1-read-evals-ch11` (evals-ai-engineers Ch 11) |
| Reading: SciPy Docs statistical tests (30) | `m6-w22-d2-read-scipy-stats` (resource-only, verified official docs.scipy.org URL; `bookRef` null) |
| Read-with-purpose ×2 | Purpose-note substep in both reading tasks |
| Worked example (A 82/100 vs B 87/100; only discordant examples inform McNemar; paired bootstrap for the gap) | `m6-w22-d2-math-worked-example-discordant` (recomputed without inventing counts, §P10); week-level `workedExample` |
| Checkpoint Q1 why pair · Q2 what 80% power means · Q3 why correction | `m6-w22-d1-theory-1.2-paired-tests` / `m6-w22-d3-theory-1.5-power` / `m6-w22-d3-theory-1.4-multiple-comparisons` + `m6-w22-d6-review-mock-checkpoint` |
| Setup: two outputs on same 1,000 examples; simulated A/B; alpha 0.05; pre-registered primary metric | `m6-w22-d1-lab-step1-paired-bootstrap` (details/resource) + `m6-w22-d1-software-experiment-runner-config` (pre-registration); week-level `labSetup` |
| Lab 1: paired bootstrap interval for the accuracy difference | `m6-w22-d1-lab-step1-paired-bootstrap` |
| Lab 2: McNemar on discordant pairs | `m6-w22-d2-lab-step2-mcnemar` |
| Lab 3: sample size needed for the observed effect | `m6-w22-d3-lab-step3-sample-size` |
| Lab 4: three slices + multiple-comparison correction | `m6-w22-d4-lab-step4-slice-correction` |
| Lab 5: one-paragraph decision (effect/interval/caveat) (+ write-up) | `m6-w22-d5-lab-step5-decision-writeup` |
| Baseline: single delta, no interval · Metric: delta, 95% interval, p-value, standardized effect · Failure: significance vanishing under paired/corrected test (+ Learn: peeking, test reuse, tiny-effect hype) | Lab steps 1/2/4/5 `doneWhen`/`checkpoint`; week-level `labBaseline`/`labMetric`/`labFailure` |
| Run table (1 baseline · 2 change one variable · 3 repeat fixed seed) | Lab 1 (run 1 baseline delta, run 2 paired interval; fixed-seed posture) + lab 5 repro check |
| Done 1: artifact (synthetic report, paired test + CI + correct non-significant interpretation) · 2–4 as above | All four in `m6-w22-d5-lab-step5-decision-writeup` (`doneWhen`) |
| Lab write-up (one page) | `m6-w22-d5-lab-step5-decision-writeup` (write-up substep) |
| Production note: pre-register primary metric + stopping rule before results | Lab step 1 substep; `m6-w22-d1-software-experiment-runner-config`; `m6-w22-d4-core-cs-preregistration-audit`; week-level `productionNote` |
| Software: reproducible experiment runner, config file, results manifest | `m6-w22-d1-software-experiment-runner-config` · `m6-w22-d3-software-results-manifest` · `m6-w22-d5-software-runner-smoke` |
| Core CS: versioning of data, prompts, model revisions, software environments | `m6-w22-d2-core-cs-versioning-inventory` · `m6-w22-d4-core-cs-preregistration-audit` · `m6-w22-d5-core-cs-versioning-audit-applied` |
| Interview: Explain p-value · Compare paired vs unpaired · Debug significant-but-tiny · Measure power/effect · Design an A/B test | `interviewFocus[]` + `m6-w22-d6-review-mock-checkpoint` |
| Artifact: Synthetic experiment report with paired test, CI, correct non-significant interpretation | `m6-w22-d5-lab-step5-decision-writeup`; week-level `artifact` |

## Week 23 — Error analysis, annotation and robustness (PDF pp. 55–56) · budget 22 h

| Source item | Maps to task(s) |
|---|---|
| Why/Concept/Key model (taxonomy, slices, label noise, kappa, OOD/adversarial, correlated errors; taxonomy ≠ causal explanation; improve largest coherent slice) | Week-level `goal`/`keyModel`; theories 1.1–1.5, lab steps 1–5 |
| Theory 1.1 Error taxonomy (data/label/retrieval/reasoning/deployment; coherent > long list) | `m6-w23-d1-theory-1.1-error-taxonomy` (+ lab step 1) |
| Theory 1.2 Slice analysis (subgroup/source/length/difficulty; worst slice explains the average) | `m6-w23-d2-theory-1.2-slice-analysis` (+ lab step 2) |
| Theory 1.3 Label noise (audit sample, adjudicate, estimate noise rate; noisy labels cap metrics) | `m6-w23-d3-theory-1.3-label-noise` (+ lab step 3; optional bruce Ch 2 support ref) |
| Theory 1.4 Agreement (kappa corrects for chance; report rubric + instructions) | `m6-w23-d3-theory-1.4-agreement-kappa` (+ lab step 3; optional ai-engineering Ch 3 support ref) |
| Theory 1.5 Robustness (OOD/adversarial stress set never used for tuning) | `m6-w23-d4-theory-1.5-robustness` (+ lab step 4) |
| Reading: Evals Ch 3 Error analysis (45) | `m6-w23-d1-read-evals-ch3` (evals-ai-engineers Ch 3) |
| Reading: scikit-learn Docs Cohen kappa (20) | `m6-w23-d2-read-sklearn-kappa` (resource-only, verified official scikit-learn URL; `bookRef` null) |
| Read-with-purpose ×2 | Purpose-note substep in both reading tasks |
| Worked example (100 errors: 40 retrieval/30 reasoning/20 label/10 ambiguous; retrieval fix = 40%) | `m6-w23-d2-math-worked-example-slices-kappa` (shares recomputed); week-level `workedExample` |
| Checkpoint Q1 build a taxonomy · Q2 kappa over raw agreement · Q3 test OOD behaviour | `m6-w23-d1-theory-1.1-error-taxonomy` / `m6-w23-d3-theory-1.4-agreement-kappa` / `m6-w23-d4-theory-1.5-robustness` + `m6-w23-d6-review-mock-checkpoint` |
| Setup: 200-error sample; two annotators; slice metadata; stress set held out from all tuning | `m6-w23-d1-lab-step1-label-200-errors` (details/resource); week-level `labSetup` |
| Lab 1: label 200 errors with a small taxonomy | `m6-w23-d1-lab-step1-label-200-errors` |
| Lab 2: overall + per-slice metrics | `m6-w23-d2-lab-step2-slice-metrics` |
| Lab 3: inter-annotator agreement (Cohen's kappa) | `m6-w23-d3-lab-step3-kappa-adjudication` (kappa + adjudication, per theory 1.3) |
| Lab 4: stress set, record performance drop | `m6-w23-d4-lab-step4-stress-set` |
| Lab 5: top three fixes ranked by expected impact (+ write-up) | `m6-w23-d5-lab-step5-top-fixes-writeup` |
| Baseline: overall accuracy, random test · Metric: worst-slice accuracy, kappa, OOD drop · Failure: hidden near-zero slice / noisy labels as truth (+ Learn: average hiding slice, annotator bias, OOD leaked into training) | Lab steps 2/3/4/5 `doneWhen`/`checkpoint`; week-level `labBaseline`/`labMetric`/`labFailure` |
| Run table (1 baseline · 2 change one variable · 3 repeat fixed seed) | Lab 2 (baseline overall → slice view, stress untouched; seed posture stated) |
| Done 1: artifact (error-analysis report: taxonomy, slice metrics, limitations) · 2–4 as above | All four in `m6-w23-d5-lab-step5-top-fixes-writeup` (`doneWhen`) |
| Lab write-up (one page) | `m6-w23-d5-lab-step5-top-fixes-writeup` (write-up substep) |
| Production note: monitor slice metrics in production, not only the global average | Lab steps 2/5 (slice re-measurement); week-level `productionNote` |
| Software: small annotation/export utility with validation and audit trails | `m6-w23-d1-software-annotation-utility` · `m6-w23-d3-software-validation-audit-trail` · `m6-w23-d5-software-export-smoke` |
| Core CS: data validation, audit trails, secure handling of API keys/model endpoints | `m6-w23-d2-core-cs-data-validation` · `m6-w23-d4-core-cs-audit-trails-secure-keys` · `m6-w23-d5-core-cs-secure-handling-applied` |
| Interview: Explain error analysis · Compare average vs slice · Debug failing subgroup · Measure kappa · Design annotation rubric | `interviewFocus[]` + `m6-w23-d6-review-mock-checkpoint` |
| Artifact: Error-analysis report with taxonomy, slice metrics, stated limitations | `m6-w23-d5-lab-step5-top-fixes-writeup`; week-level `artifact` |

## Week 24 — Reproducibility and ablations (PDF pp. 57–58) · budget 22 h · DELOAD

| Source item | Maps to task(s) |
|---|---|
| Why/Concept/Key model (controls, ablations, seed variation, leakage, threats to validity, negative results, external validity; claim = delta + seed variance + leakage check + scope) | Week-level `goal`/`keyModel`; theories 1.1–1.5, lab steps 1–5 |
| Theory 1.1 Ablation (one component at a time, budget fixed) | `m6-w24-d1-theory-1.1-ablation` (+ lab step 1; optional ai-engineering Ch 4 support ref) |
| Theory 1.2 Seed variance (3–5 seeds, mean ± SD; single lucky run ≠ improvement) | `m6-w24-d2-theory-1.2-seed-variance` (+ lab step 2, Day 2 math; optional bruce Ch 2 support ref) |
| Theory 1.3 Leakage (preprocessing, time order, duplicates, target-derived features) | `m6-w24-d3-theory-1.3-leakage` (+ lab step 3) |
| Theory 1.4 Validity (internal = experiment; external = transfer; state population/assumptions) | `m6-w24-d3-theory-1.4-validity` (+ lab steps 4–5 scope statements) |
| Theory 1.5 Negative results (report what did not work, with its bound) | `m6-w24-d4-theory-1.5-negative-results` (+ lab step 4 evidence Day 3 by dependency, §P4) |
| Reading: Evals Ch 9 CI/CD for LLM agents (45) | `m6-w24-d1-read-evals-ch9` (evals-ai-engineers Ch 9) |
| Reading: Made With ML Lessons evaluation and monitoring (30) | `m6-w24-d2-read-mwml-evaluation` (resource-only, verified official madewithml.com URL; `bookRef` null) |
| Read-with-purpose ×2 | Purpose-note substep in both reading tasks |
| Worked example (full 0.84, −reranker 0.79, −hybrid 0.75; 3-seed SD 0.01) | `m6-w24-d2-math-worked-example-ablation-seeds` (deltas 0.05/0.09 vs SD recomputed, §P10); week-level `workedExample` |
| Checkpoint Q1 what an ablation removes · Q2 how many seeds · Q3 how leakage hides | `m6-w24-d1-theory-1.1-ablation` / `m6-w24-d2-theory-1.2-seed-variance` / `m6-w24-d3-theory-1.3-leakage` + gate task `m6-w24-d5-gate-month6-review` |
| Setup: existing RAG/ML pipeline; 3–5 seeds; ablation table; leakage checklist | `m6-w24-d1-lab-step1-ablation-table` (details/resource); week-level `labSetup` |
| Lab 1: define ablation table before running | `m6-w24-d1-lab-step1-ablation-table` |
| Lab 2: each configuration × 3 seeds, mean + std | `m6-w24-d2-lab-step2-multi-seed-runs` |
| Lab 3: leakage audit (preprocessing/time/duplicates) | `m6-w24-d3-lab-step3-leakage-audit` |
| Lab 4: one negative result + what it rules out | `m6-w24-d3-lab-step4-negative-result` |
| Lab 5: result table (deltas, intervals, scope) (+ write-up) | `m6-w24-d4-lab-step5-result-table-writeup` |
| Baseline: full system · Metric: mean/SD primary metric + delta + cost · Failure: two-variable ablation / leakage-driven score (+ Learn: confounded ablations, single seed, overused test set) | Lab steps 1/2/3/5 `doneWhen`/`checkpoint`; week-level `labBaseline`/`labMetric`/`labFailure` |
| Run table (1 baseline · 2 change one variable · 3 repeat fixed seed) | Lab 1 (row 1 = baseline), lab 2 (one-variable removals × fixed seed set) |
| Done 1: artifact (reproducibility checklist + reusable methods/results template) · 2–4 as above | All four in `m6-w24-d4-lab-step5-result-table-writeup` (`doneWhen`) |
| Lab write-up (one page) | `m6-w24-d4-lab-step5-result-table-writeup` (write-up substep) |
| Production note: keep ablation configs + seeds in the repo so the claim can be rerun | Lab step 5; `m6-w24-d3-software-configs-in-repo`; week-level `productionNote` |
| Software: package the experiment (env file, seeds, config, README, one-command run) | `m6-w24-d1-software-package-layout` · `m6-w24-d3-software-configs-in-repo` · `m6-w24-d4-software-one-command-smoke` |
| Core CS: versioning of data, prompts, model revisions, configuration hashes, software environments | `m6-w24-d2-core-cs-versioning-inventory` · `m6-w24-d4-core-cs-config-hash-audit` · `m6-w24-d4-core-cs-environment-reproducibility` |
| Interview: Explain ablation · Compare single- vs multi-seed · Debug suspiciously high validation · Measure seed variance · Design an ablation study | `interviewFocus[]` + gate task rehearsal substep (`m6-w24-d5-gate-month6-review`) |
| Artifact: Reproducibility checklist + methods/results template | `m6-w24-d4-lab-step5-result-table-writeup`; week-level `artifact` |
| **Month 6 gate (p. 81): metrics notebook + paired-test report + error-analysis report + reproducibility checklist; tracker "Metrics + statistics"; monthly review = clean-checkout demo + evidence/CV update + pass-or-repair (60–90 min + runtime)** | `m6-w24-d5-gate-month6-review` (demo all four artifacts, evidence/band update, pass-or-repair, oral/coding, re-solve + mixed sample); W21–W23 artifacts cross-referenced in its details |

---

## Month 6 practice sheets (PDF pp. 59–60)

### DSA — 20 problems in PDF order (5/week, 1/focus day)

| # | Week/Day | Problem (level) | Task |
|---|---|---|---|
| 1 | 21/1 | House Robber II (Medium) | `m6-w21-d1-dsa-house-robber-ii` |
| 2 | 21/2 | Longest Palindromic Substring (Medium) | `m6-w21-d2-dsa-longest-palindromic-substring` |
| 3 | 21/3 | Palindromic Substrings (Medium) | `m6-w21-d3-dsa-palindromic-substrings` |
| 4 | 21/4 | Decode Ways (Medium) | `m6-w21-d4-dsa-decode-ways` |
| 5 | 21/5 | Coin Change (Medium) | `m6-w21-d5-dsa-coin-change` |
| 6 | 22/1 | Maximum Product Subarray (Medium) | `m6-w22-d1-dsa-maximum-product-subarray` |
| 7 | 22/2 | Word Break (Medium) | `m6-w22-d2-dsa-word-break` |
| 8 | 22/3 | Longest Increasing Subsequence (Medium) | `m6-w22-d3-dsa-longest-increasing-subsequence` |
| 9 | 22/4 | Partition Equal Subset Sum (Medium) | `m6-w22-d4-dsa-partition-equal-subset-sum` |
| 10 | 22/5 | Unique Paths (Medium) | `m6-w22-d5-dsa-unique-paths` |
| 11 | 23/1 | Longest Common Subsequence (Medium) | `m6-w23-d1-dsa-longest-common-subsequence` |
| 12 | 23/2 | Best Time to Buy and Sell Stock with Cooldown (Medium) | `m6-w23-d2-dsa-best-time-to-buy-and-sell-stock-with-cooldown` |
| 13 | 23/3 | Coin Change II (Medium) | `m6-w23-d3-dsa-coin-change-ii` |
| 14 | 23/4 | Target Sum (Medium) | `m6-w23-d4-dsa-target-sum` |
| 15 | 23/5 | Interleaving String (Medium) | `m6-w23-d5-dsa-interleaving-string` |
| 16 | 24/1 | Longest Increasing Path in a Matrix (Hard) | `m6-w24-d1-dsa-longest-increasing-path-in-a-matrix` |
| 17 | 24/2 | Distinct Subsequences (Hard) | `m6-w24-d2-dsa-distinct-subsequences` |
| 18 | 24/3 | Edit Distance (Medium) | `m6-w24-d3-dsa-edit-distance` |
| 19 | 24/4 | Burst Balloons (Hard) | `m6-w24-d4-dsa-burst-balloons` |
| 20 (optional, gate day) | 24/5 | Regular Expression Matching (Hard) | `m6-w24-d5-dsa-regular-expression-matching` (`optional: true`, outside the 120-min gate block) |

Sheet extras: *before coding — invariant, complexity, two edge cases* → every DSA task's
substep 1/`details`/`checkpoint`; *daily method 5/30/5/5 + one-line failure log* → every DSA
`subSteps`/`doneWhen`; *re-solve one problem from two weeks earlier + 20-min pattern error log +
DSA log row* → Day 6 review (`…-d6-review-dsa-resolve`: W21←Swim in Rising Water/W19 D5,
W22←Min Cost Climbing Stairs/W20 D4 §P11, W23←Coin Change/W21 D5; W24 gate←Unique Paths/W22 D5
compressed, §P1); *every-4th-week mixed set of 10* → **partial §P1**. Week patterns
(1-D DP; 1-D DP; 2-D DP; 2-D DP) and their "state the invariant / derive complexity"
instruction → DSA `details` (§P8).

### IELTS ladder — 20 tasks (official minutes; review fills the 45-min slot)

| Wk | Writing T1 (D1, 20m) | Listening (D2, 30m) | Reading (D3, 20m) | Writing T2 (D4, 40m) | Speaking (D5) |
|---|---|---|---|---|---|
| 21 | mixed charts → `m6-w21-d1-ielts-writing-t1` | Full test → `m6-w21-d2-ielts-listening` | P3 features → `m6-w21-d3-ielts-reading` | opinion essay → `m6-w21-d4-ielts-writing-t2` | Part 3 society (12m) → `m6-w21-d5-ielts-speaking` |
| 22 | bar chart → `m6-w22-d1-ielts-writing-t1` | Full test → `m6-w22-d2-ielts-listening` | P3 sentence → `m6-w22-d3-ielts-reading` | discussion essay → `m6-w22-d4-ielts-writing-t2` | Part 3 education (12m) → `m6-w22-d5-ielts-speaking` |
| 23 | line graph → `m6-w23-d1-ielts-writing-t1` | Full test → `m6-w23-d2-ielts-listening` | P3 T/F/NG → `m6-w23-d3-ielts-reading` | advantages and disadvantages → `m6-w23-d4-ielts-writing-t2` | Part 3 technology (12m) → `m6-w23-d5-ielts-speaking` |
| 24 | pie chart → `m6-w24-d1-ielts-writing-t1` | Full test → `m6-w24-d2-ielts-listening` | P3 mixed → `m6-w24-d3-ielts-reading` | problem and solution → `m6-w24-d4-ielts-writing-t2` | Part 3 environment (12m, 30-min gate slot) → `m6-w24-d5-ielts-speaking` |

Ladder resources follow the sheet's Resource column (official samples / band descriptors /
assessment criteria / Write & Improve / four-skill mocks / reading practice / speaking mock),
reusing the Months 1–5 verified URLs. Ladder extras: *score every skill weekly on the same 1-9 band
sheet* → every IELTS task `doneWhen` + Day-6 band-sheet substep (`…-review-writing-speaking`;
Week 24: gate evidence substep, §P6); *Writing 150w/20m T1, 250w/40m T2 + writing checklist*
→ Writing tasks' review substeps/checkpoints; *rewrite one paragraph from feedback* → Day-6
rewrite substep (W21–23; compressed in W24 gate, §P6); *speaking criteria + record 2-min long turn
weekly + fix one repeated error* → Speaking review substeps + Day-6 drill substep (W24: gate
evidence substep). Worked-example slot adaptation: Listening Full test §P7.
Band-sheet blank template cells have no source values to map (learner-filled).

---

## Items NOT fully mapped / conflicts / partials

**P1 — Mixed set of 10 (every 4th week) + W24 re-solve: PARTIAL.** Sampled (10-min timed substep,
together with the two-weeks-earlier re-solve of Unique Paths) inside `m6-w24-d5-gate-month6-review`;
a full timed 10-problem set plus a full 25-min re-solve cannot fit the 2 h gate alongside the
Month-6 demo/evidence/decision and oral/coding assessment, and are an optional extension, not a
tasked block (same treatment as Months 1–5 deloads).

**P2 — Reading shortfall, prescribed-buffer arithmetic, and Week 24 deload-vs-22 h tension (mapped,
flagged).** PDF reading rows sum below the uniform 150-min read line in all four weeks (W21 75,
W22 75, W23 65, W24 75). Two arithmetic tensions compound this: (a) the prescribed budget set
(read 150 … buffer **150**) sums to 1335 min (22.25 h), 15 min over the PDF 22 h line whose buffer
is 135 — `weekBudgetMinutes` follows the prescribed set and the discrepancy is flagged in every
week's `assumptions[]`/`budgetReconciliation[]` (set buffer to 135 for a strict 22 h sum; planned
totals computed from tasks: W21 1245 · W22 1245 · W23 1235 · W24 1200); (b) Week 24's card budgets
22 h including a buffer line, while the deload cycle allows 4×5 h + 2 h = 22 h *before* buffer.
Planned tasks follow the PDF reading rows + deload structure; gaps are flex/buffer. Content
coverage is complete despite the arithmetic tensions.

**P3 — “Friday/Sunday” cadence labels: PARTIAL (label only).** Cycle days are not weekdays (p. ii).
Re-solve + 20-min error log sit on Day 6 review (the template's DSA 45 slot). The two-weeks-earlier
rule is literal throughout M6 (W21←W19 D5, W22←W20 D4 §P11, W23←W21 D5, W24 gate←W22 D5 compressed
per §P1).

**P4 — Theory scheduled by lab dependency, not numeric order (mapped by content).** W21 teaches
1.1→1.2(+math)→1.3→1.5→1.4 (threshold/cost decision is lab step 5, after calibration and the
interval exist to report with it); W22 teaches 1.1+1.2→1.3→1.5+1.4 (paired machinery before the
bootstrap lab; power before the sample-size lab, correction formalised same day before the Day 4
slice lab); W23 teaches 1.1→1.2→1.3+1.4→1.5 in numeric order with label-noise/agreement sharing
Day 3 before the kappa lab; W24 (deload) teaches 1.1→1.2→1.3+1.4→1.5 with the negative-result
evidence produced at lab step 4 (Day 3, two-lab day) and formalised by theory 1.5 on Day 4 —
an explicit dependency note carried in theory 1.5's prerequisites. All 20 theory items are tasked
(5/week × 20 min) and prerequisites encode the dependencies; flagged in each week's `assumptions[]`.

**P5 — AI/ML sub-block overrun (mapped, flagged).** Only W24 Day 3 = 160 min (+10; two theories +
two labs on the deload two-lab day). Every other focus day's AI/ML sub-block is ≤150 (W21
125/130/80/80/80 · W22 145/130/100/60/60 · W23 125/120/100/80/60 · W24 125/130/160/80) and every day
total stays ≤ the 300-min ceiling (W21 245/250/200/200/230 · W22 265/250/220/180/210 ·
W23 245/240/220/200/210 · W24 245/250/280/260, Day-5 gate block 120 + optional DSA 45). Itemised
in each `budgetReconciliation[]`.

**P6 — Week 24 review compression (PARTIAL).** The normal Day-6 writing-rewrite / speaking-fix /
band-sheet review has no Day 6 in a deload week; it is compressed into the gate task's evidence
substep (20 min incl. one rewritten paragraph + one speaking fix noted). Week 24 Speaking also runs
at 30 min inside the gate block (timed 12 + review 18) instead of the 45-min slot. Content (all five
IELTS tasks, band scoring) is present; the dedicated review *day* is deloaded away per p. iv.

**P7 — Listening “Full test” slot adaptation (all four weeks, mapped, flagged).** The sheet assigns
"Full test" to Listening in W21–W24, but a full listening test cannot fit the 45-min slot whole.
Tasked as in Months 4–5 deload practice: timed sections inside the slot (30 min timed + 15 review),
remainder as flexible follow-up (`details`/`assumptions[]` in each Listening task; §P2 for the
arithmetic). Reading/Writing/Speaking tasks fit their official minutes as tasked.

**P8 — DSA pattern/invariant table is generic in the source.** Practice sheet p. 59 lists only
“state the invariant before coding / derive [complexity] from the optimal solution” per week pattern
(1-D DP; 1-D DP; 2-D DP; 2-D DP). Each DSA task therefore states the correct per-problem invariant
and complexity target (derived from the optimal solution, as instructed) in `details`/`checkpoint`.
Derived choices to note: Longest Palindromic Substring / Palindromic Substrings are tasked under the
W21 1-D DP week pattern but their optimal algorithm is expand-around-centres O(n²) (stated in the
task); Unique Paths uses the rolling-row form of the grid recurrence; Word Break states the
honest O(n²)-with-slice-checks bound; Regular Expression Matching states O(text×pattern) with the
rolling-row space reduction noted. LeetCode slugs are derived from the PDF problem names (sheet
links are the word “solve”).

**P9 — Book-ref scope, page merge data, DDIA scope, and support-only titles.** Only the assigned +
- Pages: merged from books.json (printed + PDF verified against purchased copies); sole exception Fluent Python Ch.1 pending purchased-copy audit.
for the main agent's merge. **Evals cross-check: no mismatch** — `books.json` stores Ch 2
"LLMs and Evaluation Basics" (29–51), Ch 11 "Data Analysis for Traces" (198–204), Ch 3 "Error Analysis"
(52–68), Ch 9 "Continuous Integration and Deployment for LLM Agents" (164–177), exactly the
week-page assignments. Verified merge data: evals-ai-engineers offset 0 high; ai-engineering
offset 24 high (Ch 3 printed 113–158/PDF 137–182; Ch 4 printed 159–210/PDF 183–234); bruce offset 18
high (Ch 2 printed 47–86/PDF 65–104; Ch 3 printed 87–140/PDF 105–158; Ch 5 printed 195–236/PDF 213–254);
ddia offset 24 high (Month 6 audit: Ch 1 printed 1–32/PDF 25–56; Ch 2 printed 33–64/PDF 57–88).
Attachment notes: ai-engineering is attached sparsely (Ch 3 in W21/W23, Ch 4 in W22/W24) per brief
although map p. ix ranges Ch 3 over W21–24 and Ch 4 over W20–24 — a ref is attached only where a
stored heading defensibly matches the week's thread (metric choice, judge agreement, evaluation
criteria, component evaluation), with the LLM-context caution in the attaching task; bruce headings
were cross-checked in `books.json` before attaching (Ch 5 Evaluating Classification Models/ROC/AUC
for W21 theory 1.2; Ch 2 CLT/standard error/bootstrap/CIs for W21 theory 1.5, W23 theory 1.3 audit
sampling, W24 theory 1.2 seed variance; Ch 3 A/B testing/hypothesis tests/p-values/multiple
testing/power for W22 theory 1.1) — **bruce Ch 4 (Regression and Prediction) was examined and
deliberately not attached**: no Week 21–24 thread is a regression thread, so a regression ref would
be forced. **DDIA:** the W21 core thread (data integrity, immutable artifacts) defensibly maps to
DDIA Ch 1's systems-of-record vs derived-data framing and carries the single optional DDIA ref;
the W22/W24 versioning threads (→ DDIA Ch 5 Encoding and Evolution) and the W23 audit/secure-handling
thread (→ Ch 13/14) were examined and deliberately **not** attached — the week software/core lines
govern those threads in Month 6 and DDIA is Month-7-governing (Ch 1–2 detailed in
`docs/books/month-06-index.md` for Month 7 prep). scikit-learn (×2), SciPy and Made With ML are
official-web readings (`bookRef: null`, verified URLs in the reading tasks).

**P10 — Worked-example gaps (source, flagged, no number invented).** W22 (PDF p. 53) gives raw
scores (82/100 vs 87/100) but no discordant counts, so McNemar's b/c cannot be computed from the
example: the Day 2 math task (`m6-w22-d2-math-worked-example-discordant`) recomputes the 5-point
delta, writes McNemar's discordant structure and the paired-bootstrap procedure, and requires b/c
to come from the lab's paired outputs. W24 (PDF p. 57) reads "minus hybrid retrieval 0.75" after
"minus reranker 0.79": the math task reads both deltas against the full system (0.05 and 0.09);
either reading clears the 0.01 seed SD, so the PDF's conclusion is unchanged — flagged in the task.

**P11 — W22 two-weeks-earlier re-solve origin (mapped, flagged).** The literal two-weeks-earlier
Day-5 problem is Week 20's House Robber, but that task was an *optional* gate-day problem; the W22
Day 6 re-solve therefore uses the last required Week 20 problem, Min Cost Climbing Stairs (W20 D4),
with the substitution stated in the task details (same treatment as W18 in Month 5).

## Edition mismatches (Part A audit summary)

Full tables in `docs/books/month-06-index.md`. Verdicts vs buy table (p. v) / chapter map (p. ix):

- **Designing Data-Intensive Applications (Kleppmann & Riccomini)** — **Match**: Second edition,
  February 2026 (copyright ©2026). ISBN 978-1-098-11906-5. Offset 24, high (printed TOC folios vs
  PDF bookmarks + folio on all 14 chapter openings and 216/216 section starts). No DDIA chapter is
  assigned by any Week 21–24 page; Ch 1–2 are `required-later` (Month 7 prep, section detail in
  the index), Ch 3–14 `reference`; Ch 1 attached once as optional support (W21 core, §P9).
- **Evals / AI Engineering / Bruce (pre-existing slugs)** — No edition mismatch relevant to Month 6;
  chapter numbers for Evals Ch 2/11/3/9, AI Engineering Ch 3/Ch 4 and Bruce Ch 2/Ch 3/Ch 5 match
  the assignments and the p. ix map ranges. The only map-vs-attachment tension is deliberate
  sparsity of ai-engineering/bruce support refs (§P9), not a heading mismatch.

No other Weeks 21–24 or Month-6 practice-sheet item was found unmapped.
