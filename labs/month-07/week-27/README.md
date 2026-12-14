# Week 27 - Observability: traces, SLOs, drift and eval-gated CI

**Goal:** add traces, metrics, structured logs, drift checks and SLOs, then gate evaluation in CI so quality is observable like latency (roadmap Week 27).

Notebook: `03-observability-slo.ipynb` (+ `observability.py` helper)

| Step | Section in notebook |
|---|---|
| 1 | Correlation ID + nested spans around retrieve/generate/tool (contextvars); trace-coverage metric |
| 2 | Structured JSON logs with PII redaction at the boundary (email/card/token patterns + secret keys; leak asserts) |
| 3 | Metrics dashboards data: labelled counters + latency histogram over 100 synthetic requests (p50/p95/p99, error rate) |
| 4 | SLO + error budget: 99% = 7.2h/30d and 99.5% = 3.6h/30d (asserted); burn-rate reading |
| 5 | Drift: KS statistic/p-value + PSI on same vs shifted toy data; eval-gate decision (pass/fail + CI exit code); guarded OTel/scipy cells; eval-gate CI YAML skeleton (markdown) |
| 6 | Run table; TODOs: SLO/alert design (3 SLOs + burn alerts + runbook), synthetic-failure injection, quality-SLI dashboard gap |

**Setup:** pure Python + NumPy, generated in-notebook (seed 42); no real user data - PII strings in Step 2 are synthetic canaries for the redactor. **Guard notes:** OpenTelemetry/scipy cells are guarded (compile-checked, skip if absent) with install notes; the CI YAML is a markdown template, not a live pipeline. No hosted stack, no downloads.

**Done when:**
- [ ] Correlation ID joins retrieve/generate/tool spans on one request; trace coverage reported
- [ ] Structured logs emitted with PII/secrets redacted before storage (asserted: no canary string survives)
- [ ] Dashboards data built for latency, errors, cost and quality (Step 3 metrics + your quality SLI added)
- [ ] One SLO defined with its error budget computed (99% = 7.2h/30d check); burn rate readable from the calculator
- [ ] Eval gate in CI fails on a quality regression beyond the allowed drop (exit code shown); drift (KS/PSI) triggers review on shifted data
- [ ] `reports/week-27.md` complete (trace-coverage/p95/error-budget-burn/eval score); fresh-clone/repro check passes (identical `SUMMARY_W27`)

**Deliverable:** `reports/week-27.md` (template in this folder). Metric: trace coverage, p95, error rate, error-budget burn, eval score (baseline: application logs only).

**Colab:** run the bootstrap cell first — it clones this repo and cd's into this folder (helper imports assume this folder is the working directory).

## Estimated lab time

~5h of lab work this week per the task-card sub-step budget. Notebooks with TODO skeletons run longer if you implement every TODO yourself — budget accordingly.
