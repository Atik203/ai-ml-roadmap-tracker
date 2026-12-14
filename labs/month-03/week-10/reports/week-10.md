# Week 10 - Attention from first principles lab report

## Question & setup
Dataset / split / seed:
Devices / environment (torch version, CPU/GPU):

## Baseline vs changed metric
Metric for this week: copy-task loss vs mean-pooling baseline | peak attention memory vs sequence length

| Run | Configuration | Metric | Note |
|---|---|---|---|
| 1 | Baseline | | |
| 2 | Change one variable | | |
| 3 | Repeat (fixed seed 42) | | |

Extra this week: SDPA verification max diff / causal max future weight (must be exactly 0) / memory at T=16,32,64(,128,256):

## Failure case (what broke, why, fix)

## Done-when checklist
- [ ] SDPA from scratch (NumPy + PyTorch) verified against F.scaled_dot_product_attention (max diff recorded)
- [ ] Causal mask: future weights exactly 0 asserted on YOUR function's weights; all-masked-row behaviour recorded
- [ ] Multi-head: output shape == input shape asserted; split/merge round-trip shown
- [ ] Copy task: baseline (mean pooling) loss/acc vs attention model loss/acc, same budget/seed 42
- [ ] Memory vs sequence length table (closed form + at least one timed measurement) in the report
- [ ] One attention map visualized + one head's pattern explained in words
- [ ] Fresh-clone/repro check passes

## Next step
