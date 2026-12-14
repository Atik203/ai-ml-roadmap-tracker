# Week 16 - RAG eval report + contract tests

**Goal:** separate retrieval quality from answer quality, add contract tests, and put an evaluation gate in CI before the first application (roadmap Week 16). Closes Month 4.

Notebook: `04-rag-eval-contract.ipynb` (+ `tests/test_contracts.py`)

| Step | Section in notebook |
|---|---|
| 1 | Eval harness functions (Recall@k, MRR, answer accuracy, token-F1: real/runnable on toy data) + two-layer evaluate_all |
| 2 | Toy eval run separating retrieval misses from generation errors; p50/p95 latency |
| 3 | Contract-test concepts markdown (schema/refusal/citation/latency) -> starter pytest suite in tests/ vs in-file mock |
| 4 | Error-report top-3-categories template + runnable categoriser |
| 5 | CI regression gate markdown (>2% drop fails) + real regression_gate comparator; CI wiring TODO |
| 6 | Judge validation helpers (agreement + Cohen's kappa) — fill with your ≥30 stratified labels |

**Setup:** toy labelled eval set in-notebook (replace with your 50-100 labelled questions for the real run); contract tests run against a minimal in-file mock provider (no network/API keys); CI job is markdown/TODO - nothing is deployed in Month 4.

**Done when:**
- [ ] Harness runs retrieval + answer metrics together; Recall@5/MRR/accuracy/token-F1/p95 reported
- [ ] Failures split retrieval-miss vs generation-error; top-3 error categories written
- [ ] Contract tests (schema/refusal/citation) pass against the mock; latency test xfail/TODO-stated
- [ ] CI regression gate (>2%) specified with frozen-baseline rule; gate comparator toy-checked (pass + fail cases)
- [ ] `reports/week-16.md` complete (same metrics + error categories + gate verdict); fresh-clone/repro check passes

**Deliverable:** `reports/week-16.md` (template in this folder). Metric: Recall@5, answer accuracy, faithfulness, p95 latency, cost per 1,000 (baseline: manual review of ten answers).

## Estimated lab time

~5h of lab work this week per the task-card sub-step budget. Notebooks with TODO skeletons run longer if you implement every TODO yourself — budget accordingly.
