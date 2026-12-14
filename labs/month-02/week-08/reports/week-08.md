# Week 08 — Reproducibility lab report

## Question & setup
Dataset / split / seed:
Devices / environment (torch version, CPU/GPU):

## Baseline vs changed metric
Metric for this week: seed variance (mean +/- std) | coverage | run-twice diff.

| Run | Configuration | Metric | Note |
|---|---|---|---|
| 1 | Baseline | | |
| 2 | Change one variable | | |
| 3 | Repeat (fixed seed 42) | | |

Extra this week (if applicable): git SHA / data hash / MLflow run ID / seed per run:

## Failure case (what broke, why, fix)

## Done-when checklist
- [ ] Central seed control in use; same run twice seeded -> identical metrics/logits (diff recorded)
- [ ] Unseeded baseline run diffed against the seeded run (worked-example drill)
- [ ] Checkpoint save/reload: identical logits asserted on a fixed batch (weights + optimizer + epoch + config)
- [ ] MLflow local run logged: params (seed + data hash), metrics, checkpoint artifact; run ID + git SHA recorded
- [ ] Dataset versioned with DVC (local remote); hash recorded and re-verified after pull/checkout
- [ ] Pytest suite network-free: shape, determinism (xfail removed or kept with reason), checkpoint, metric, mocked provider
- [ ] Fresh-clone/repro check passes (notebook + tests run from a clean checkout)

## Next step
