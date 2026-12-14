# Week 29 - Load / drift / cost lab report

## Question & setup
Reliability setup: local stub server + open-loop ramp through `load_harness.py`; seed 42; no cloud/provider/GPU calls in this lab
Service under test (TODO - yours): URL/host, how it differs from the stub (real model? queue? provider quota?):
Load shape (TODO - yours): rps levels, prompt lengths, duration per level, concurrency cap:
Drift reference (TODO - yours): reference window/sample, PSI bands, concept metric:
Prices/assumptions (TODO - yours): input/output token prices, cache-hit cost, small-model factor, quantization factor:

## Baseline vs changed metric
Metric for this week: p95 latency | error rate | drift score (KS/PSI) | cost per 1,000 requests

| Run | Configuration | p95 (ms) | Error rate | Drift (PSI / KS verdict) | Cost per 1k | Registry decision | Note |
|---|---|---|---|---|---|---|---|
| 1 | Baseline: single-node happy path, no cache (notebook small ramp + fixture) | fixture p95 list in SUMMARY_W29 | | same-distribution control = stable | 6.00 demo (500in+300out, demo prices) | n/a | replace with your service numbers |
| 2 | Change one variable: failure injection on (kill/429/500/latency) | latency-mode p95 from notebook | 503/429/500 counts in SUMMARY_W29 | | | | recovery asserted after clearing |
| 3 | Change one variable: cache 40% (then routing/quantization) | | | | 3.90 demo cache-only (-35%); 1.65 demo all knobs | | quality guard: within 1 point? |
| 4 | Registry scenarios (healthy / regressed / missing hash / over cost / major drift) | | | | | promote / rollback / hold / hold / rollback (demo) | your candidate: |
| 5 | Repeat with fixed seed | | | | | | |

Extra this week: knee level + bottleneck resource (your service); retraining-trigger decision (retrain/review/no_action) with concept-drop input; per-lever cost savings (cache vs routing vs quantization attributed separately)

## Thresholds justification (TODO - yours)
Knee definition (p95 factor vs absolute ceiling, error-rate limit), drift bands + retrain trigger, cost ceiling, registry max eval drop / error & p95 factors - each defended (user harm protected, false-alarm cost), plus the borderline case that would flip a decision:

## Failure case (what broke, why, fix)
Roadmap example: a service that degrades into raw errors instead of a controlled fallback. Yours (what broke under injection/load, why, the fix - include the fallback verification):

## Done-when checklist
- [ ] Load ramp to the knee recorded (throughput/p95/errors per level; bottleneck named); fixture knee at 30 rps reproduced
- [ ] Kill-worker / 429 / 500 / latency injected; behaviour verified; recovery measured after clearing
- [ ] KS/PSI drift on shifted vs same samples; retraining trigger stated (retrain vs review vs rollback), input-vs-concept drift distinguished
- [ ] Cost per 1,000 broken down by cache/routing/quantization on stated prices; quality re-checked per knob (within one point)
- [ ] Registry decision recorded with evidence (data hash + metrics + approval on the candidate; reason quoted)
- [ ] One failure explained with fix (roadmap; e.g. unbounded queue, retry storm on 429, silent drift, rollback missing)
- [ ] Fresh-clone/repro check passes (identical SUMMARY_W29 decisions/counts on re-run; localhost latencies may vary)

## Next step
