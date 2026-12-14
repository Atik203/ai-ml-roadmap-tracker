# Week 07 — Training discipline and CNNs

**Goal:** read learning curves, choose regularization one variable at a time, and use a CNN/pretrained backbone without leaking data (roadmap Week 7).

Notebook: `03-cnn-transfer.ipynb`

| Step | Section in notebook |
|---|---|
| 1 | Synthetic image data generated at runtime (offline stand-in for CIFAR-10), 70/15/15 split; CIFAR swap-in TODO |
| 2 | `SmallCNN` skeleton with per-stage shapes (conv+BN+ReLU+pool, dropout, head) |
| 3 | Config-driven training/eval helpers; train/val metrics every epoch (training-loop TODO) |
| 4 | SGD-momentum vs Adam; augmentation / dropout / weight-decay ablations, one at a time (TODO) |
| 5 | Frozen vs unfrozen pretrained backbone fine-tune (TODO, with offline fallback noted) |
| 6 | Diagnosis: overfit / underfit / data problem -- evidence from the train-val gap |

**Setup:** dataset generated at runtime (seed 42), `week-07/data/` only if you swap in CIFAR-10 (downloaded locally, never committed). One GPU if available; CPU works for the small synthetic runs (slower, not wrong).

**Done when:**
- [ ] Experiment comparing at least two training configurations saved, with train/val curves plotted
- [ ] Val accuracy, macro-F1 and train-val gap recorded per run vs the baseline config
- [ ] One failure (overfit/underfit/eval-mode bug) diagnosed from the curves with its fix
- [ ] `reports/week-07.md` complete; fresh-clone/repro check passes

**Deliverable:** `reports/week-07.md` (template in this folder). Metric: val acc / macro-F1 / train-val gap.

## Estimated lab time

~5h of lab work this week per the task-card sub-step budget. Notebooks with TODO skeletons run longer if you implement every TODO yourself — budget accordingly.

**Step-number mapping:** notebook Steps 1-3 split task-card lab step 1 into data (1), CNN (2), training loop (3); task-card lab steps 2 (SGD vs Adam) and 3 (regularizers) are the ablation runs in notebook Step 4; notebook Step 5 = task-card lab step 4 (transfer), Step 6 = task-card lab step 5 (diagnosis).
