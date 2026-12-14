# Week 29 - Reliability, drift and cost: load to the knee, inject failures, decide promote/rollback

**Goal:** production quality is reliability, drift and cost together - load-test the service to its knee, inject failures and verify behaviour, measure drift with a retraining trigger, price every request, and make a registry promote/rollback decision from evidence (roadmap Week 29).

Notebook: `01-load-drift-cost.ipynb` (+ `load_harness.py` helper)

| Step | Section in notebook |
|---|---|
| 1 | Open-loop ramp (1->50 rps shape): small localhost ramp measured for real (throughput, p50/p95, statuses) + knee finder reproducing the roadmap worked example (p95 knees at 30 rps) on a labelled synthetic fixture |
| 2 | Failure injection on the stub: kill-worker (503), forced 429 with Retry-After, forced 500, added latency - each measured by the client, then cleared with recovery asserted |
| 3 | Drift: KS statistic/p-value + PSI on same vs shifted samples (seed 42); retraining trigger separating input drift (early warning) from concept drift (retrain) |
| 4 | Cost per 1,000 broken down by cache hit rate, small-model routing fraction and quantization factor (real arithmetic, per-lever savings; 40% cache hit -> 35% saving asserted) + quality-within-one-point guard |
| 5 | Registry decision stub: metrics dict -> promote / rollback / hold + reason (data hash + approval + sample-size evidence gate, eval/error/p95/drift breaches, cost ceiling) |
| 6 | Run table; TODOs: full ramp + game day on your own service, drift/trigger policy, cost knobs on your prices |

**Setup:** pure Python stdlib + NumPy (drift only), threaded stub on 127.0.0.1 ephemeral port, generated in-notebook (seed 42). **Guard notes:** NO cloud service, NO provider/GPU calls, NO downloads in this lab - the stub is local and the 30-rps knee fixture is labelled synthetic. Running the ramp against your deployed service is a TODO on your own infrastructure, never a provider endpoint from this lab.

**Done when:**
- [ ] Load test to the knee recorded (throughput + p95 + error rate per level, bottleneck named); roadmap fixture knee reproduced at 30 rps in-notebook
- [ ] Worker death, 429 and 500 injected and behaviour verified (retries/timeouts/fallback instead of assumed degradation); recovery after clearing toggles measured
- [ ] Drift computed (KS/PSI) on a shifted sample vs same-distribution control; retraining trigger defined (input vs concept drift; retrain vs review vs rollback)
- [ ] Cost per 1,000 broken down by cache, routing and quantization with stated prices; quality re-checked after each knob (within one point)
- [ ] Registry promote-or-rollback decision recorded with evidence (data hash, metrics, approval carried by the candidate)
- [ ] `reports/week-29.md` complete (p95/error-rate/drift/cost-per-1k); fresh-clone/repro check passes (identical `SUMMARY_W29` decisions/counts on re-run)

**Deliverable:** `reports/week-29.md` (template in this folder). Metric: p95 latency, error rate, drift score (KS/PSI), cost per 1,000 requests (baseline: single-node happy path, no cache).

**Colab:** run the bootstrap cell first — it clones this repo and cd's into this folder (helper imports assume this folder is the working directory).

## Estimated lab time

~5h of lab work this week per the task-card sub-step budget. Notebooks with TODO skeletons run longer if you implement every TODO yourself — budget accordingly.
