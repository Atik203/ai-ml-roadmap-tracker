# Week 26 - Async pipeline with DLQ: retries, idempotency, circuit breaker

**Goal:** make the model-call path asynchronous and reliable - queues, retries, idempotency, dead-letter handling and a circuit breaker - so failures become data loss or duplication nowhere (roadmap Week 26).

Notebook: `02-async-pipeline-dlq.ipynb` (+ `queue_worker.py` helper)

| Step | Section in notebook |
|---|---|
| 1 | Model call behind an in-memory queue + worker (at-least-once ack/nack) vs sync-no-retry baseline; scripted mock provider 429 then ok |
| 2 | Capped exponential backoff + full jitter (seeded table; ceiling + budget asserts) |
| 3 | Idempotency key around the side effect: redelivery of the same key returns the first result, provider not re-called, exactly one charge (asserted) |
| 4 | Exhausted retries -> DLQ with payload + error; deliberate replay after fix -> success, charged once |
| 5 | 429/500 injection end-to-end; token-bucket limiter (fake clock); circuit-breaker state machine closed -> open -> half-open -> closed (fake clock) |
| 6 | Run table; TODOs: retry policy choices, duplicate-charge crash-window audit, 10x/alert note |

**Setup:** pure Python stdlib only, in-memory (seed 42); backoff delays are computed/recorded, not slept. **Guard notes:** the provider is a scripted mock (429/500 by script) - no network, no API keys, no real charges; replacing it with Redis/SQS/a real provider behind the same Worker interface is the production swap.

**Done when:**
- [ ] Model call moved behind a queue + worker; baseline (sync, no retry) vs queued outcome recorded on the same failure
- [ ] Capped exponential backoff with jitter in place; attempts and total-time budget stated (TODO policy defended)
- [ ] Idempotency key proven: duplicate delivery suppressed, side-effect count stays 1 (asserted), provider not re-called
- [ ] Exhausted retries routed to DLQ with payload + error logged; replay after fix demonstrated and charged once
- [ ] 429/500 injected with no duplicate action; token-bucket limiter and circuit breaker exercised (state transitions shown)
- [ ] `reports/week-26.md` complete (success/retry/p95/duplicates); fresh-clone/repro check passes (identical `SUMMARY_W26`)

**Deliverable:** `reports/week-26.md` (template in this folder). Metric: success rate, retry count, p95 latency, duplicate side effects (baseline: synchronous call with no retry).

**Colab:** run the bootstrap cell first — it clones this repo and cd's into this folder (helper imports assume this folder is the working directory).

## Estimated lab time

~5h of lab work this week per the task-card sub-step budget. Notebooks with TODO skeletons run longer if you implement every TODO yourself — budget accordingly.
