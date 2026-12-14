# Week 10 - Attention from first principles

**Goal:** implement scaled dot-product attention from the equation, verify it against PyTorch, and make masking and multi-head behaviour explicit (roadmap Week 10).

Notebook: `02-attention.ipynb`

| Step | Section in notebook |
|---|---|
| 1 | SDPA from scratch in NumPy and PyTorch TODO (stable softmax scaffold runnable) |
| 2 | Verify vs `torch.nn.functional.scaled_dot_product_attention` -- guarded verification cell (clear skip message if torch missing) |
| 3 | Causal mask: builder + exact-zero future-weight assertion (runnable); wire to your function TODO |
| 4 | Multi-head attention TODO; split/merge shape helpers runnable with round-trip assert |
| 5 | Copy task vs mean-pooling baseline TODO; attention-memory-vs-sequence-length table (runnable closed form) |
| 6 | Attention-map visualization stub (plots if matplotlib exists, else numeric table) + head-pattern explanation |

**Setup:** synthetic sequences and a tiny copy task generated in-notebook (no downloads); CPU is enough; sequence length 16-64 for the model work (memory table extends to 256); seed 42. PyTorch is required for the Step 2 verification and the torch exercises -- the cell is guarded and tells you to `pip install torch` if it is missing; NumPy scaffolding runs regardless either way.

**Done when:**
- [ ] SDPA from scratch matches `F.scaled_dot_product_attention` (max diff recorded); NumPy version checked too
- [ ] Causal test asserts future weights are exactly 0 for your function; bad-mask/all-masked-row failure explained
- [ ] Multi-head output shape == input shape asserted; split/merge round-trip shown
- [ ] Copy-task loss recorded vs the mean-pooling baseline; memory-vs-sequence-length table (and a timed sanity check) in the report
- [ ] One attention map visualized with a written explanation of one head's pattern
- [ ] `reports/week-10.md` complete; fresh-clone/repro check passes

**Deliverable:** `reports/week-10.md` (template in this folder). Metric: copy-task loss + memory vs sequence length.

## Estimated lab time

~5h of lab work this week per the task-card sub-step budget. Notebooks with TODO skeletons run longer if you implement every TODO yourself — budget accordingly.
