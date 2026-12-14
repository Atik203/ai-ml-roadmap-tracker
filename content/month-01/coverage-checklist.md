# Month 1 coverage checklist — Weeks 1–4

Proves every Theory item, Reading, Math item, Lab step, Setup, Baseline/Metric/Failure, Done-When item,
Checkpoint question, Software/Core thread, DSA problem, IELTS task and Interview-focus item from PDF
Weeks 1–4 (printed pp. 1–8) and the Month 1 practice sheets (pp. 9–10) maps to ≥1 task in
`week-01.json` … `week-04.json`. Front matter used: Day 1–7 template (p. ii), deload rule (p. iv),
buy list (p. v), book chapter map (p. ix), Month 1 gate (p. 81).

## Allocation rules applied (assumptions)

- **Normal weeks (1–3):** Day 1 deep/free, Day 2 class, Day 3 class, Day 4 deep/free, Day 5 deep/free,
  Day 6 review 2 h (DSA re-solve/error-log 45 + writing/speaking review 45 + mock/checkpoint 30),
  Day 7 rest (0 min). Focus-day blocks per p. ii: AI/ML ≤150, Software 30, Core 30, DSA 45,
  IELTS/Writing 45. Unfilled block time = flex/buffer, **not tasked** (week budgets are below the
  5×5 h + 2 h ceiling, so day totals are <300 min on most days).
- **Week 4 DELOAD (explicit assumption, p. iv):** Days 1–4 focus, **Day 5 = 2 h Month-1 gate/review**
  (gate task 90 + IELTS Speaking 30 = 120), Days 6–7 rest. No Day 6 review day in Week 4.
  DSA #5 sits on gate Day 5 as an **optional** 45-min task outside the 120-min gate block.
  IELTS Speaking (normally Day 5) sits inside the gate block; Reading's official 60 min overruns
  its 45-min slot by 15 min on Day 3 (flagged in the task + Week 4 `assumptions[]`).
- **DSA:** exactly 1/focus day in PDF order, 5/week = 20. Every DSA task embeds the practice-sheet
  daily method in its `subSteps` (5 restate invariant/edge cases · 30 solve · 5 complexity aloud ·
  5 compare + log failure).
- **IELTS:** 1/focus day in slot order (Writing T1 D1 · Listening D2 · Reading D3 · Writing T2 D4 ·
  Speaking D5), official ladder minutes + review to fill the 45-min slot (exceptions above).
- Pages: merged from books.json (printed + PDF verified against purchased copies); sole exception Fluent Python Ch.1 pending purchased-copy audit.
  YouTube `url` = null (no guessed video IDs); LeetCode URLs use the PDF practice-sheet slugs
  (e.g. Two Sum II → `two-sum-ii-input-array-is-sorted`).
- **Week-budget reconciliation:** `reading`/`lab`/`dsa`/`software`/`core-cs`/Day-6 `review` sums match
  the PDF week-budget lines exactly (W3 reading 115 vs 120 line = 5-min flex); IELTS slot-fill = 225
  vs 210 line (+15); `theory`+`math` (~120–140/wk) are AI/ML-block study not itemised in the budget
  lines. Buffer is never a task. Per-week arithmetic is in each file's `budgetReconciliation`.

Task counts: W1 34 · W2 33 · W3 37 · W4 32 = **136 tasks**. Types overall: theory 23 · reading 12 ·
lab 18 · math 4 · software 12 · core-cs 12 · dsa 20 · ielts 20 · review 9 · gate 1 · rest 5.

---

## Week 1 — Baseline and engineering setup (PDF pp. 1–2) · budget 22 h

| Source item | Maps to task(s) |
|---|---|
| Why/Mental model/Key model (`X (n×d), y (n)`, loss, fit on train only) | Week-level `goal`/`keyModel`; `m1-w1-d1-theory-1-2-splits-leakage`, `m1-w1-d2-theory-1-3-linear-algebra` |
| Theory 1.1 Python/NumPy/pandas (shape/dtype, broadcasting, views/copies, groupby/joins) | `m1-w1-d1-theory-1-1-python-numpy-pandas` (+ lab steps 1, 3) |
| Theory 1.2 Train/val/test + leakage (stratified/temporal/group; pre-split preprocessing leaks) | `m1-w1-d1-theory-1-2-splits-leakage` (+ lab step 3) |
| Theory 1.3 Linear algebra (vectors/matrices/dot/norms/matmul/shapes) | `m1-w1-d2-theory-1-3-linear-algebra` |
| Theory 1.4 Probability (RV, expectation, variance, conditional, Bayes, independence) | `m1-w1-d3-theory-1-4-probability` (+ lab step 4 bootstrap) |
| Theory 1.5 Calculus (derivative/partial/gradient/chain rule; 1 GD step by hand) | `m1-w1-d3-theory-1-5-calculus`, `m1-w1-d4-math-shapes-gradient` |
| Reading: Géron Ch 1 ML Landscape (45) | `m1-w1-d1-read-geron-ch1` |
| Reading: Géron Ch 2 End-to-End Project (60) | `m1-w1-d2-read-geron-ch2` |
| Reading: Fluent Python Ch 1 Python Data Model (30) | `m1-w1-d4-read-fluent-python-ch1` — **conflict flagged** in Week 1 `assumptions[]` (buy list #18 = P2 / After M8) |
| Read-with-purpose (problem/assumption/what breaks) after each reading | Purpose-note substep in all 3 reading tasks above |
| Math minibox (shapes; derivative/gradient; 1 GD step by hand) | `m1-w1-d4-math-shapes-gradient` |
| Checkpoint Q1: random split leaks on time-ordered data | `m1-w1-d1-theory-1-2-splits-leakage` (`checkpoint`), `m1-w1-d3-lab-step3-split-vectorise`, `m1-w1-d6-review-mock-checkpoint` |
| Checkpoint Q2: broadcasting rule for (3,1),(1,4) | `m1-w1-d1-theory-1-1-python-numpy-pandas`, `m1-w1-d4-math-shapes-gradient`, `m1-w1-d6-review-mock-checkpoint` |
| Checkpoint Q3: 3 artifacts a clean checkout must reproduce | `m1-w1-d5-software-readme-first-test-calendar`, `m1-w1-d6-review-mock-checkpoint` |
| Worked example (broadcasting; test strictly after train) | `m1-w1-d1-theory-1-1-python-numpy-pandas`, `m1-w1-d1-theory-1-2-splits-leakage` (`checkpoint` fields); week-level `workedExample` |
| Setup: CA housing + seed-42 orders 5,000/500/12 mo; random vs chronological 70/15/15; lock env | `m1-w1-d1-lab-step1-load-clean-inspect` (details/substeps, dataset resources); week-level `labSetup` |
| Lab 1: generate orders CSV; inspect shape/types/missing/duplicate keys | `m1-w1-d1-lab-step1-load-clean-inspect` |
| Lab 2: SQLite tables; idempotent ingest; joined monthly totals; validate vs pandas | `m1-w1-d2-lab-step2-sqlite-ingest-joins` |
| Lab 3: hand 70/15/15 vs sklearn; vectorise distance; record speed-up | `m1-w1-d3-lab-step3-split-vectorise` |
| Lab 4: hand GD 1-feature regression; plot vs closed form; mean + 95% bootstrap CI | `m1-w1-d4-lab-step4-gd-closed-form-bootstrap` |
| Lab 5: capstone brief (user/data/baseline/metric/scope/M4–8 slice) + 3 skill gaps | `m1-w1-d5-lab-step5-capstone-brief-report` |
| Baseline: loop distance + naive split | Lab step 3 (loop timing/baseline); week-level `labBaseline` |
| Metric: no leakage; SQL=pandas; ≥10× distance; loss decreases | Lab steps 2–4 `doneWhen`/`checkpoint`; week-level `labMetric` |
| Failure: leakage / non-idempotent / machine-only run | Lab step 5 `checkpoint` (which did you hit?); week-level `labFailure` |
| Run table (1 baseline · 2 change one variable · 3 repeat fixed seed) | Recorded per lab step (lab 1 run setup; lab 3 timing runs; lab 5 seeded clean run) |
| Done 1: notebook+SQLite from fresh clone | `m1-w1-d5-lab-step5-capstone-brief-report` (+ lab 1/2 `doneWhen`) |
| Done 2: disjoint split, train-only fit, speed/loss recorded | `m1-w1-d3-lab-step3-split-vectorise`, `m1-w1-d4-lab-step4-gd-closed-form-bootstrap` |
| Done 3: SQL keys/idempotent/totals checked vs pandas | `m1-w1-d2-lab-step2-sqlite-ingest-joins` |
| Done 4: capstone scope+3 gaps; `reports/week01.md` baseline/metric/failure/next | `m1-w1-d5-lab-step5-capstone-brief-report` |
| Production note: lockfile/seed/data snapshot/README clean checkout | `m1-w1-d1-software-repo-env-layout`, `m1-w1-d5-software-readme-first-test-calendar` |
| Software thread: Git repo, locked env, layout, README, first test; TS structure/API/errors in known codebase | `m1-w1-d1-software-repo-env-layout` · `m1-w1-d3-software-typescript-structure` · `m1-w1-d5-software-readme-first-test-calendar` (also: 32-week calendar artifact) |
| Core CS: OOP + Big-O; SQL tables/keys/joins/GROUP BY/transactions | `m1-w1-d2-core-cs-oop-big-o` · `m1-w1-d4-core-cs-sql-keys-joins` · `m1-w1-d5-core-cs-groupby-transactions` |
| Interview: Explain time leakage, broadcasting, GD | `m1-w1-d6-review-mock-checkpoint` (+ theory 1.1/1.2/1.5 tasks) |
| Interview: Compare train/val/test roles; SQL vs pandas | `m1-w1-d6-review-mock-checkpoint` (+ lab step 2) |
| Interview: Design reproducible workspace + scoped capstone slice | `m1-w1-d6-review-mock-checkpoint` (+ software D1/D5, lab 5) |
| Artifact / Minimum viable week | Week-level `artifact`/`minimumViableWeek`; calendar → `m1-w1-d5-software-readme-first-test-calendar` |

## Week 2 — Supervised ML implementation (PDF pp. 3–4) · budget 22 h

| Source item | Maps to task(s) |
|---|---|
| Theory 1.1 Loss functions (MSE vs CE; convexity; outliers) | `m1-w2-d1-theory-1-1-loss-functions` |
| Theory 1.2 Linear regression (hypothesis, least squares, normal eq vs GD, assumptions) | `m1-w2-d1-theory-1-2-linear-regression` (+ lab step 1 closed form) |
| Theory 1.3 Logistic regression (log-odds, sigmoid, CE, boundary) | `m1-w2-d2-theory-1-3-logistic-regression` |
| Theory 1.4 Gradient descent (batch/stochastic/mini-batch; LR; early stopping) | `m1-w2-d3-theory-1-4-gradient-descent` (+ labs 1–2) |
| Theory 1.5 Regularization + preprocessing (L1/L2, scaling, encoding, train-only) | `m1-w2-d3-theory-1-5-regularization-preprocessing` (+ lab 3 L1/L2 run) |
| Theory 1.6 Pipeline discipline (fit/transform, ColumnTransformer, CV) | `m1-w2-d4-theory-1-6-pipeline-discipline` (+ lab 3 pipeline audit). Note: source theory-to-lab table lists only 1.1–1.5; 1.6 mapped by content |
| Reading: Géron Ch 3 Classification (75) | `m1-w2-d1-read-geron-ch3` |
| Reading: Géron Ch 4 Training Models (75) | `m1-w2-d2-read-geron-ch4` |
| Read-with-purpose ×2 | Purpose-note substep in both reading tasks |
| Math: sigmoid derivative, CE gradient, normal equation | `m1-w2-d2-math-sigmoid-ce-normal` |
| Checkpoint: derive logistic gradient from CE | `m1-w2-d2-math-sigmoid-ce-normal`, `m1-w2-d6-review-mock-checkpoint` |
| Checkpoint: when L1 better than L2 | `m1-w2-d3-theory-1-5-regularization-preprocessing`, `m1-w2-d6-review-mock-checkpoint` |
| Checkpoint: preprocessing-before-split leak location | `m1-w2-d4-theory-1-6-pipeline-discipline`, `m1-w2-d6-review-mock-checkpoint` |
| Worked example (y=1: p .9→0.105, p .1→2.303) | `m1-w2-d1-theory-1-1-loss-functions` (`checkpoint`) |
| Setup: breast cancer/synthetic binary; stratified 70/15/15; scaling in pipeline; seed 42 | `m1-w2-d3-lab-step1-linear-gd-closedform` (details/resources) |
| Lab 1: linear loss/gradient + mini-batch GD (+ closed form per theory-to-lab) | `m1-w2-d3-lab-step1-linear-gd-closedform` |
| Lab 2: logistic, stable sigmoid + CE | `m1-w2-d4-lab-step2-logistic-stable-sigmoid` |
| Lab 3: compare coefficients/predictions/metrics vs sklearn | `m1-w2-d5-lab-step3-compare-sklearn-pipeline` |
| Lab 4: learning curves + one failure case | `m1-w2-d5-lab-step4-learning-curves-failure-report` |
| Baseline: sklearn LogisticRegression (scaled) · Metric: test log-loss/PR-AUC/coef gap · Failure: pre-split scaling, unstable sigmoid, different-split comparison | Lab 3 `checkpoint`/`doneWhen`; week-level `labBaseline`/`labMetric`/`labFailure` |
| Done 1: NumPy logistic within 0.01 log-loss of sklearn, same split | `m1-w2-d5-lab-step4-learning-curves-failure-report` (`checkpoint` record-actual check) + lab 3 table |
| Done 2: learning curves saved; 1 overfit + 1 underfit | `m1-w2-d5-lab-step4-learning-curves-failure-report` |
| Done 3: pipeline train-only, no leakage | `m1-w2-d5-lab-step3-compare-sklearn-pipeline` |
| Done 4: `reports/week02.md` coef/pred gap + failure case | `m1-w2-d5-lab-step4-learning-curves-failure-report` |
| Production note: versioned train-only pipelines; serving applies same transforms | `m1-w2-d5-lab-step3-compare-sklearn-pipeline` (details) |
| Software: TS generics/narrowing/async-await/API validation + boundary & error-path tests | `m1-w2-d1-software-ts-generics-narrowing` · `m1-w2-d3-software-async-api-validation` · `m1-w2-d5-software-boundary-error-tests` |
| Core CS: normalization, B-tree indexes, ACID, isolation | `m1-w2-d2-core-cs-normalization-btree` · `m1-w2-d4-core-cs-acid-isolation` · `m1-w2-d5-core-cs-btrees-in-practice` (applied consolidation) |
| Interview ×5: Explain CE/MSE/sigmoid/L1-L2 · Compare linear-logistic, batch-mini-batch · Debug sigmoid/pre-split fit · Measure log-loss/PR-AUC/gap · Design versioned train-only pipeline | `m1-w2-d6-review-mock-checkpoint` (1 outline substep each) + theory/lab tasks listed in week-level `interviewFocus[].taskIds` |
| Artifact / Minimum viable week | Week-level `artifact`/`minimumViableWeek` |

## Week 3 — Model quality and classical ML (PDF pp. 5–6) · budget 23 h

| Source item | Maps to task(s) |
|---|---|
| Theory 1.1 Bias-variance (under/overfit, curves, decomposition) | `m1-w3-d1-theory-1-1-bias-variance` (see Partial §P3 re theory-to-lab pointer) |
| Theory 1.2 CV + splits (k-fold/stratified/grouped/time; assumptions) | `m1-w3-d2-theory-1-2-cv-splits` |
| Theory 1.3 Data leakage (target/preproc/group/temporal; fit-select-report) | `m1-w3-d2-theory-1-3-data-leakage` (+ lab 1 audit) |
| Theory 1.4 Trees/forests/boosting (CART, bagging, subsampling, residuals; XGB/LGBM NaN/cat) | `m1-w3-d3-theory-1-4-trees-forests-boosting` (+ lab 2) |
| Theory 1.5 Metrics + imbalance (PR-AUC vs ROC-AUC; weights/SMOTE/scale_pos_weight) | `m1-w3-d4-theory-1-5-metrics-imbalance` |
| Theory 1.6 Calibration + threshold (reliability, Brier/ECE, Platt/isotonic, validation cost) | `m1-w3-d4-theory-1-6-calibration-threshold` (+ lab 5) |
| Reading: Géron Ch 5 Decision Trees (30) · Ch 6 Ensembles/RF (30) | `m1-w3-d1-read-geron-ch5` · `m1-w3-d2-read-geron-ch6` |
| Reading: StatQuest ROC/AUC (20) · Cross Validation (20) · Bias/Variance (15) | `m1-w3-d3-read-statquest-roc-auc` · `m1-w3-d2-read-statquest-cross-validation` · `m1-w3-d1-read-statquest-bias-variance` (URLs null, titled) |
| Read-with-purpose ×5 | Purpose-note substep in all 5 reading tasks |
| Math: conditional prob/Bayes/expected value/variance/confusion matrix | `m1-w3-d3-math-probability-confusion` |
| Checkpoint: 99% accuracy useless at 1% · k-fold leak when · trees vs logistic missing values | `m1-w3-d3-theory-1-4-trees-forests-boosting` / `m1-w3-d4-theory-1-5-metrics-imbalance` / `m1-w3-d2-theory-1-2-cv-splits` (`checkpoint` fields) + `m1-w3-d6-review-mock-checkpoint` |
| Worked example (thr .3 cost 120 < thr .5 cost 158) | `m1-w3-d4-theory-1-5-metrics-imbalance` (`checkpoint`) |
| Setup: seed-42 50k transactions, full generative spec, top-500 positive, chronological 70/15/15, C_FN=5/C_FP=1 | `m1-w3-d1-lab-step1-imbalanced-dataset-audit` (details/substeps) |
| Lab 1: 1% positive dataset, time-ordered split (+ leakage audit per theory-to-lab) | `m1-w3-d1-lab-step1-imbalanced-dataset-audit` |
| Lab 2: train logistic + RF + gradient boosting | `m1-w3-d3-lab-step2-train-three-models` |
| Lab 3: PR/ROC curves; PR-AUC + ROC-AUC | `m1-w3-d4-lab-step3-pr-roc-curves` |
| Lab 4: validation cost-matrix threshold; expected cost | `m1-w3-d5-lab-step4-threshold-cost` |
| Lab 5: reliability before/after; recompute Brier/ECE/cost | `m1-w3-d5-lab-step5-calibration-report` |
| Baseline: always-negative (5·FN/N) + model@0.5 · Metric: PR-AUC, recall@fixed-precision, avg cost · Failure: accuracy-only, test-tuned threshold, target-derived leak | Lab 3/4/5 `doneWhen`/`checkpoint`; week-level `labBaseline`/`labMetric`/`labFailure` |
| Done 1: PR-AUC ≥0.5 & test cost ≤60% always-negative (honest actual) | `m1-w3-d5-lab-step4-threshold-cost` |
| Done 2: reliability before/after; Brier+ECE | `m1-w3-d5-lab-step5-calibration-report` |
| Done 3: model+threshold on validation, never test | `m1-w3-d5-lab-step4-threshold-cost` |
| Done 4: `reports/week03.md` cost matrix + calibration + leakage audit | `m1-w3-d5-lab-step5-calibration-report` |
| Production note: monitor prevalence/threshold cost | `m1-w3-d5-lab-step5-calibration-report` (details) |
| Software: React state/data flow; forms; loading/error; boundaries; result+uncertainty in UI | `m1-w3-d1-software-react-state-dataflow` · `m1-w3-d3-software-react-forms-loading-error` · `m1-w3-d5-software-react-boundaries-uncertainty-ui` |
| Core CS: processes vs threads; stack vs heap; HTTP lifecycle | `m1-w3-d2-core-cs-processes-threads` · `m1-w3-d3-core-cs-stack-heap` · `m1-w3-d4-core-cs-http-lifecycle` |
| Interview ×5: Explain 99% trap/PR-ROC/RF-boosting · Compare splits, precision-recall · Debug leak/test-threshold · Measure PR-AUC+cost · Design cost-linked eval report | `m1-w3-d6-review-mock-checkpoint` + tasks in week-level `interviewFocus[].taskIds` |
| Artifact / Minimum viable week | Week-level `artifact`/`minimumViableWeek` |

## Week 4 — Bridge to deep learning, DELOAD (PDF pp. 7–8 + p. iv) · budget 23 h

| Source item | Maps to task(s) |
|---|---|
| Theory 1.1 Perceptron + activations (XOR limit; sigmoid/tanh/ReLU; saturation/dead) | `m1-w4-d1-theory-1-1-perceptron-activations` |
| Theory 1.2 Chain rule (graph, local gradients, backward pass) | `m1-w4-d2-theory-1-2-chain-rule` (+ math task, lab 1) |
| Theory 1.3 Backpropagation (cache, loss grad, param grads, update order) | `m1-w4-d2-theory-1-3-backpropagation` |
| Theory 1.4 Softmax + CE (log-sum-exp, p−y, binary case) | `m1-w4-d3-theory-1-4-softmax-ce` (+ lab 1) |
| Theory 1.5 NumPy MLP (layers, mini-batch, vectorised dW/db) | `m1-w4-d4-theory-1-5-numpy-mlp` (+ labs 1–3) |
| Theory 1.6 Numerical stability (stable sigmoid/softmax, grad check, init, NaN) | `m1-w4-d4-theory-1-6-numerical-stability` (+ labs 2, 4) |
| Reading: Géron Ch 9 Intro ANNs (45) | `m1-w4-d1-read-geron-ch9` |
| Reading: Karpathy micrograd segments 0:00–0:40 + 1:20–1:59 (90) | `m1-w4-d3-read-karpathy-micrograd` (2 youtube resources, url null, start/end sec 0–2400 / 4800–7140) |
| Read-with-purpose ×2 | Purpose-note substeps in both reading tasks |
| Math: 2-layer chain rule; Jacobian shapes; finite-difference grad check | `m1-w4-d2-math-chainrule-jacobian-gradcheck` |
| Checkpoint: linear stacks collapse · gradient shapes · failed grad-check meaning | `m1-w4-d1-theory-1-1-perceptron-activations` / `m1-w4-d4-theory-1-5-numpy-mlp` / `m1-w4-d2-math-chainrule-jacobian-gradcheck` (`checkpoint` fields) + `m1-w4-d5-gate-month1-review` |
| Worked example (relative error formula, <1e-6) | `m1-w4-d2-math-chainrule-jacobian-gradcheck` |
| Setup: MNIST 10k, 80/10/10, float64 check, seed 42, CPU | `m1-w4-d1-lab-step1-forward-ce-backward` (details/resources) |
| Lab 1: forward + CE + manual backward (activation choice; 10-class loss) | `m1-w4-d1-lab-step1-forward-ce-backward` |
| Lab 2: finite-difference grad check, every parameter | `m1-w4-d2-lab-step2-gradient-check` |
| Lab 3: train on MNIST subset; plot loss | `m1-w4-d3-lab-step3-train-mnist-plot` |
| Lab 4: PyTorch reproduction + compare | `m1-w4-d4-lab-step4-pytorch-reproduction-report` |
| Baseline: logistic regression · Metric: grad-check error/val acc/loss curve · Failure: orientation, bias grad, unstable log/exp, seed mismatch | Labs 2–4 `doneWhen`/`checkpoint`; week-level `labBaseline`/`labMetric`/`labFailure` |
| Done 1: grad-check <1e-6 float64 | `m1-w4-d2-lab-step2-gradient-check` |
| Done 2: NumPy MLP val acc ≥97% (10k subset) | `m1-w4-d3-lab-step3-train-mnist-plot` |
| Done 3: PyTorch within 0.3 pts | `m1-w4-d4-lab-step4-pytorch-reproduction-report` |
| Done 4: `reports/week04.md` one instability + fix | `m1-w4-d4-lab-step4-pytorch-reproduction-report` |
| Production note: stability + seed control = reproducibility | Lab 4 details; `m1-w4-d5-gate-month1-review` demo |
| Software: typed API boundary (schema, validation, error response, 1 integration test) | `m1-w4-d1-software-api-request-schema` · `m1-w4-d2-software-api-validation-errors` · `m1-w4-d4-software-api-integration-test` |
| Core CS: memory hierarchy; stack vs heap; cache locality; array layout | `m1-w4-d1-core-cs-memory-hierarchy-stack-heap` · `m1-w4-d4-core-cs-cache-locality` · `m1-w4-d4-core-cs-array-layout` |
| Interview ×5: Explain nonlinearities/backprop/vanishing · Compare activations, NumPy-PyTorch · Debug grad-check/NaN@200 · Measure error+val acc · Design typed API+test | `m1-w4-d5-gate-month1-review` (outline substep + checkpoint) + tasks in `interviewFocus[].taskIds` |
| Artifact / Minimum viable week | Week-level `artifact`/`minimumViableWeek` |
| Month 1 gate evidence (p. 81): classical pipeline, skills map, workspace README, 32-week calendar; tracker “Classical ML + workspace”; pass-or-repair | `m1-w4-d5-gate-month1-review` (demo/evidence/decide substeps) |

---

## Month 1 practice sheets (PDF pp. 9–10)

### DSA — 20 problems in PDF order (5/week, 1/focus day)

| Wk | # | Problem (level) | Day | Task ID |
|---|---|---|---|---|
| 1 Archetypes: Arrays & Hashing — invariant: hash membership/counts — O(n)/O(n) | 1 | Contains Duplicate (Easy) | 1 | `m1-w1-d1-dsa-contains-duplicate` |
| | 2 | Valid Anagram (Easy) | 2 | `m1-w1-d2-dsa-valid-anagram` |
| | 3 | Two Sum (Easy) | 3 | `m1-w1-d3-dsa-two-sum` |
| | 4 | Group Anagrams (Medium) | 4 | `m1-w1-d4-dsa-group-anagrams` |
| | 5 | Top K Frequent Elements (Medium) | 5 | `m1-w1-d5-dsa-top-k-frequent-elements` |
| 2 Arrays & Hashing — prefix/suffix products, set membership — O(n)/O(n) | 6 | Encode and Decode Strings (Medium) | 1 | `m1-w2-d1-dsa-encode-and-decode-strings` |
| | 7 | Product of Array Except Self (Medium) | 2 | `m1-w2-d2-dsa-product-of-array-except-self` |
| | 8 | Valid Sudoku (Medium) | 3 | `m1-w2-d3-dsa-valid-sudoku` |
| | 9 | Longest Consecutive Sequence (Medium) | 4 | `m1-w2-d4-dsa-longest-consecutive-sequence` |
| | 10 | Valid Palindrome (Easy) | 5 | `m1-w2-d5-dsa-valid-palindrome` |
| 3 Two Pointers — sorted order + moving pair — O(n) after sort | 11 | Two Sum II (Medium) | 1 | `m1-w3-d1-dsa-two-sum-ii-input-array-is-sorted` |
| | 12 | 3Sum (Medium) | 2 | `m1-w3-d2-dsa-3sum` |
| | 13 | Container With Most Water (Medium) | 3 | `m1-w3-d3-dsa-container-with-most-water` |
| | 14 | Trapping Rain Water (Hard) | 4 | `m1-w3-d4-dsa-trapping-rain-water` |
| | 15 | Best Time to Buy and Sell Stock (Easy) | 5 | `m1-w3-d5-dsa-best-time-to-buy-and-sell-stock` — **pattern flag §P4** |
| 4 Sliding Window — window validity + monotonic deque — O(n) | 16 | Longest Substring Without Repeating Characters (Medium) | 1 | `m1-w4-d1-dsa-longest-substring-without-repeating-characters` |
| | 17 | Longest Repeating Character Replacement (Medium) | 2 | `m1-w4-d2-dsa-longest-repeating-character-replacement` |
| | 18 | Permutation in String (Medium) | 3 | `m1-w4-d3-dsa-permutation-in-string` |
| | 19 | Minimum Window Substring (Hard) | 4 | `m1-w4-d4-dsa-minimum-window-substring` |
| | 20 | Sliding Window Maximum (Hard) | 5 gate (optional) | `m1-w4-d5-dsa-sliding-window-maximum` |

Practice-sheet method items: *before coding invariant/complexity/2 edge cases* → substep 1 of every DSA
task; *daily method 5/30/5/5 + log failure* → the 4 substeps of every DSA task; *after coding
reimplement hardest from memory* → Day 6 `…-review-dsa-resolve` (W1–W3) / gate mixed sample (W4);
*Friday re-solve 2-weeks-earlier timed aloud* → Day 6 review (see §P2); *Sunday 20-min pattern-tagged
error log* → Day 6 DSA-review substep 2 (20 min); *DSA log table* (hardest/failure/re-solve per week)
→ Day 6 `doneWhen` each week W1–W3, gate task W4. *Every-4th-week mixed set of 10* → **partial §P1**.

### IELTS ladder — 20 tasks (official minutes; review fills the 45-min slot)

| Wk | Writing T1 (D1, 20m) | Listening (D2, 30m) | Reading (D3, 20m) | Writing T2 (D4, 40m) | Speaking (D5) |
|---|---|---|---|---|---|
| 1 | diagnostic bar chart → `m1-w1-d1-ielts-writing-t1` | diagnostic Sec 1 → `m1-w1-d2-ielts-listening` | diagnostic Passage 1 → `m1-w1-d3-ielts-reading` | diagnostic opinion essay → `m1-w1-d4-ielts-writing-t2` | diagnostic Parts 1–2 (12m) → `m1-w1-d5-ielts-speaking` |
| 2 | line graph → `m1-w2-d1-ielts-writing-t1` | Sec 1–2 → `m1-w2-d2-ielts-listening` | Passage 1 → `m1-w2-d3-ielts-reading` | discussion essay → `m1-w2-d4-ielts-writing-t2` | Part 1 (12m) → `m1-w2-d5-ielts-speaking` |
| 3 | pie chart → `m1-w3-d1-ielts-writing-t1` | Sec 3 → `m1-w3-d2-ielts-listening` | Passage 2 timed → `m1-w3-d3-ielts-reading` | advantages essay → `m1-w3-d4-ielts-writing-t2` | Parts 2–3 (14m) → `m1-w3-d5-ielts-speaking` |
| 4 | table → `m1-w4-d1-ielts-writing-t1` | Sec 3–4 → `m1-w4-d2-ielts-listening` | **full 3-passage set (60m, +15 overrun)** → `m1-w4-d3-ielts-reading` | problem & solution → `m1-w4-d4-ielts-writing-t2` | **full 14-min mock in 30-min gate slot** → `m1-w4-d5-ielts-speaking` |

Ladder extras: *score weekly on same 1–9 band sheet* → every IELTS task `doneWhen` + Day-6 band-sheet
substep (`…-review-writing-speaking`); *Writing 150w/20m T1, 250w/40m T2* → Writing tasks' review
substeps/checkpoints; *Writing checklist* (all parts, 4 paragraphs, position, linkers, grammar range,
3-min check, rewrite one paragraph) → Writing review substeps + Day-6 rewrite substep;
*Speaking criteria + record 2-min long turn weekly + fix one repeated error* → Speaking review
substeps + Day-6 drill substep; *record speaking; rewrite one writing task* → Day-6 review tasks.
Band-sheet/DSA-log blank template cells have no source values to map (learner-filled by design).

---

## Items NOT fully mapped / conflicts / partials

**U1 — `roadmap.json` Month-1-only items: NOT mapped (superseded).** `roadmap.json` (471 blocks)
is an older/different plan: 3 DSA/week in different patterns, speaking-only IELTS (5×60m calls),
and project/role-evidence tracks. Per brief the PDF weeks + practice sheets govern (DSA “in PDF
order”). The following roadmap.json-only items have no task: W1 TrustCal README/blueprint §§1–4,
ScholarFlow-specific review, research-status check, experience inventory; W2 five-job-postings role
evidence; W3 requirement-mapping role evidence + hometown/study/work speaking topics + two weekly
30-min partner calls (HelloTalk/Tandem/Discord protocol, all weeks); W4 Next.js/App-Router software
thread, DNS/TCP-UDP/HTTP-methods core thread, Stack DSA set (Valid Parentheses, Min Stack, RPN),
pronunciation-target drill, one-page CV role evidence. (Overlaps that *are* covered via PDF tasks:
baseline notebook/skills-gap W1, NumPy-vs-sklearn notebook W2, pipeline/error report W3, Month-1
assessment→W4 gate.) Flagged in each affected week file's `assumptions[]`.

**U2 — `weeks_content.py`: nothing to map.** Verified: it only aggregates Weeks 5–32
(`weeks_m2m3/m4m5/m6m8`); no Month 1 content exists there. `proto_month01.tex`/PDF agree verbatim
for Weeks 1–4 and were used as the readable source.

**P1 — Mixed set of 10 (every 4th week): PARTIAL.** Sampled (10-min timed substep) inside
`m1-w4-d5-gate-month1-review`; a full timed 10-problem set cannot fit the 2 h gate alongside the
Month-1 demo/evidence/decision and is an optional extension, not a tasked 450-min block.

**P2 — “Friday/Sunday” cadence labels: PARTIAL (label only).** Cycle days are not weekdays (p. ii).
Re-solve + 20-min error log are placed on Day 6 review (the template's DSA 45 slot). Weeks 1–2
re-solve an earlier-in-Month-1 problem (no 2-weeks-earlier problem exists yet); Week 3 re-solves a
Week-1 problem literally two weeks earlier.

**P3 — W3 theory-to-lab pointer 1.1→“Step 1/4 learning curves”: PARTIAL.** Bias-variance/learning
curves are taught in `m1-w3-d1-theory-1-1-bias-variance`; the W3 lab steps plot PR/ROC/reliability
curves, not learning curves (that lab skill is exercised in W2 lab step 4). Source step-number
pointers also drift by content in W1 (1.2→split is lab step 3; 1.4→bootstrap is lab step 4) and
W4 (1.2→manual backward is lab step 1) — all mapped **by content**, noted in the affected tasks.

**P4 — Best Time to Buy and Sell Stock pattern mismatch.** PDF groups it under W3 “Two Pointers”
(sorted pair invariant); its standard solution is a running-minimum scan. Task placed Day 5 in PDF
order with the mismatch stated in its details/week assumptions rather than mislabelled.

**P5 — Fluent Python conflict (mapped, flagged).** Assigned W1 p. 1 (30 min) vs buy-list #18
(p. v) P2/“After M8”. Task included as assigned; flagged in W1 `assumptions[]` + reading task.

**P6 — Week 4 arithmetic (mapped, flagged).** Deload cycle (4×5 h + 2 h) vs Week-4 card budget
(~23 h) conflict in the source; Reading 60 m > 45-min slot; Day-1 total 305 min. All flagged in
Week 4 `assumptions[]`; content coverage is complete despite the overruns.

No other Weeks 1–4 or Month-1 practice-sheet item was found unmapped.
