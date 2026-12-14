# Week 05 — PyTorch core

**Goal:** tensors, devices, autograd and data loading made mechanical, so later model bugs are model bugs and not shape bugs (roadmap Week 5).

Notebook: `01-tensor-dataloader.ipynb`

| Step | Section in notebook |
|---|---|
| 1 | Tensor ops: broadcasting, view/reshape, einsum; 1024x1024 matmul timed CPU vs GPU (+ manual-linear TODO) |
| 2 | Map-style `Dataset` + `DataLoader` with custom `pad_collate` on synthetic variable-length data (real-source swap TODO) |
| 3 | One linear layer trained with autograd vs closed-form `lstsq` reference (training-loop TODO) |
| 4 | Profile data loading vs compute; samples/sec; remove the larger cost (profiler TODO) |
| 5 | Run table + write-up pointer |

**Setup:** synthetic tensors/datasets generated in the notebook at runtime (nothing to download); optional torchvision CIFAR-10 subset swap-in is a TODO. Seed 42. CPU is enough for every step; a GPU only adds the CPU-vs-GPU matmul comparison. Assertions on shape/dtype/device at each boundary.

**Done when:**
- [ ] Tensor/DataLoader notebook + small dataset-loading experiment saved and runnable from the week folder
- [ ] Max abs error vs reference + samples/sec recorded for baseline and changed runs
- [ ] One shape/dtype/device failure at the batch boundary explained with its fix
- [ ] `reports/week-05.md` complete; fresh-clone/repro check passes

**Deliverable:** `reports/week-05.md` (template in this folder). Metric: max abs error vs reference, step time, samples/sec.

## Estimated lab time

~5h of lab work this week per the task-card sub-step budget. Notebooks with TODO skeletons run longer if you implement every TODO yourself — budget accordingly.

**Step-number mapping:** notebook Steps 1-4 = task-card lab steps 1+2 (tensor ops + matmul timing), 3 (Dataset/DataLoader), 4 (autograd linear layer), 5 (profile/write-up); the run table closes notebook Step 4.
