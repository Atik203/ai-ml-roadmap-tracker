# Week 11 - Transformer block + tiny char LM lab report

## Question & setup
Dataset / split / seed:
Devices / environment (torch version, CPU/GPU):

## Baseline vs changed metric
Metric for this week: validation loss / perplexity vs bigram baseline | parameter count

| Run | Configuration | Metric | Note |
|---|---|---|---|
| 1 | Baseline | | |
| 2 | Change one variable | | |
| 3 | Repeat (fixed seed 42) | | |

Extra this week: config (context, layers, d_model, heads, position scheme, tied embeddings) / parameter-count reconciliation (helper vs sum(p.numel())) / ablation rows (no-positional, post-norm):

## Failure case (what broke, why, fix)

## Done-when checklist
- [ ] Pre-norm block implemented with shape asserts; 2-block stack shape-verified at every stage (no drift)
- [ ] Char LM trained a few hundred steps (smoke run + roadmap run distinguished); val loss/perplexity recorded
- [ ] Bigram baseline row vs transformer rows (same tokenizer/data split)
- [ ] Parameter count recorded and reconciled with the model; architecture diagram saved (context + tokenizer + position scheme recorded with it)
- [ ] Ablation A (no positional encoding) and Ablation B (post-norm) recorded, one variable at a time, seed 42
- [ ] Fresh-clone/repro check passes

## Next step
