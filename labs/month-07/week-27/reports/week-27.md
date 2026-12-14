# Week 27 - Observability + SLO lab report

## Question & setup
Stack: pure-python/numpy helpers (`observability.py`); OTel/scipy guarded (state ran or skipped); seed 42; synthetic data only
SLO(s) assumed (TODO - yours): SLI, target, window for your service:
Eval set / gate policy: baseline version, max allowed drop, absolute floor:

## Baseline vs changed metric
Metric for this week: trace coverage | p95 latency | error rate | error-budget burn | eval score

| Run | Configuration | Trace coverage | p95 (ms) | Error rate | Error-budget burn | Eval score (gate pass?) | Note |
|---|---|---|---|---|---|---|---|
| 1 | Baseline: application logs only | | | | n/a | | no join by request ID |
| 2 | Change one variable: + spans, metrics, SLO (100 synthetic requests) | 0.98 demo (yours: ) | | | | | |
| 3 | Eval gate: candidate within allowed drop | | | | | 0.895 vs 0.90 = pass | |
| 4 | Eval gate: candidate regressed beyond drop | | | | | 0.85 vs 0.90 = fail (exit 1) | |
| 5 | Repeat with fixed seed | | | | | | |

Extra this week: redaction canaries (email/card/key masked, secret keys nulled); SLO budgets (99% = 432 min = 7.2h, 99.5% = 3.6h per 30d) + your burn-rate reading; drift same-vs-shifted (PSI/KS values + verdict); histogram p50/p95/p99

## SLO / alert design (TODO - yours)
Three SLOs (SLI/target/window/budget each), fast/slow burn-rate alerts + first runbook step per alert, and the synthetic failure you injected with time-to-detect:

## Failure case (what broke, why, fix)

## Done-when checklist
- [ ] Correlation-ID spans join one request end to end; trace coverage reported
- [ ] Structured logs with PII/secrets redacted at the boundary (no canary string survives)
- [ ] Latency/error/cost/quality metrics present (quality SLI named, not logs-only)
- [ ] SLO error budget computed and burn rate interpretable (99% = 7.2h/30d asserted)
- [ ] Eval gate blocks a regressed candidate (exit code 1); drift (KS/PSI) flags shifted data for review
- [ ] One failure explained with fix (roadmap; e.g. untraceable slow request, PII in logs, alert fatigue)
- [ ] Fresh-clone/repro check passes (identical SUMMARY_W27 on re-run)

## Next step
