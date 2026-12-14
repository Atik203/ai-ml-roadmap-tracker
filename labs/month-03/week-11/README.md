# Week 11 - Transformer architecture

**Goal:** assemble the pre-norm block, add positions and residuals, stack two blocks and train a tiny character LM so the architecture stops being a diagram (roadmap Week 11).

Notebook: `03-transformer-block.ipynb`

| Step | Section in notebook |
|---|---|
| 1 | Pre-norm block TODO with explicit shape asserts; runnable shape-chain checker |
| 2 | 2-block stack + positional information (learned/sinusoidal/RoPE -- record the scheme); char-corpus/batch scaffolding runnable |
| 3 | Train char LM for a few hundred steps TODO; bigram baseline runnable (val loss/perplexity today, no torch needed) |
| 4 | Ablation TODOs: remove positional encoding; pre-norm vs post-norm (same seed/steps) |
| 5 | Architecture diagram stub (runnable text/shape trace) + parameter-count helper (real, pure-python math) |

**Setup:** tiny Shakespeare by default via the built-in sample; optional verified tiny-Shakespeare download into `data/` (runtime-only, see `data/README.md`); character tokenizer; context 128 for the roadmap run (smoke config first: context 32, ~20 steps); 2 layers for the stack check; seed 42. CPU is enough for a smoke/small run at d_model 64-128 -- expect minutes for a few hundred CPU steps at the full config, less on any GPU; budget for the ablation repeats. Reuse your Week 10 attention by pasting it in.

**Done when:**
- [ ] Pre-norm block implemented; shape verified at every stage of the 2-block stack (no drift)
- [ ] Char LM trained a few hundred steps; val loss/perplexity recorded vs the bigram baseline
- [ ] Parameter count reconciled (helper vs `sum(p.numel())`); diagram artifact saved with context/tokenizer/position scheme
- [ ] Ablations recorded: no-positional-encoding and post-norm (one variable at a time, seed 42)
- [ ] `reports/week-11.md` complete (val loss/perplexity + param count vs bigram); fresh-clone/repro check passes

**Deliverable:** `reports/week-11.md` (template in this folder). Metric: val loss/perplexity + parameter count vs bigram.

## Estimated lab time

~5h of lab work this week per the task-card sub-step budget. Notebooks with TODO skeletons run longer if you implement every TODO yourself — budget accordingly.
