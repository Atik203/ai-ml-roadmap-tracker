# Week 25 - Containerized serving: load test, cost and saturation

**Goal:** deploy (here: stub-serve) an endpoint, measure latency and cost under load, and find the first real capacity limit (roadmap Week 25).

Notebook: `01-containerized-serving.ipynb` (+ `app_stub.py` helper, `Dockerfile` skeleton)

| Step | Section in notebook |
|---|---|
| 1 | Serving concepts: static vs continuous batching, KV-cache memory math (per-token bytes, context x batch totals; real functions) |
| 2 | Containerize + serve: `Dockerfile` skeleton explained; guarded vLLM/GPU cell (runs only with `W25_RUN_VLLM=1` on a GPU host) |
| 3 | Load test at 1/5/20 concurrent users against the LOCAL stub (urllib + ThreadPoolExecutor, p50/p95/error rate per level) |
| 4 | Timeout / max-token cap / bounded queue: server-side clamping + 429 admission probe on the local stub |
| 5 | Cost per 1,000 requests (roadmap worked example reproduced exactly + token-priced variant); saturation finder + plot stub (matplotlib-guarded, text fallback) |
| 6 | Run table; TODOs: serving tuning (timeout/max-token/queue/concurrency), OOM breakpoint + quantization trade, 10x note |

**Setup:** pure Python stdlib only, generated in-notebook (seed 42); the stub listens on an ephemeral localhost port only. **Guard notes:** the Dockerfile is a skeleton and is NOT built in validation; the vLLM cell is guarded and prints a skip everywhere except a GPU host with `W25_RUN_VLLM=1`. No downloads, no API keys, no cloud.

**Done when:**
- [ ] Service containerized with the model/runtime version pinned (Dockerfile TODOs completed for your real server) and health/readiness endpoints responding
- [ ] Load test recorded at 1, 5 and 20 concurrent users: p50/p95, throughput and error rate per level
- [ ] Request timeout, max-token cap and bounded queue in place and probed (client timeout, server clamp, 429 on saturation)
- [ ] Cost per 1,000 requests computed (GPU-time and/or token-priced) and saturation point identified from the sweep
- [ ] `reports/week-25.md` complete (p50/p95/throughput/error/cost); fresh-clone/repro check passes (identical counts/cost in `SUMMARY_W25`; latencies re-measured)

**Deliverable:** `reports/week-25.md` (template in this folder). Metric: p50/p95 latency, throughput, error rate, cost per 1,000 requests (baseline: single request, no batching).

**Colab:** run the bootstrap cell first — it clones this repo and cd's into this folder (helper imports assume this folder is the working directory).

## Estimated lab time

~5h of lab work this week per the task-card sub-step budget. Notebooks with TODO skeletons run longer if you implement every TODO yourself — budget accordingly.
