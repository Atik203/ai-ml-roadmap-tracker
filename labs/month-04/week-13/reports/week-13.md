# Week 13 - Prompt/model comparison lab report

## Question & setup
Dataset / split / seed:
Devices / environment (python version; mock/offline-first - state any real-provider swap):

## Baseline vs changed metric
Metric for this week: task accuracy | valid-output rate | p50/p95 latency (ms) | cost per 1,000 requests

| Run | Configuration | Metric | Note |
|---|---|---|---|
| 1 | Baseline | | |
| 2 | Change one variable | | |
| 3 | Repeat (fixed seed 42) | | |

Extra this week: per-config table (model x template): accuracy / valid-rate / retry-rate / p50 / p95 / $1k; taxonomy counts F1-F7; prompt/model versions + token counts per config

## Failure case (what broke, why, fix)

## Done-when checklist
- [ ] Eval set 30-50 examples with expected outputs + pass conditions (state count + source: template-generated +/- hand-hardened TODOs)
- [ ] 2 templates x 2 models on the same set; Baseline (default prompt/default model) vs Change-one recorded
- [ ] JSON schema + validator + retry path run; invalid-JSON slice repaired vs still-invalid counts stated
- [ ] p50/p95 latency + cost/1k per config (input+output tokens and retries; cache-hit assumption stated)
- [ ] Every failure classified (F1 invalid JSON / F2 schema / F3 wrong label / F4 retry-exhausted / F5 cost-latency / F6-F7 real-run TODOs)
- [ ] One failure explained with fix (roadmap)
- [ ] Fresh-clone/repro check passes (mock determinism: identical SUMMARY on re-run)

## Next step
