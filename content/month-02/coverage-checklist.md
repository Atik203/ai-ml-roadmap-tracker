# Month 2 coverage checklist — Weeks 5–8

Proves every Theory item, Reading, Lab step, Setup, Baseline/Metric/Failure, Done-When item,
Checkpoint question, Software/Core thread, DSA problem, IELTS task and Interview-focus item from PDF
Weeks 5–8 (printed pp. 11–18) and the Month 2 practice sheets (pp. 19–20) maps to ≥1 task in
`week-05.json` … `week-08.json`. Front matter used: Day 1–7 template (p. ii), deload rule (p. iv),
book chapter map (p. ix), Month 2 gate (p. 81).

## Allocation rules applied (assumptions)

- **Normal weeks (5–7):** Day 1 deep/free, Day 2 class, Day 3 class, Day 4 deep/free, Day 5 class,
  Day 6 review 2 h (DSA re-solve/error-log 45 + writing/speaking review 45 + mock/checkpoint 30),
  Day 7 rest (0 min). Focus-day blocks per p. ii: AI/ML ≤150, Software 30, Core 30, DSA 45,
  IELTS/Writing 45. Unfilled block time = flex/buffer, **not tasked**. Software/Core are tasked
  3×/week (90 min each line) as in Month 1; the remaining block occurrences stay flex.
  Flagged AI/ML sub-block overruns: W6 Day 1 = 175 (+25), W6 Day 2 = 160 (+10), W7 Day 1 = 175 (+25);
  every day total stays ≤ the 300-min ceiling (max 295).
- **Week 8 DELOAD (explicit assumption, p. iv):** Days 1–4 focus, **Day 5 = 2 h Month-2 gate/review**
  (gate task 90 + IELTS Speaking 30 = 120), Days 6–7 rest. No Day 6 review day in Week 8.
  DSA #5 sits on gate Day 5 as an **optional** 45-min task outside the 120-min gate block.
  IELTS Speaking sits inside the gate block at 30 min (timed 12 + review 18).
- **DSA:** exactly 1/focus day in PDF order, 5/week = 20. Every DSA task embeds the practice-sheet
  daily method in its `subSteps` (5 restate invariant/edge cases · 30 solve · 5 complexity aloud ·
  5 compare + log failure). Per-problem invariant/complexity are derived (sheet p. 19 states the
  generic instruction; see §P8).
- **IELTS:** 1/focus day in slot order (Writing T1 D1 · Listening D2 · Reading D3 · Writing T2 D4 ·
  Speaking D5), official minutes + review to fill the 45-min slot (Week 8 Speaking = 30 in gate block).
- Pages: merged from books.json (printed + PDF verified against purchased copies); sole exception Fluent Python Ch.1 pending purchased-copy audit.
  (verified pages to be merged from `books.json` by the main agent). Geron refs use slugs/chapters
  per the book map (p. ix): Ch 10 W5, Ch 11 W6, Ch 12 W7. Optional support refs only where defensible:
  nield Ch 4 (W5 math), nield Ch 1 Chain Rule (W6 theory 1.1), nield Ch 3 Variance (W8 math),
  beck Ch 31 Coupling Versus Decoupling (W8 mocked-provider software task); all other
  theory/software/math `bookRef`s are null (see §P9).
- **External URLs verified by web fetch/search 2026-12-14:** PyTorch Learn the Basics
  (`docs.pytorch.org/tutorials/beginner/basics/intro.html`), Transfer Learning
  (`.../beginner/transfer_learning_tutorial.html`), Saving and Loading Models
  (`.../beginner/saving_loading_models.html`), MLflow Tracking Quickstart
  (`mlflow.org/docs/latest/ml/tracking/quickstart`); Karpathy makemore 2 =
  “Building makemore Part 2: MLP” by Andrej Karpathy (`youtube.com/watch?v=TCH_1BHY58I`,
  1:15:39; resource = 0–3600 s). LeetCode URLs use `https://leetcode.com/problems/<slug>/`.
- **Week-budget reconciliation:** `lab`/`dsa`/`software`/`core-cs` (+ Day-6 `review` in W5–7; gate 90
  inside the Day-5 block in W8) match the PDF lines exactly (300/225/90/90/120-or-gate).
  Reading tasks sum to the PDF reading rows (W5 90, W6 135, W7 105, W8 55) and fall short of the
  uniform 150 line — the gap is flex/buffer, not tasked (§P2). IELTS slot-fill = 225 vs 210 line
  (+15) in W5–7; W8 IELTS = 210 exactly. `theory`+`math` = 120/wk are AI/ML-block study not itemised
  in the budget lines. Buffer is never a task. Per-week arithmetic is in each file's
  `budgetReconciliation`.

Task counts: W5 33 · W6 33 · W7 33 · W8 32 = **131 tasks**. Types overall: theory 20 · reading 8 ·
lab 20 · math 4 · software 12 · core-cs 12 · dsa 20 · ielts 20 · review 9 · gate 1 · rest 5.
Lab tasks carry the prescribed paths (`labs/month-02/week-05/01-tensor-dataloader.ipynb`,
`…/week-06/02-mlp-training.ipynb`, `…/week-07/03-cnn-transfer.ipynb`,
`…/week-08/04-reproducibility.ipynb`).

---

## Week 5 — PyTorch core (PDF pp. 11–12) · budget 22 h

| Source item | Maps to task(s) |
|---|---|
| Why/Mental model/Key model (training step; assert shape/dtype/device) | Week-level `goal`/`keyModel`; `m2-w5-d4-theory-1-4-autograd`, lab steps 1–4 (boundary asserts) |
| Theory 1.1 Tensor anatomy (storage/shape/stride/dtype/device; view vs reshape) | `m2-w5-d1-theory-1-1-tensor-anatomy` (+ lab step 1) |
| Theory 1.2 Broadcasting (right-align, size-1 stretches; 32,1,64,64 + 1,3,1,1) | `m2-w5-d1-theory-1-2-broadcasting` (+ math task, lab step 1) |
| Theory 1.3 Devices (copies dominate small ops; one device; pin_memory/non_blocking) | `m2-w5-d2-theory-1-3-devices` (+ lab step 2) |
| Theory 1.4 Autograd (grad_fn; backward accumulates .grad; zero_grad; detach) | `m2-w5-d4-theory-1-4-autograd` (+ lab step 4) |
| Theory 1.5 DataLoader (Dataset/collate_fn; shuffle/num_workers/worker seeds) | `m2-w5-d3-theory-1-5-dataloader` (+ lab step 3) — scheduled Day 3 by lab dependency (§P5) |
| Reading: Géron Ch 10 PyTorch (45) | `m2-w5-d1-read-geron-ch10` |
| Reading: PyTorch docs Basics — Learn the Basics (45) | `m2-w5-d2-read-pytorch-basics` (verified URL) |
| Read-with-purpose ×2 | Purpose-note substep in both reading tasks |
| Math/worked example (batch through 64×3×3 filters → (32,64,64,64), 1,792 params; num_workers 0 vs 4) | `m2-w5-d2-math-broadcast-conv-shapes`; week-level `workedExample`; num_workers timing in lab step 5 |
| Checkpoint Q1: view() after transpose · Q2: backward accumulation/zero_grad · Q3: DataLoader bottleneck | `m2-w5-d1-theory-1-1-tensor-anatomy` / `m2-w5-d4-theory-1-4-autograd` / `m2-w5-d3-theory-1-5-dataloader` (`checkpoint` fields) + `m2-w5-d6-review-mock-checkpoint` |
| Setup: CIFAR-10/synthetic (N,3,32,32); CPU or GPU; PyTorch 2.x; seed 42; shape/dtype/device asserts | `m2-w5-d1-lab-step1-tensor-ops` (details/substeps, dataset resource); week-level `labSetup` |
| Lab 1: tensor ops (broadcasting/matmul/einsum/manual linear) | `m2-w5-d1-lab-step1-tensor-ops` |
| Lab 2: time 1024×1024 matmul CPU/GPU; transfer separately | `m2-w5-d2-lab-step2-matmul-timing` (§P7 GPU-conditional) |
| Lab 3: map-style Dataset + DataLoader, custom collate_fn | `m2-w5-d3-lab-step3-dataset-dataloader` |
| Lab 4: one linear layer with autograd vs closed form | `m2-w5-d4-lab-step4-linear-autograd` |
| Lab 5: profile load vs compute; remove larger cost (+ one-page write-up) | `m2-w5-d5-lab-step5-profile-writeup` |
| Baseline: NumPy/loop · Metric: max abs error/step time/samples·s⁻¹ · Failure: batch-boundary mismatch (+ Learn failure modes: flatten shape, missing zero_grad, device mismatch, duplicate worker seeds) | Lab steps 1/2/4/5 `doneWhen`/`checkpoint`; week-level `labBaseline`/`labMetric`/`labFailure` |
| Run table (1 baseline · 2 change one variable · 3 repeat fixed seed) | Lab 1 (baseline), lab 2 (changed timing variable), lab 5 (fixed-seed/repro posture + fresh-clone substep) |
| Done 1: notebook + dataset-loading experiment · 2: baseline/changed metric · 3: one failure explained · 4: fresh-clone passes | All four in `m2-w5-d5-lab-step5-profile-writeup` (`doneWhen`) |
| Production note: log device/dtype/batch shape/seed every run | Lab step 2 (log substep), lab step 5; week-level `productionNote` |
| Software: keep product running; one meaningful test + one API error path | `m2-w5-d1-software-product-meaningful-test` · `m2-w5-d3-software-api-error-path` · `m2-w5-d5-software-product-regression-pass` |
| Core CS: CPU, RAM, cache hierarchy, GPU basics, process memory | `m2-w5-d2-core-cs-cpu-ram-cache` · `m2-w5-d4-core-cs-gpu-basics` · `m2-w5-d5-core-cs-process-memory` |
| Interview ×5: Explain autograd/graph · Compare view/reshape · Debug non-decreasing loss · Measure samples·s⁻¹/step time · Design Dataset/DataLoader | `m2-w5-d6-review-mock-checkpoint` (1 outline substep each; 3 full + 2 stretch) + tasks in week-level `interviewFocus[].taskIds` |
| Artifact / Minimum viable week | Week-level `artifact`/`minimumViableWeek` |

## Week 6 — Backpropagation and MLPs (PDF pp. 13–14) · budget 22 h

| Source item | Maps to task(s) |
|---|---|
| Why/Key model (`z1=W1x+b1; h=ReLU(z1); z2=W2h+b2; L=CE(z2,y)`) | Week-level `goal`/`keyModel`; `m2-w6-d1-theory-1-2-forward-backward` |
| Theory 1.1 Chain rule (composition; vector-Jacobian product from loss) | `m2-w6-d1-theory-1-1-chain-rule` (nield Ch 1 OPTIONAL) (+ math, lab steps 1–2) |
| Theory 1.2 Forward/backward (cache activations; backward ≈2× forward cost) | `m2-w6-d1-theory-1-2-forward-backward` (+ lab step 1) |
| Theory 1.3 Activations (ReLU dies; GELU smooth; sigmoid/tanh saturate) | `m2-w6-d2-theory-1-3-activations` (+ lab step 4) |
| Theory 1.4 Initialization (Xavier/tanh, Kaiming/ReLU; zero breaks symmetry) | `m2-w6-d4-theory-1-4-initialization` (+ lab step 4; Day 4 by dependency, §P5) |
| Theory 1.5 Optimizers (SGD+momentum smoothed; Adam rescale + bias correction) | `m2-w6-d3-theory-1-5-optimizers` (+ lab step 3; Day 3 by dependency, §P5) |
| Reading: Géron Ch 11 Training Deep Nets (75) | `m2-w6-d1-read-geron-ch11` |
| Reading: Karpathy makemore 2, first 60 min (60) | `m2-w6-d2-read-karpathy-makemore2` (verified URL, 0–3600 s) |
| Read-with-purpose ×2 | Purpose-note substeps in both reading tasks |
| Math/worked example (one unit: fwd 2, loss 1, dL/dw 4, w→1.6 @ lr 0.1; derive dL/dW2, dL/dW1) | `m2-w6-d2-math-dl-dw-derivations` |
| Checkpoint Q1: derive dL/dW2/dL/dW1 · Q2: zero init · Q3: SGD-momentum vs Adam | `m2-w6-d2-math-dl-dw-derivations` / `m2-w6-d4-theory-1-4-initialization` / `m2-w6-d3-theory-1-5-optimizers` (`checkpoint` fields) + `m2-w6-d6-review-mock-checkpoint` |
| Setup: MNIST/Fashion-MNIST; 60/20/20; seed 42; CPU; log grad norms/layer | `m2-w6-d1-lab-step1-numpy-mlp` (details/resource); week-level `labSetup` |
| Lab 1: NumPy two-layer MLP forward/backward | `m2-w6-d1-lab-step1-numpy-mlp` |
| Lab 2: compare gradients vs PyTorch autograd, same batch | `m2-w6-d2-lab-step2-autograd-compare` |
| Lab 3: SGD + Adam at three LRs; plot loss/grad norm | `m2-w6-d3-lab-step3-sgd-adam-lrs` |
| Lab 4: swap ReLU/tanh/GELU; convergence + dead units | `m2-w6-d4-lab-step4-activation-swap` |
| Lab 5: one-page explanation of one failed configuration | `m2-w6-d5-lab-step5-failed-config-writeup` (doubles as lab write-up) |
| Baseline: logistic on flattened pixels · Metric: test acc/loss/grad norm · Failure: NaN/vanishing/one-class (+ exploding/dead-ReLU/double-softmax/missing zero_grad) | Lab steps 2–5 `doneWhen`/`checkpoint`; week-level `labBaseline`/`labMetric`/`labFailure` |
| Run table (baseline/change-one/repeat-seed) | Lab 3 (baseline recorded), labs 3–4 (changed vars), lab 5 (fixed-seed repeat + fresh-clone) |
| Done 1–4 (artifact; baseline/changed; one failure; fresh-clone) | All four in `m2-w6-d5-lab-step5-failed-config-writeup` (`doneWhen`) |
| Production note: log gradient norms + initialization | Lab steps 1/3/5 details; week-level `productionNote` |
| Software: Node event loop, promises, async I/O, error propagation | `m2-w6-d1-software-node-event-loop` · `m2-w6-d3-software-async-error-propagation` · `m2-w6-d5-software-async-chain-check` |
| Core CS: threads, race conditions, mutex/locks, deadlocks | `m2-w6-d2-core-cs-threads-races` · `m2-w6-d4-core-cs-mutex-locks` · `m2-w6-d5-core-cs-deadlocks` |
| Interview ×5: Explain backprop · Compare SGD-momentum/Adam · Debug NaN · Measure grad norm/speed · Design MLP loop | `m2-w6-d6-review-mock-checkpoint` + week-level `interviewFocus[].taskIds` |
| Artifact / Minimum viable week | Week-level `artifact`/`minimumViableWeek` |

## Week 7 — Training discipline and CNNs (PDF pp. 15–16) · budget 22 h

| Source item | Maps to task(s) |
|---|---|
| Why/Key model (`gap = train − val loss; capacity→data→regularization; never tune test`) | Week-level `goal`/`keyModel`; `m2-w7-d1-theory-1-1-learning-rate`, `m2-w7-d3-theory-1-3-regularization` |
| Theory 1.1 Learning rate (diverge/plateau; warmup+cosine; sweep) | `m2-w7-d1-theory-1-1-learning-rate` (+ lab step 1) |
| Theory 1.2 Batch size (noise vs memory; scale LR on change) | `m2-w7-d1-theory-1-2-batch-size` (+ lab step 2) |
| Theory 1.3 Regularization (decay/dropout/early-stop/augmentation; one at a time) | `m2-w7-d3-theory-1-3-regularization` (+ lab step 3) |
| Theory 1.4 Normalization (BatchNorm batch vs running stats; LayerNorm/sequences) | `m2-w7-d2-theory-1-4-normalization` (+ lab steps 2/4; Day 2 by dependency, §P5) |
| Theory 1.5 CNNs & transfer (weight sharing; pooling invariance; freeze=reg, unfreeze=capacity) | `m2-w7-d4-theory-1-5-cnn-transfer-theory` (+ lab step 4) |
| Reading: Géron Ch 12 Deep CV with CNNs (75) | `m2-w7-d1-read-geron-ch12` |
| Reading: PyTorch docs Transfer learning tutorial (30) | `m2-w7-d2-read-pytorch-transfer` (verified URL) |
| Read-with-purpose ×2 | Purpose-note substeps in both reading tasks |
| Math/worked example ((32−3+2)/2+1=16 → 16×16; 3×3 3→64 = 1,792 params) | `m2-w7-d2-math-conv-gap` (+ gap arithmetic from lab step 1 curves) |
| Checkpoint Q1: read train/val curve, name failure · Q2: BatchNorm train/eval · Q3: freeze backbone? | `m2-w7-d1-lab-step1-cnn-curves` (+ theory 1.3) / `m2-w7-d2-theory-1-4-normalization` / `m2-w7-d4-theory-1-5-cnn-transfer-theory` + `m2-w7-d6-review-mock-checkpoint` |
| Setup: CIFAR-10/custom images; 70/15/15; seed 42; GPU if available; fixed augmentation | `m2-w7-d1-lab-step1-cnn-curves` (details/resource); week-level `labSetup` |
| Lab 1: small CNN; train/val loss every epoch | `m2-w7-d1-lab-step1-cnn-curves` (baseline disjunction resolved/recorded here) |
| Lab 2: SGD+momentum vs Adam, matched epochs | `m2-w7-d2-lab-step2-sgd-vs-adam` |
| Lab 3: augmentation/dropout/weight-decay one at a time | `m2-w7-d3-lab-step3-regularizers` |
| Lab 4: pretrained fine-tune, frozen then unfrozen | `m2-w7-d4-lab-step4-transfer-finetune` |
| Lab 5: diagnosis (overfit/underfit/data) (+ write-up) | `m2-w7-d5-lab-step5-diagnosis-writeup` |
| Baseline: 3-layer CNN or logistic-on-pixels · Metric: val acc/macro-F1/gap · Failure: over/underfit, BN/dropout eval bug (+ pre-split norm, BN left in train, diverging LR, overfit by epoch 5) | Lab steps 1/2/4/5 `doneWhen`/`checkpoint`; week-level `labBaseline`/`labMetric`/`labFailure` |
| Run table (baseline/change-one/repeat-seed) | Lab 1 (baseline), labs 2–4 (single changed vars), lab 5 (fixed-seed repeat + fresh-clone) |
| Done 1–4 (≥2-config experiment; baseline/changed; one failure; fresh-clone) | All four in `m2-w7-d5-lab-step5-diagnosis-writeup` (`doneWhen`) |
| Production note: record augmentation/normalization/eval mode in config | Lab step 3 (config substeps); week-level `productionNote` |
| Software: authn vs authz; secure sessions; input validation | `m2-w7-d1-software-authn-authz` · `m2-w7-d3-software-secure-sessions` · `m2-w7-d5-software-input-validation` |
| Core CS: OS scheduling; virtual memory | `m2-w7-d2-core-cs-os-scheduling` · `m2-w7-d4-core-cs-virtual-memory` · `m2-w7-d5-core-cs-scheduling-vm-applied` (applied consolidation) |
| Interview ×5: Explain BatchNorm · Compare dropout/decay · Debug overfit-by-5 · Measure gap · Design CNN/transfer experiment | `m2-w7-d6-review-mock-checkpoint` + week-level `interviewFocus[].taskIds` |
| Artifact / Minimum viable week | Week-level `artifact`/`minimumViableWeek` |

## Week 8 — Reproducible experiments and testing, DELOAD (PDF pp. 17–18 + p. iv) · budget 22 h card / deload cycle

| Source item | Maps to task(s) |
|---|---|
| Why/Key model (`reproducibility = code + data + config + seed + environment`) | Week-level `goal`/`keyModel`; `m2-w8-d1-theory-1-1-seeds`, `m2-w8-d5-gate-month2-review` |
| Theory 1.1 Seeds (Python/NumPy/PyTorch/CUDA; deterministic where acceptable; record seed) | `m2-w8-d1-theory-1-1-seeds` (+ lab step 1) |
| Theory 1.2 Train/eval mode (dropout/BatchNorm; explicit switch; `torch.no_grad()`) | `m2-w8-d4-theory-1-2-train-eval-mode` (Day 4 by dependency, §P5) (+ lab step 5 eval-mode test) |
| Theory 1.3 Checkpoints (state_dict+optimizer+scheduler+epoch+config; resumable vs weights) | `m2-w8-d2-theory-1-3-checkpoints` (+ lab step 2) |
| Theory 1.4 GPU memory (activations dominate; mixed precision/accumulation/smaller batch) | `m2-w8-d4-theory-1-4-gpu-memory` |
| Theory 1.5 Tracking & tests (MLflow params/metrics/artifacts; DVC data; unit shapes/metrics; integration step) | `m2-w8-d3-theory-1-5-tracking-tests` (+ labs 3–5; Day 3 by dependency, §P5) |
| Reading: PyTorch Save/load models tutorial (25) | `m2-w8-d1-read-pytorch-saveload` (verified URL) |
| Reading: MLflow Quickstart (30) | `m2-w8-d2-read-mlflow-quickstart` (verified URL) |
| Read-with-purpose ×2 | Purpose-note substeps in both reading tasks |
| Math/worked example (unseeded vs seeded diff; save/reload logits match exactly) | `m2-w8-d2-math-seed-variance` (three-seed variance + max-diff=0 criterion); week-level `workedExample` |
| Checkpoint Q1: which seeds / what stays nondeterministic · Q2: resumable checkpoint contents · Q3: what to test in ML code | `m2-w8-d1-theory-1-1-seeds` / `m2-w8-d2-theory-1-3-checkpoints` / `m2-w8-d3-theory-1-5-tracking-tests` (`checkpoint` fields) + `m2-w8-d5-gate-month2-review` |
| Setup: small dataset; local MLflow; DVC local remote; pytest; GPU/CPU; clean venv | `m2-w8-d1-lab-step1-seeds-twice` (details/resource); week-level `labSetup` |
| Lab 1: central seeds + deterministic flags; run twice, compare | `m2-w8-d1-lab-step1-seeds-twice` |
| Lab 2: save/reload checkpoint; identical logits, fixed batch | `m2-w8-d2-lab-step2-checkpoint-reload` |
| Lab 3: MLflow run (params/metrics/model artifact) | `m2-w8-d3-lab-step3-mlflow-run` |
| Lab 4: DVC dataset version; hash recorded in run | `m2-w8-d3-lab-step4-dvc-version` |
| Lab 5: five tests incl. mocked provider; CI (+ write-up) | `m2-w8-d4-lab-step5-pytest-suite` (software scaffolding split in §Software row) |
| Baseline: unseeded, untracked · Metric: 3-seed variance + training-path coverage · Failure: run-to-run change, network-dependent test (+ cuDNN nondeterminism, unrecorded shuffle seed, unpinned deps, author-machine tests) | Lab steps 1/4/5 `doneWhen`/`checkpoint`; week-level `labBaseline`/`labMetric`/`labFailure` |
| Run table (baseline/change-one/repeat-seed) | Lab 1 explicitly (unseeded baseline → seeded → identical rerun); lab 5 fresh-clone check |
| Done 1: repro project (MLflow+DVC+pytest) · 2: baseline/changed · 3: one failure · 4: fresh-clone | All four in `m2-w8-d4-lab-step5-pytest-suite` (`doneWhen`) |
| Production note: git SHA/data hash/run ID/environment in every report | Lab step 3 (`checkpoint`); week-level `productionNote` |
| Software: pytest fixtures + mocked provider + coverage gate; run in CI | `m2-w8-d1-software-pytest-fixtures` · `m2-w8-d2-software-mocked-provider` (beck Ch 31 OPTIONAL) · `m2-w8-d4-software-coverage-ci` |
| Core CS: SQL plans/EXPLAIN; B-tree indexes | `m2-w8-d1-core-cs-explain-plans` · `m2-w8-d4-core-cs-btree-indexes` · `m2-w8-d4-core-cs-indexes-in-practice` (applied consolidation) |
| Interview ×5: Explain reproducibility · Compare MLflow/DVC · Debug flaky test · Measure seed variance/coverage · Design ML test suite | `m2-w8-d5-gate-month2-review` (outline substep + checkpoints) + week-level `interviewFocus[].taskIds` |
| Artifact / Minimum viable week | Week-level `artifact`/`minimumViableWeek` |
| Month 2 gate evidence (p. 81): PyTorch MLP/CNN experiment with loss curves, reproducibility note, overfitting explanation; tracker “PyTorch + reproducibility”; pass-or-repair | `m2-w8-d5-gate-month2-review` (demo/evidence/decide substeps) |
| Deload structure (p. iv): 4 focus days + 2 h gate + 2 rest days | Days 1–4 focus tasks; `m2-w8-d5-gate-month2-review` + `m2-w8-d5-ielts-speaking` (=120); `m2-w8-d6-rest`, `m2-w8-d7-rest` |

---

## Month 2 practice sheets (PDF pp. 19–20)

### DSA — 20 problems in PDF order (5/week, 1/focus day)

| Wk | # | Problem (level) | Day | Task ID |
|---|---|---|---|---|
| 5 Stack | 1 | Valid Parentheses (Easy) | 1 | `m2-w5-d1-dsa-valid-parentheses` |
| | 2 | Min Stack (Medium) | 2 | `m2-w5-d2-dsa-min-stack` |
| | 3 | Evaluate Reverse Polish Notation (Medium) | 3 | `m2-w5-d3-dsa-evaluate-reverse-polish-notation` |
| | 4 | Daily Temperatures (Medium) | 4 | `m2-w5-d4-dsa-daily-temperatures` |
| | 5 | Car Fleet (Medium) | 5 | `m2-w5-d5-dsa-car-fleet` |
| 6 Stack & Binary Search | 6 | Largest Rectangle in Histogram (Hard) | 1 | `m2-w6-d1-dsa-largest-rectangle-in-histogram` |
| | 7 | Generate Parentheses (Medium) | 2 | `m2-w6-d2-dsa-generate-parentheses` |
| | 8 | Binary Search (Easy) | 3 | `m2-w6-d3-dsa-binary-search` |
| | 9 | Search a 2D Matrix (Medium) | 4 | `m2-w6-d4-dsa-search-a-2d-matrix` |
| | 10 | Koko Eating Bananas (Medium) | 5 | `m2-w6-d5-dsa-koko-eating-bananas` |
| 7 Binary Search | 11 | Find Minimum in Rotated Sorted Array (Medium) | 1 | `m2-w7-d1-dsa-find-minimum-in-rotated-sorted-array` |
| | 12 | Search in Rotated Sorted Array (Medium) | 2 | `m2-w7-d2-dsa-search-in-rotated-sorted-array` |
| | 13 | Time Based Key-Value Store (Medium) | 3 | `m2-w7-d3-dsa-time-based-key-value-store` |
| | 14 | Median of Two Sorted Arrays (Hard) | 4 | `m2-w7-d4-dsa-median-of-two-sorted-arrays` |
| | 15 | Reverse Linked List (Easy) | 5 | `m2-w7-d5-dsa-reverse-linked-list` — **pattern flag §P4** |
| 8 Linked List | 16 | Merge Two Sorted Lists (Easy) | 1 | `m2-w8-d1-dsa-merge-two-sorted-lists` |
| | 17 | Reorder List (Medium) | 2 | `m2-w8-d2-dsa-reorder-list` |
| | 18 | Remove Nth Node From End of List (Medium) | 3 | `m2-w8-d3-dsa-remove-nth-node-from-end-of-list` |
| | 19 | Copy List with Random Pointer (Medium) | 4 | `m2-w8-d4-dsa-copy-list-with-random-pointer` |
| | 20 | Add Two Numbers (Medium) | 5 gate (optional) | `m2-w8-d5-dsa-add-two-numbers` |

Practice-sheet method items: *before coding invariant/complexity/2 edge cases* → substep 1 of every DSA
task; *daily method 5/30/5/5 + log failure* → the 4 substeps of every DSA task; *after coding
reimplement hardest from memory* → Day 6 `…-review-dsa-resolve` (W5–W7; hardest-of-two-weeks-earlier
chosen) / gate mixed sample (W8); *re-solve one problem from two weeks earlier, timed, aloud* → Day 6
review (literal in M2: W5→Trapping Rain Water/W3 D4, W6→Sliding Window Maximum/W4 D5,
W7→Car Fleet/W5 D5; see §P3 on the Friday/Sunday labels); *20-minute pattern-tagged error log* →
Day 6 DSA-review substep 2 (20 min); *DSA log row (hardest/failure/re-solve)* → Day 6 `doneWhen`
W5–W7, gate task W8. *Every-4th-week mixed set of 10* → **partial §P1**.

### IELTS ladder — 20 tasks (official minutes; review fills the 45-min slot)

| Wk | Writing T1 (D1, 20m) | Listening (D2, 30m) | Reading (D3, 20m) | Writing T2 (D4, 40m) | Speaking (D5) |
|---|---|---|---|---|---|
| 5 | process diagram → `m2-w5-d1-ielts-writing-t1` | S1 form → `m2-w5-d2-ielts-listening` | P1 T/F/NG → `m2-w5-d3-ielts-reading` | two-part question → `m2-w5-d4-ielts-writing-t2` | Part 1 home (12m) → `m2-w5-d5-ielts-speaking` |
| 6 | map → `m2-w6-d1-ielts-writing-t1` | S2 map → `m2-w6-d2-ielts-listening` | P1 sentence → `m2-w6-d3-ielts-reading` | opinion essay → `m2-w6-d4-ielts-writing-t2` | Part 1 work (12m) → `m2-w6-d5-ielts-speaking` |
| 7 | mixed charts → `m2-w7-d1-ielts-writing-t1` | S1 table → `m2-w7-d2-ielts-listening` | P1 headings → `m2-w7-d3-ielts-reading` | discussion essay → `m2-w7-d4-ielts-writing-t2` | Part 1 hobbies (12m) → `m2-w7-d5-ielts-speaking` |
| 8 | bar chart → `m2-w8-d1-ielts-writing-t1` | S2 multiple choice → `m2-w8-d2-ielts-listening` | P1 multiple choice → `m2-w8-d3-ielts-reading` | advantages and disadvantages → `m2-w8-d4-ielts-writing-t2` | Part 1 town (12m, 30-min gate slot) → `m2-w8-d5-ielts-speaking` |

Ladder resources follow the sheet's Resource column (official samples / band descriptors /
assessment criteria / Write & Improve / four-skill mocks / reading practice / speaking mock),
reusing the Month 1 verified URLs. Ladder extras: *score every skill weekly on the same 1–9 band
sheet* → every IELTS task `doneWhen` + Day-6 band-sheet substep (`…-review-writing-speaking`;
Week 8: gate evidence substep, §P6); *Writing 150w/20m T1, 250w/40m T2 + writing checklist*
→ Writing tasks' review substeps/checkpoints; *rewrite one paragraph from feedback* → Day-6
rewrite substep (W5–W7; compressed in W8 gate, §P6); *speaking criteria + record 2-min long turn
weekly + fix one repeated error* → Speaking review substeps + Day-6 drill substep (W8: gate
evidence substep). Band-sheet blank template cells have no source values to map (learner-filled).

---

## Items NOT fully mapped / conflicts / partials

**U1 — Raschka Appendix A “Introduction to PyTorch” (book map p. ix, W5): NOT tasked (conflict).**
The chapter map assigns Raschka A to W5, but the Week 5 page's Read-and-connect list contains only
Géron Ch 10 + PyTorch Basics, and the map itself states “the week page gives the assignment”.
Followed the week page; flagged in Week 5 `assumptions[]`. (Géron Ch 10/11/12 map rows match the
week pages and are tasked; all other map rows are `ref` or outside Month 2.)

**P1 — Mixed set of 10 (every 4th week): PARTIAL.** Sampled (10-min timed substep) inside
`m2-w8-d5-gate-month2-review`; a full timed 10-problem set cannot fit the 2 h gate alongside the
Month-2 demo/evidence/decision and is an optional extension, not a tasked 450-min block
(same treatment as Month 1 Week 4).

**P2 — Reading shortfall + Week 8 deload-vs-22 h tension (mapped, flagged).** PDF reading rows sum
below the uniform 150-min read line every week (W5 90, W6 135, W7 105, W8 55). Week 8 compounds
this: the card budgets 22 h including a 135-min buffer, while the deload cycle allows 4×5 h + 2 h
= 22 h *before* buffer. Planned tasks follow the PDF reading rows + deload structure; gaps are
flex/buffer and are itemised in each `budgetReconciliation`/`assumptions[]`. Content coverage is
complete despite the arithmetic tension.

**P3 — “Friday/Sunday” cadence labels: PARTIAL (label only).** Cycle days are not weekdays (p. ii).
Re-solve + 20-min error log sit on Day 6 review (the template's DSA 45 slot). Unlike Month 1, the
two-weeks-earlier rule is literal throughout M2 (W5←W3, W6←W4, W7←W5).

**P4 — Reverse Linked List pattern mismatch.** PDF groups it under W7 “Binary Search” (p. 19); its
standard solution is iterative pointer reversal (O(n)/O(1)). Task placed Day 5 in PDF order with
the mismatch stated in its details/checkpoint and Week 7 `assumptions[]`, following the Month 1
Best-Time-to-Buy-and-Sell-Stock precedent rather than mislabelling it.

**P5 — Theory scheduled by lab dependency, not numeric order (mapped by content).** W5 teaches 1.5
before 1.4, W6 teaches 1.5 before 1.4, W7 teaches 1.4 before 1.3/1.5, W8 teaches 1.3/1.5 early —
in each case because the same-day lab step needs that theory first. All 20 theory items are tasked
(5/week × 20 min) and prerequisites encode the dependencies; flagged in each week's `assumptions[]`.

**P6 — Week 8 review compression (PARTIAL).** The normal Day-6 writing-rewrite / speaking-fix /
band-sheet review has no Day 6 in a deload week; it is compressed into the gate task's evidence
substep (20 min incl. one rewritten paragraph + one speaking fix noted). Week 8 Speaking also runs
at 30 min inside the gate block (timed 12 + review 18) instead of the 45-min slot. Content (all
five IELTS tasks, band scoring) is present; the dedicated review *day* is deloaded away per p. iv.

**P7 — Conditional GPU items (W5 lab 2, W7 setup).** Setups allow “one CPU or GPU” / “one GPU if
available”; GPU timings and transfer splits are recorded where the hardware exists (task details
say so explicitly). No coverage loss: CPU timings, transfer concepts and all metrics are tasked
either way.

**P8 — DSA pattern/invariant table is generic in the source.** Practice sheet p. 19 lists only
“state the invariant before coding / derive [complexity] from the optimal solution” per pattern.
Each DSA task therefore states the correct per-problem invariant and complexity target (derived
from the optimal solution, as instructed) in `details`/`checkpoint` — this is completion of the
source instruction, not invention. Weekly pattern labels (Stack; Stack & Binary Search; Binary
Search; Linked List) are preserved in every task's Pattern field (with §P4 flagged).

**P9 — Optional book refs are sparse by design.** Only four OPTIONAL refs are attached (nield
Ch 4 W5, nield Ch 1 W6, nield Ch 3 W8, beck Ch 31 W8) — each where the chapter/section assignment
is defensible from `books.json` structure. Everywhere else `bookRef` is null rather than decorative
(notably W7, and nield Ch 7 backpropagation material, which the brief's scope excludes). All page
- Pages: merged from books.json (printed + PDF verified against purchased copies); sole exception Fluent Python Ch.1 pending purchased-copy audit.

No other Weeks 5-8 or Month-2 practice-sheet item was found unmapped.

**Resolution (main agent, 2026-12-14):** U1 (Raschka Appendix A, chapter map p.ix -> W5) is now
tasked as optional task `m2-w5-d1-read-raschka-appendix-a` (30m, Day 1; pages merged from
`books.json`: printed pp. 251-288, PDF pp. 273-310 of the purchased ©2025 copy). All
- Pages: merged from books.json (printed + PDF verified against purchased copies); sole exception Fluent Python Ch.1 pending purchased-copy audit.
