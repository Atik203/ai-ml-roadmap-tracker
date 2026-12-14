# Week 13 - Prompt/model comparison

**Goal:** choose a model on your own eval set, shape prompts, enforce structured output and measure cost/latency before building a RAG feature (roadmap Week 13).

Notebook: `01-prompt-model-comparison.ipynb`

| Step | Section in notebook |
|---|---|
| 1 | Eval-set builder: 36 template examples with expected labels + machine-checkable pass conditions (runnable) |
| 2 | Deterministic MOCK provider (two mock models, by-design invalid JSON slice, simulated latency/tokens) x two prompt templates |
| 3 | JSON-schema validator + retry-once path (real validator; model calls mocked) |
| 4 | 2x2 comparison harness: accuracy, valid-rate, p50/p95 latency, cost/1k (retries billed) |
| 5 | Failure taxonomy markdown (F1-F7) + runnable failure classifier; TODO adversarial probes |

**Setup:** eval set built in-notebook (30-50 examples); two mock models + two templates; one JSON schema; mock-first/no-network by design (a real run swaps MockProvider behind the same interface, key in env var only, temperature 0, model id pinned + logged).

**Done when:**
- [ ] Eval set (30-50, expected outputs + pass conditions) built and asserted
- [ ] Two templates x two models compared on the identical set; accuracy/valid-rate recorded
- [ ] Validator + retry path exercised incl. by-design invalid JSON (repaired + hard-fail counts)
- [ ] p50/p95 latency and cost/1k recorded per config (retries included in tokens)
- [ ] Every failure classified into the F1-F7 taxonomy (runnable counts vs notebook)
- [ ] `reports/week-13.md` complete (accuracy/valid-rate/p50-p95/cost); fresh-clone/repro check passes

**Deliverable:** `reports/week-13.md` (template in this folder). Metric: task accuracy, valid-output rate, p50/p95 latency, cost per 1,000 requests.

## Estimated lab time

~5h of lab work this week per the task-card sub-step budget. Notebooks with TODO skeletons run longer if you implement every TODO yourself — budget accordingly.
