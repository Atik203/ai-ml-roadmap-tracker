# Week 25 - Containerized serving lab report

## Question & setup
Endpoint / setup: local stub (`app_stub.py`) on ephemeral localhost port for validation; real endpoint (vLLM/hosted, guarded cell) only with `W25_RUN_VLLM=1` - state which you ran
Container: Dockerfile skeleton built? (not built in validation) / model + runtime versions pinned:
Prompt length fixed, seed: 42;
Devices / environment (python version; GPU used or guarded-skip - state which):

## Baseline vs changed metric
Metric for this week: p50 latency | p95 latency | throughput | error rate | cost per 1,000 requests

| Run | Configuration | p50 (ms) | p95 (ms) | Throughput (rps) | Errors / error rate | Cost per 1k | Note |
|---|---|---|---|---|---|---|---|
| 1 | Baseline: single request / 1 concurrent user, no batching | | | | | | |
| 2 | Change one variable: 5 concurrent users | | | | | | |
| 3 | Change one variable: 20 concurrent users | | | | | | |
| 4 | Repeat with fixed seed / fixed prompt | | | | | | |

Extra this week: bounded-queue probe (200s vs 429 `bounded_queue_full`); max-token clamp (requested vs applied); client timeout used; cost method (GPU-time $/hour at stated tok/s vs token-priced $/1M in/out); saturation users level + budget breached (p95/error) or "no breach - headroom at 20"

## Saturation + plot
Paste/summarise the saturation plot (or text plot) and name the first resource to saturate (queue/KV/GPU):

## Serving tuning justification (TODO - yours)
Chosen timeout, max-token cap, bounded-queue depth, concurrency target, quantization decision - each defended from the sweep above, not a default. What breaks first when each is loosened (10x note):

## Failure case (what broke, why, fix)

## Done-when checklist
- [ ] Containerized service with pinned version and /health + /ready responding (Dockerfile TODOs completed for your real server)
- [ ] Load test at 1/5/20 concurrent users recorded (p50/p95/throughput/error rate)
- [ ] Timeout, max-token cap and bounded queue in place and probed
- [ ] Cost per 1,000 requests computed; saturation point identified
- [ ] One failure explained with fix (roadmap; e.g. OOM from long context, unbounded queue, cold start)
- [ ] Fresh-clone/repro check passes (identical SUMMARY_W25 counts/cost on re-run; latencies re-measured)

## Next step
