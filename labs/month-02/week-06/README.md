# Week 06 — Backpropagation and MLPs

**Goal:** derive backprop once, rebuild it in NumPy and PyTorch, and make the training loop stop being magic (roadmap Week 6).

Notebook: `02-mlp-training.ipynb`

| Step | Section in notebook |
|---|---|
| 1 | Synthetic blob data (offline stand-in for the MNIST/Fashion subset), 60/20/20 split; NumPy MLP forward/backward skeletons |
| 2 | PyTorch `TwoLayerMLP` twin; per-parameter grad comparison vs NumPy on the same batch/init |
| 3 | SGD + Adam at 3 learning rates; loss curves + per-layer grad norms logged (training-loop TODO) |
| 4 | Activation swap ReLU/tanh/GELU + dead-ReLU-unit counting (comparison TODO) |
| 5 | Run table + one failed-configuration write-up pointer |

**Setup:** data generated at runtime by the notebook (seed 42); swapping in a flattened MNIST/Fashion-MNIST subset on the same 60/20/20 split is the marked TODO. CPU is enough (roadmap: "CPU is enough"); GPU optional.

**Done when:**
- [ ] Independently written MLP training loop (NumPy + PyTorch) with plotted loss curves
- [ ] Test accuracy/loss and per-layer grad norms recorded vs the logistic-regression baseline
- [ ] One failed configuration (NaN / vanishing grads / dead units / one-class predictions) explained with fix
- [ ] `reports/week-06.md` complete; fresh-clone/repro check passes

**Deliverable:** `reports/week-06.md` (template in this folder). Metric: test acc/loss + per-layer grad norm.

## Estimated lab time

~5h of lab work this week per the task-card sub-step budget. Notebooks with TODO skeletons run longer if you implement every TODO yourself — budget accordingly.
