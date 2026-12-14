# Week 26 - Async pipeline with DLQ lab report

## Question & setup
Queue / worker / mock provider script: in-memory queue + scripted mock provider (429/500 by script); seed 42; no real provider/charge
Retry policy assumed (TODO - yours): max attempts, base/cap backoff, total budget, retryable statuses, jitter:

## Baseline vs changed metric
Metric for this week: success rate | retry count | p95 latency | duplicate side effects

| Run | Configuration | Success rate | Retries | p95 latency (ms) | Duplicates suppressed / charges | DLQ depth | Note |
|---|---|---|---|---|---|---|---|
| 1 | Baseline: sync call, no retry (scripted 500) | | n/a | | | | work lost |
| 2 | Change one variable: queue + backoff + idempotency (429 then ok) | | | | | | |
| 3 | Duplicate delivery, same idempotency key | | | | charges must stay 1 | | |
| 4 | Exhausted retries -> DLQ -> replay after fix | | | | | | |
| 5 | Repeat with fixed seed | | | | | | |

Extra this week: backoff delay table (ceilings + jittered draws); token-bucket capacity/rate + fake-clock refill result; circuit-breaker transitions observed (closed/open/half-open/closed); mixed 429/500 injection summary

## Retry policy justification (TODO - yours)
When does a message go straight to DLQ instead of retrying? Crash-between-provider-success-and-ack window: ordering + residual duplicate risk:

## Failure case (what broke, why, fix)

## Done-when checklist
- [ ] Model call behind queue + worker; baseline vs queued outcome on the same failure recorded
- [ ] Capped exponential backoff + jitter; attempts/total budget stated and defended
- [ ] Idempotency proven: duplicate delivery suppressed, exactly one charge, provider not re-called
- [ ] DLQ holds payload + error on exhausted retries; deliberate replay succeeds and charges once
- [ ] 429/500 injected with no duplicate action; limiter + circuit breaker exercised
- [ ] One failure explained with fix (roadmap; e.g. retry storm, duplicate charge, poison-message loop)
- [ ] Fresh-clone/repro check passes (identical SUMMARY_W26 on re-run)

## Next step
