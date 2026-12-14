# Month 7 coverage checklist - Weeks 25-28

Proves every Theory item, Reading, Lab step, Setup, Baseline/Metric/Failure, Run table, Done-When item,
Checkpoint question, Software/Core thread, DSA problem, IELTS task, Interview-focus item, artifact and the
Month 7 gate from PDF Weeks 25-28 (printed pp. 61-68) and the Month 7 practice sheets (DSA p. 69, IELTS
p. 70) maps to ≥1 task in `week-25.json` … `week-28.json`. Front matter used: Day 1-7 template (p. ii),
deload rule (p. iv), buy table (p. v), book chapter map (p. ix), Month 7 gate (p. 81). Book edition/offset
audit: `docs/books/month-07-index.md` + `content/books-additions-month-07.json`.

## Allocation rules applied (assumptions)

- **Normal weeks (25-27):** Day 1 deep/free, Day 2 class, Day 3 class, Day 4 deep/free, Day 5 deep/free,
  Day 6 review 2 h (DSA re-solve/error-log 45 + writing/speaking review 45 + mock/checkpoint 30),
  Day 7 rest (0 min). Focus-day blocks per p. ii: AI/ML 150, Software 30, Core 30, DSA 45,
  Writing/English 45. Unfilled block time = flex/buffer, **not tasked**. Software/Core are tasked
  3x/week (90 min each line) as in Months 1-6; the remaining block occurrences stay flex.
  AI/ML sub-block overruns (flagged, ¶P5): W25 Day 1 = 170 (+20, the whole 90-min Huyen Ch 9 reading
  sits on Day 1); W28 Day 3 = 160 (+10, deload two-lab day). Every day total stays ≤ the 300-min ceiling
  (W25 290/265/230/200/230 · W26 245/265/200/220/210 · W27 245/230/200/240/210 · W28 245/230/280/280,
  Day-5 gate block 120 + optional DSA 45).
- **Week 28 DELOAD (explicit assumption, p. iv):** Days 1-4 focus, **Day 5 = 2 h Month-7 gate/review**
  (gate task 90 + IELTS Speaking 30 = 120), Days 6-7 rest. No Day 6 review day in Week 28.
  DSA #5 (Pow(x, n)) sits on gate Day 5 as an **optional** 45-min task outside the 120-min gate block.
  IELTS Speaking sits inside the gate block at 30 min (timed 12 + review 18).
- **DSA:** exactly 1/focus day in PDF sheet order, 5/week = 20. Every DSA task embeds the practice-sheet
  daily method in its `subSteps` (5 restate invariant/edge cases · 30 solve · 5 complexity aloud ·
  5 compare + log failure). Per-problem invariant/complexity are derived (sheet p. 69 states only the
  generic "state the invariant before coding / derive from the optimal solution"; see ¶P8).
  Week patterns (p. 69): W25 Greedy · W26 Greedy & Intervals · W27 Sorting & Intervals · W28 Math & Geometry.
- **IELTS:** 1/focus day in slot order (Writing T1 D1 · Listening D2 · Reading D3 · Writing T2 D4 ·
  Speaking D5), official minutes + review to fill the 45-min slot (Week 28 Speaking = 30 in gate
  block). Listening is assigned "Full test" and Reading is assigned multi-passage sets in all four
  weeks - see ¶P7.
- Pages: merged from books.json (printed + PDF verified against purchased copies); sole exception Fluent Python Ch.1 pending purchased-copy audit.
  (per brief; verified merge data is in `content/books.json` for pre-existing slugs and in
  `docs/books/month-07-index.md` / `content/books-additions-month-07.json` for Release It!). Assigned refs:
  ai-engineering Ch 9 (W25), ddia chapter range "1-2" (W26), evals-ai-engineers Ch 11 (W27),
  ai-engineering Ch 10 (W28). Support refs: **release-it Ch 5 sections in Week 26 only** (Decoupling
  Middleware → theory 1.1; Timeouts → theory 1.2; Circuit Breaker → theory 1.5; Create Back Pressure →
  Day 4 core; Bulkheads → Day 5 software). Resource-only readings with verified official URLs and no
  slug: Domain-Specific Small Language Models Ch 6 (W25, Manning), Database Internals Ch 8-9 (W26,
  O'Reilly). Cross-checks: ai-engineering Ch 9 **match**; evals Ch 11 **match**; **ai-engineering Ch 10
  label mismatch** (PDF "Guardrails and gateways" vs stored "AI Engineering Architecture and User
  Feedback"); **DDIA gloss mismatch** (PDF "Reliable data systems" vs stored Ch 1/Ch 2 headings) (¶P9).
- **External URLs (verified by fetch 2026-12-14, official domains only):** vLLM OpenAI-compatible API
  page (`docs.vllm.ai/en/latest/serving/openai_compatible_server.html`), OpenTelemetry Python docs
  (`opentelemetry.io/docs/languages/python/`), Terraform tutorials
  (`developer.hashicorp.com/terraform/tutorials`), Manning book page for Domain-Specific SLMs
  (`manning.com/books/domain-specific-small-language-models`), O'Reilly book page for Database Internals
  (`oreilly.com/library/view/database-internals/9781492040330/`). All other resources reuse Months 1-6
  verified URLs (LeetCode `https://leetcode.com/problems/<slug>/` with slugs derived from the PDF problem
  names; IELTS official samples / band descriptors / assessment criteria / Write & Improve / British
  Council mocks by the sheet's Resource column); local-book and dataset resources carry `url: null`
  ("your copy" / built in lab).
- **Week-budget reconciliation:** `weekBudgetMinutes` uses the prescribed Month 7 set
  (read 150 · lab 300 · DSA 225 · IELTS 210 · software 90 · core 90 · review 120 · **buffer 150**), which
  sums to 1335 min (22.25 h) - 15 min over the PDF 22 h line, whose buffer is 135 (flagged in every week's
  `assumptions[]`/`budgetReconciliation[]`; set buffer to 135 for a strict 22 h sum). Planned tasks match
  the PDF `lab`/`dsa`/`software`/`core` lines exactly and the `review` line (W28: gate 90 inside the
  Day-5 block). Reading tasks sum to the PDF reading rows (W25 **165**, W26 90, W27 75, W28 75) - W25 is
  15 min *over* the uniform 150 line, the others under it; gaps/overages are flex/buffer, not invented or
  trimmed reading (¶P2). IELTS slot-fill = 225 vs 210 line (+15) in W25-27; W28 IELTS = 210 exactly.
  `theory`+`math` = 120/wk are AI/ML-block study not itemised in the budget lines. Buffer is never a task.
  Per-week arithmetic is in each file's `budgetReconciliation`.
  Planned totals (from tasks): W25 1335 · W26 1260 · W27 1245 · W28 1200.

Day-6 review and rest tasks (referenced by pattern in the week tables): `m7-w25-d6-review-dsa-resolve`,
`m7-w25-d6-review-writing-speaking`, `m7-w25-d7-rest`; `m7-w26-d6-review-dsa-resolve`,
`m7-w26-d6-review-writing-speaking`, `m7-w26-d7-rest`; `m7-w27-d6-review-dsa-resolve`,
`m7-w27-d6-review-writing-speaking`, `m7-w27-d7-rest`; `m7-w28-d6-rest`, `m7-w28-d7-rest`
(W28 Day 6 is rest under the deload rule - the review content sits in the Day 5 gate task, ¶P1).

Task counts: W25 34 · W26 33 · W27 33 · W28 32 = **132 tasks**. Types overall: theory 20 · reading 9 ·
lab 20 · math 4 · software 12 · core-cs 12 · dsa 20 · ielts 20 · review 9 · gate 1 · rest 5.
Lab tasks carry the prescribed paths (`labs/month-07/week-25/01-containerized-serving.ipynb`,
`./week-26/02-async-pipeline-dlq.ipynb`, `./week-27/03-observability-slo.ipynb`,
`./week-28/04-canary-release.ipynb`). Lab notebook files themselves are out of scope for this
content task (main agent owns `labs/`).

---

## Week 25 - Deploy the LLM service (PDF pp. 61-62) · budget 22 h

| Source item | Maps to task(s) |
|---|---|
| Why/Concept/Key model (vLLM/OpenAI-compatible serving, batching, concurrency, timeouts, quantization, GPU memory; record p50/p95, throughput, cost/1k; GPU-less fallback = hosted endpoint or small CPU model; capacity = concurrency × tok/s, latency = queue + prefill + decode) | Week-level `goal`/`keyModel`; theories 1.1-1.5, lab steps 1-5 |
| Theory 1.1 Serving (PagedAttention KV blocks; continuous batching mixes request stages) | `m7-w25-d1-theory-1.1-serving` (+ lab steps 1-2) |
| Theory 1.2 Batching (throughput ↑ / latency ↑; operating point is a product decision) | `m7-w25-d3-theory-1.2-batching` (+ lab step 3; Day 3 by dependency, ¶P4) |
| Theory 1.3 Concurrency (workers, async I/O, bounded queue; unbounded concurrency turns a spike into an outage) | `m7-w25-d4-theory-1.3-concurrency` (+ lab step 4) |
| Theory 1.4 GPU memory (weights + KV cache + activations fit; quantization ↓ weights; context/batch drive cache) | `m7-w25-d2-theory-1.4-gpu-memory` (+ lab step 2; Day 2 by dependency, ¶P4; Domain SLMs Ch 6 reading same day) |
| Theory 1.5 Service metrics (p50/p95/p99, tok/s, error rate, cost/1k) | `m7-w25-d5-theory-1.5-service-metrics` (+ lab step 5) |
| Reading: Huyen Ch 9 Inference optimization (90) | `m7-w25-d1-read-huyen-ch9` (`bookRef` ai-engineering Ch 9; heading cross-checked vs books.json - match) |
| Reading: Domain SLMs Ch 6 Quantization (45) | `m7-w25-d2-read-domain-slms-ch6` (resource-only, no slug; verified official Manning URL; Ch 4 not tasked - Month 8) |
| Reading: vLLM docs OpenAI-compatible API (30) | `m7-w25-d3-read-vllm-openai-api` (resource-only, verified official docs.vllm.ai URL; `bookRef` null) |
| Read-with-purpose x3 | Purpose-note substep in all three reading tasks |
| Worked example (1,000 req/day × 800 tok = 800k tok; ÷2,000 tok/s = 400 s; @ $2/h ≈ $0.22/day) | `m7-w25-d2-math-worked-example-cost` (recomputed); week-level `workedExample` |
| Checkpoint Q1 why p95 not average · Q2 KV-cache cost vs context · Q3 when quantization is the right trade | `m7-w25-d5-theory-1.5-service-metrics` / `m7-w25-d2-theory-1.4-gpu-memory` / `m7-w25-d2-read-domain-slms-ch6` (`checkpoint` fields) + `m7-w25-d6-review-mock-checkpoint` |
| Setup: small model on GPU or hosted endpoint; Docker; k6/Locust; 1-20 concurrent users; fixed prompt lengths | `m7-w25-d1-lab-step1-containerize-pin` (details/resource); week-level `labSetup` |
| Lab 1: containerize + pin model version | `m7-w25-d1-lab-step1-containerize-pin` |
| Lab 2: serve with vLLM / OpenAI-compatible runtime | `m7-w25-d2-lab-step2-serve-vllm` |
| Lab 3: load test 1/5/20 users, record p50/p95 | `m7-w25-d3-lab-step3-load-test` |
| Lab 4: request timeout + max-token cap + bounded queue | `m7-w25-d4-lab-step4-bounds` |
| Lab 5: cost per 1,000 + saturation point (+ write-up) | `m7-w25-d5-lab-step5-cost-saturation-writeup` |
| Baseline: single request, no batching · Metric: p95, throughput, error rate, cost/1k · Failure: OOM / timeouts / unbounded latency growth (+ Learn failure modes: unbounded queue, cold-start latency, OOM from long context) | Lab steps 1/3/4/5 `doneWhen`/`checkpoint`; week-level `labBaseline`/`labMetric`/`labFailure` |
| Run table (1 baseline · 2 change one variable · 3 repeat fixed seed) | Lab 1 (row 1 baseline recorded) + lab 3 (baseline measured on the load harness) + lab 5 (rows 2-3 completed: Day 4 bounds as the one-variable change, fixed-prompt repeat) |
| Done 1: artifact (containerized service + measured p50/p95 & cost baseline) · 2: baseline/changed metric · 3: one failure explained · 4: fresh-clone/repro passes | 1-3 in `m7-w25-d5-lab-step5-cost-saturation-writeup` (`doneWhen`); 4 in `m7-w25-d5-software-clean-smoke` (+ lab step 5 doneWhen) |
| Lab write-up (one page) | `m7-w25-d5-lab-step5-cost-saturation-writeup` (write-up substep) |
| Production note: autoscale on queue depth, cap max tokens, alert on p95 + error rate | Lab step 5 `checkpoint`; week-level `productionNote`; alert thresholds carried to W27 SLO tasks |
| Software: Dockerize; typed API with health/readiness, timeouts, bounded retries | `m7-w25-d1-software-docker-health` · `m7-w25-d3-software-timeouts-retries` · `m7-w25-d5-software-clean-smoke` |
| Core CS: containers, ports, networking, resource limits, cold start | `m7-w25-d2-core-cs-containers-ports-limits` · `m7-w25-d4-core-cs-networking-coldstart` · `m7-w25-d5-core-cs-limits-audit` |
| Interview: Explain continuous batching · Compare latency vs throughput · Debug OOM under load · Measure p95 & cost/1k · Design a serving architecture (pick 3, 2 stretch) | `interviewFocus[]` (5 items) + `m7-w25-d6-review-mock-checkpoint` (all five rehearsed at outline level, one aloud in full) |
| Artifact: Containerized service with a measured p50/p95 latency and cost baseline | `m7-w25-d5-lab-step5-cost-saturation-writeup`; week-level `artifact` |

## Week 26 - Async processing and reliability (PDF pp. 63-64) · budget 22 h

| Source item | Maps to task(s) |
|---|---|
| Why/Concept/Key model (long-running inference, streaming, resumable runners; trace IDs through queue/worker; reliable async = queue + retry policy + idempotency + DLQ + observability) | Week-level `goal`/`keyModel`; theories 1.1-1.5, lab steps 1-5 |
| Theory 1.1 Queues (producer/worker; at-least-once duplicates are normal) | `m7-w26-d1-theory-1.1-queues` (+ lab step 1; release-it Ch 5 Decoupling Middleware support ref) |
| Theory 1.2 Backoff and jitter (exp backoff + jitter vs thundering herd; cap attempts + elapsed) | `m7-w26-d2-theory-1.2-backoff-jitter` (+ lab step 2; release-it Ch 5 Timeouts support ref) |
| Theory 1.3 Idempotency (key returns first result instead of repeating the side effect) | `m7-w26-d3-theory-1.3-idempotency` (+ lab step 3; no release-it ref - ¶P9) |
| Theory 1.4 Dead-letter queue (poison → DLQ with error + payload; deliberate replay after fix) | `m7-w26-d4-theory-1.4-dlq` (+ lab step 4; no release-it ref - ¶P9) |
| Theory 1.5 Circuit breaker (fail fast cool-down, half-open probe; protects dependency + caller) | `m7-w26-d4-theory-1.5-circuit-breaker` (+ Day 5 software probe via lab step 5; release-it Ch 5 Circuit Breaker support ref) |
| Reading: DB Internals Ch 8-9 Failure detection and replication (45) | `m7-w26-d2-read-db-internals-ch8-9` (resource-only, no slug; verified official O'Reilly URL) |
| Reading: DDIA Ch 1-2 Reliable data systems (45) | `m7-w26-d1-read-ddia-ch1-2` (`bookRef` ddia chapter "1-2"; descriptive-label flag - ¶P9) |
| Read-with-purpose x2 | Purpose-note substep in both reading tasks |
| Worked example (retries 1/2/4 s + jitter < 10 s budget; duplicate delivery, same key, charges once) | `m7-w26-d2-math-worked-example-backoff` (recomputed); week-level `workedExample` |
| Checkpoint Q1 why jitter · Q2 when DLQ · Q3 how idempotency key works | `m7-w26-d2-theory-1.2-backoff-jitter` / `m7-w26-d4-theory-1.4-dlq` / `m7-w26-d3-theory-1.3-idempotency` (`checkpoint` fields) + `m7-w26-d6-review-mock-checkpoint` |
| Setup: Redis/SQS/local queue; one worker; mock provider 429/500; failure injection | `m7-w26-d1-lab-step1-queue-worker` (details/resource); week-level `labSetup` |
| Lab 1: model call behind queue + worker | `m7-w26-d1-lab-step1-queue-worker` |
| Lab 2: capped exponential backoff with jitter | `m7-w26-d2-lab-step2-backoff-jitter` |
| Lab 3: idempotency key around the side effect | `m7-w26-d3-lab-step3-idempotency` |
| Lab 4: exhausted retries → DLQ, log payload | `m7-w26-d4-lab-step4-dlq` |
| Lab 5: inject 429/500, prove no duplicate action (+ write-up) | `m7-w26-d5-lab-step5-inject-proof-writeup` |
| Baseline: synchronous call, no retry · Metric: success rate, retry count, p95, duplicate side effects · Failure: duplicated side effect / retries forever (+ Learn failure modes: retry storm, duplicate charge, poison loop) | Lab steps 1-5 `doneWhen`/`checkpoint`; week-level `labBaseline`/`labMetric`/`labFailure` |
| Run table (1 baseline · 2 change one variable · 3 repeat fixed seed) | Lab 1 (baseline path kept switchable) + lab 5 (rows completed: baseline sync vs reliability stack on vs fixed-seed injection repeat) |
| Done 1: artifact (reliable async pipeline + DLQ + rate limit + recovery test) · 2: baseline/changed metric · 3: one failure explained · 4: fresh-clone/repro passes | 1-3 in `m7-w26-d5-lab-step5-inject-proof-writeup` (`doneWhen`); 4 in its doneWhen (pipeline + mock rerun) + `m7-w26-d5-software-circuit-breaker-smoke` probe |
| Lab write-up (one page) | `m7-w26-d5-lab-step5-inject-proof-writeup` (write-up substep) |
| Production note: alert on DLQ depth + retry rate; every consumer idempotent | `m7-w26-d5-core-cs-reliability-audit` (thresholds recorded); week-level `productionNote` |
| Software: queue/worker + backoff/jitter + idempotency + DLQ replay + token-bucket limiter + backpressure + circuit breaker | `m7-w26-d1-software-queue-skeleton` · `m7-w26-d3-software-idempotency-dlq-limiter` · `m7-w26-d5-software-circuit-breaker-smoke` (release-it Bulkheads ref; backpressure bound in Day 4 core) |
| Core CS: delivery semantics, poison messages, backpressure, connection pools | `m7-w26-d2-core-cs-delivery-poison-pools` · `m7-w26-d4-core-cs-backpressure-pools` (release-it Create Back Pressure ref) · `m7-w26-d5-core-cs-reliability-audit` |
| Interview: Explain at-least-once delivery · Compare retry vs DLQ · Debug duplicate charge after retry · Measure success rate & retry rate · Design an async LLM pipeline (pick 3, 2 stretch) | `interviewFocus[]` (5 items) + `m7-w26-d6-review-mock-checkpoint` |
| Artifact: Reliable async pipeline with DLQ, rate limit and a recovery test | `m7-w26-d5-lab-step5-inject-proof-writeup`; week-level `artifact` |

## Week 27 - Evaluation, tracing and observability (PDF pp. 65-66) · budget 22 h

| Source item | Maps to task(s) |
|---|---|
| Why/Concept/Key model (regression evaluation, prompt/model/version tracking, per-agent traces, drift; eval in CI vs baseline + hard threshold; observability = traces + metrics + logs + evals joined by request ID) | Week-level `goal`/`keyModel`; theories 1.1-1.5, lab steps 1-5 |
| Theory 1.1 Tracing (trace across retrieve/generate/tool spans; correlation ID joins signals) | `m7-w27-d1-theory-1.1-tracing` (+ lab step 1) |
| Theory 1.2 Metrics (RED + quality: faithfulness, refusal rate) | `m7-w27-d3-theory-1.2-metrics` (+ lab step 3; Day 3 by dependency, ¶P4) |
| Theory 1.3 Logs (structured fields; redact PII/secrets before storage) | `m7-w27-d2-theory-1.3-logs` (+ lab step 2; Day 2 by dependency, ¶P4) |
| Theory 1.4 Drift (KS/PSI over time; trigger for review, not automatic retrain) | `m7-w27-d4-theory-1.4-drift` (+ lab step 3 quality panel / step 5 gate context) |
| Theory 1.5 SLO and eval CI (SLI target → error budget; eval gate blocks regressing releases) | `m7-w27-d4-theory-1.5-slo-eval-ci` (+ lab steps 4-5) |
| Reading: Evals Ch 11 Data analysis for traces (45) | `m7-w27-d1-read-evals-ch11` (`bookRef` evals-ai-engineers Ch 11; heading cross-checked - match) |
| Reading: OTel docs Python instrumentation (30) | `m7-w27-d2-read-otel-python` (resource-only, verified official opentelemetry.io URL; `bookRef` null) |
| Read-with-purpose x2 | Purpose-note substep in both reading tasks |
| Worked example (99% <2 s SLO → 7.2 h/30 d budget; 99.5% → 3.6 h) | `m7-w27-d4-math-worked-example-slo` (recomputed; Day 4 by dependency, ¶P4); week-level `workedExample` |
| Checkpoint Q1 what every trace contains · Q2 how to set an SLO · Q3 what an eval gate blocks | `m7-w27-d1-theory-1.1-tracing` / `m7-w27-d4-theory-1.5-slo-eval-ci` + `m7-w27-d4-math-worked-example-slo` / `m7-w27-d4-theory-1.5-slo-eval-ci` (`checkpoint` fields) + `m7-w27-d6-review-mock-checkpoint` |
| Setup: OpenTelemetry + Prometheus/Grafana or hosted stack; 100 requests; labelled eval set; CI job | `m7-w27-d1-lab-step1-correlation-spans` (details/resource); week-level `labSetup` |
| Lab 1: correlation ID + spans around retrieve/generate | `m7-w27-d1-lab-step1-correlation-spans` |
| Lab 2: structured logs with PII redaction | `m7-w27-d2-lab-step2-structured-logs` |
| Lab 3: dashboards for latency, errors, cost, quality | `m7-w27-d3-lab-step3-dashboards` |
| Lab 4: define one SLO + compute error budget | `m7-w27-d4-lab-step4-slo-budget` |
| Lab 5: eval gate in CI, fail on regression (+ write-up) | `m7-w27-d5-lab-step5-eval-gate-ci-writeup` |
| Baseline: application logs only · Metric: trace coverage, p95, error rate, error-budget burn, eval score · Failure: untraceable slow request / PII in logs (+ Learn failure modes: missing trace context, PII in logs, alert fatigue, dashboard with no quality metric) | Lab steps 1-5 `doneWhen`/`checkpoint`; week-level `labBaseline`/`labMetric`/`labFailure` |
| Run table (1 baseline · 2 change one variable · 3 repeat fixed seed) | Lab 3 (row 1 logs-only baseline question recorded) + lab 5 (rows completed: observability stack on, fixed-seed 100-request repeat) |
| Done 1: artifact (dashboard + alerts + eval-regression CI + runbook) · 2: baseline/changed metric · 3: one failure explained · 4: fresh-clone/repro passes | 1-3 in `m7-w27-d5-lab-step5-eval-gate-ci-writeup` (`doneWhen`); runbook finalised + 4 in `m7-w27-d5-software-runbook` |
| Lab write-up (one page) | `m7-w27-d5-lab-step5-eval-gate-ci-writeup` (write-up substep) |
| Production note: sample traces, redact at boundary, alert on burn rate not every spike | Lab step 2 (redact at boundary), `m7-w27-d3-software-alerts-slos` (burn-rate alerts), `m7-w27-d1-software-instrumentation` (sampling stated); week-level `productionNote` |
| Software: structured logs/metrics/traces; three SLOs, alert rules, on-call runbook; inject synthetic failure | `m7-w27-d1-software-instrumentation` · `m7-w27-d3-software-alerts-slos` (three SLOs - ¶P12) · `m7-w27-d5-software-runbook` (synthetic failure injected at lab step 5, walked via `m7-w27-d4-core-cs-alerting-incident`) |
| Core CS: SLOs, p50/p95, error budgets, alerting, incident analysis | `m7-w27-d2-core-cs-slo-foundations` · `m7-w27-d4-core-cs-alerting-incident` · `m7-w27-d5-core-cs-incident-audit` |
| Interview: Explain distributed tracing · Compare logs/metrics/traces · Debug a slow request across services · Measure SLO & error budget · Design an observability plan (pick 3, 2 stretch) | `interviewFocus[]` (5 items) + `m7-w27-d6-review-mock-checkpoint` |
| Artifact: Dashboard, alerts, eval-regression CI job and runbook | `m7-w27-d5-lab-step5-eval-gate-ci-writeup` + `m7-w27-d5-software-runbook`; week-level `artifact` |

## Week 28 - Release, cloud and security (PDF pp. 67-68) · budget 22 h · DELOAD

| Source item | Maps to task(s) |
|---|---|
| Why/Concept/Key model (CI/CD lint→scan→staging→smoke→canary→auto-rollback; one Terraform env; migration/rollback drill; release = artifact + config + migration + canary + rollback, all automated) | Week-level `goal`/`keyModel`; theories 1.1-1.5, lab steps 1-5 |
| Theory 1.1 CI/CD (build once, test, scan, deploy the same immutable artifact) | `m7-w28-d1-theory-1.1-cicd` (+ lab step 1) |
| Theory 1.2 Canary (small traffic share, watch error/latency, promote or roll back automatically) | `m7-w28-d3-theory-1.2-canary` (+ lab steps 3-4; 10%-vs-5% flag ¶P10) |
| Theory 1.3 Infrastructure as code (Terraform plan/apply, remote state, drift detection) | `m7-w28-d2-theory-1.3-iac` (+ lab step 2; Day 2 by dependency, ¶P4) |
| Theory 1.4 Migrations (expand, deploy, contract; one-step destructive change removes rollback) | `m7-w28-d4-theory-1.4-migrations` (+ lab step 5 plan, Day 4 drill) |
| Theory 1.5 Security (least-privilege IAM, rotated secrets, image scanning, SBOM) | `m7-w28-d4-theory-1.5-security` (+ lab step 1 scan gate; Day 4 software task) |
| Reading: Huyen Ch 10 Guardrails and gateways (45) | `m7-w28-d1-read-huyen-ch10` (`bookRef` ai-engineering Ch 10 with stored heading; PDF label mismatch flagged - ¶P9) |
| Reading: Terraform Tutorials IaC (30) | `m7-w28-d2-read-terraform-tutorials` (resource-only, verified official developer.hashicorp.com URL; `bookRef` null) |
| Read-with-purpose x2 | Purpose-note substep in both reading tasks |
| Worked example (5% canary 30 min: 2% errors vs 0.5% baseline → trigger fires, old version restored, no DB change) | `m7-w28-d3-math-worked-example-canary` (recomputed; Day 3 by dependency, ¶P4); week-level `workedExample` |
| Checkpoint Q1 why canary not full deploy · Q2 how to roll back a schema change · Q3 what must be scanned before promotion | `m7-w28-d3-theory-1.2-canary` / `m7-w28-d4-theory-1.4-migrations` / `m7-w28-d4-theory-1.5-security` (`checkpoint` fields) + `m7-w28-d5-gate-month7-review` |
| Setup: container + CI pipeline; Terraform; staging environment; canary configuration; rollback runbook | `m7-w28-d1-lab-step1-build-scan` (details/resource); week-level `labSetup` |
| Lab 1: build one artifact + vulnerability scan | `m7-w28-d1-lab-step1-build-scan` |
| Lab 2: deploy to staging + smoke tests | `m7-w28-d2-lab-step2-staging-smoke` |
| Lab 3: 5% canary, watch error rate + p95 | `m7-w28-d3-lab-step3-canary` |
| Lab 4: trigger rollback + time recovery | `m7-w28-d3-lab-step4-rollback` |
| Lab 5: runbook + migration plan (+ write-up) | `m7-w28-d4-lab-step5-runbook-migration-writeup` |
| Baseline: manual deploy, no canary · Metric: deploy time, change-failure rate, MTTR · Failure: failed rollback / irreversible migration (+ Learn failure modes: irreversible migration, secret in image, untested rollback) | Lab steps 1-5 `doneWhen`/`checkpoint`; week-level `labBaseline`/`labMetric`/`labFailure` |
| Run table (1 baseline · 2 change one variable · 3 repeat fixed seed) | Lab 1 (baseline manual deploy stated) + lab 4 (baseline exposure vs canary recorded) + lab 5 (rows completed: canary/auto-rollback on, fixed-seed staging repeat) |
| Done 1: artifact (release candidate + canary + rollback + migration drill) · 2: baseline/changed metric · 3: one failure explained · 4: fresh-clone/repro passes | 1-3 in `m7-w28-d4-lab-step5-runbook-migration-writeup` (`doneWhen`, drill executed in `m7-w28-d4-software-secrets-iam-drill`); 4 in lab step 5 doneWhen (pipeline + canary config rerun) |
| Lab write-up (one page) | `m7-w28-d4-lab-step5-runbook-migration-writeup` (write-up substep) |
| Production note: plan review required, automated rollback, tested migration path | Lab steps 2/3-4 `checkpoint`s + `m7-w28-d4-software-secrets-iam-drill`; week-level `productionNote` |
| Software: pipeline + canary + rollback; secret scanning, least-privilege IAM, migration drill | `m7-w28-d1-software-pipeline` · `m7-w28-d3-software-canary-rollback` · `m7-w28-d4-software-secrets-iam-drill` (core IAM slice also in `m7-w28-d2-core-cs-iam-networking`) |
| Core CS: AWS IAM least privilege, networking, backups, cost; ECS/Kubernetes as stretch | `m7-w28-d2-core-cs-iam-networking` · `m7-w28-d4-core-cs-backups-cost` (ECS/K8s as decision note - stretch per PDF) · `m7-w28-d4-core-cs-release-audit` |
| Interview: Explain a canary release · Compare blue-green vs canary · Debug a failed migration · Measure MTTR & change-failure rate · Design a release pipeline (pick 3, 2 stretch) | `interviewFocus[]` (5 items) + `m7-w28-d5-gate-month7-review` |
| Artifact: Deployed release candidate with canary, rollback and migration drill | `m7-w28-d4-lab-step5-runbook-migration-writeup`; week-level `artifact` |

## Month 7 practice sheets (PDF pp. 69-70)

### DSA — 20 problems in PDF order (5/week, 1/focus day)

| Week | Problem (level) | Maps to task |
|---|---|---|
| 25 | Maximum Subarray (Medium) | `m7-w25-d1-dsa-maximum-subarray` |
| 25 | Jump Game (Medium) | `m7-w25-d2-dsa-jump-game` |
| 25 | Jump Game II (Medium) | `m7-w25-d3-dsa-jump-game-ii` |
| 25 | Gas Station (Medium) | `m7-w25-d4-dsa-gas-station` |
| 25 | Hand of Straights (Medium) | `m7-w25-d5-dsa-hand-of-straights` |
| 26 | Merge Triplets to Form Target Triplet (Medium) | `m7-w26-d1-dsa-merge-triplets` |
| 26 | Partition Labels (Medium) | `m7-w26-d2-dsa-partition-labels` |
| 26 | Valid Parenthesis String (Medium) | `m7-w26-d3-dsa-valid-parenthesis-string` |
| 26 | Insert Interval (Medium) | `m7-w26-d4-dsa-insert-interval` |
| 26 | Merge Intervals (Medium) | `m7-w26-d5-dsa-merge-intervals` |
| 27 | Non-overlapping Intervals (Medium) | `m7-w27-d1-dsa-non-overlapping-intervals` |
| 27 | Meeting Rooms (Easy) | `m7-w27-d2-dsa-meeting-rooms` |
| 27 | Meeting Rooms II (Medium) | `m7-w27-d3-dsa-meeting-rooms-ii` |
| 27 | Minimum Interval to Include Each Query (Hard) | `m7-w27-d4-dsa-minimum-interval` |
| 27 | Rotate Image (Medium) | `m7-w27-d5-dsa-rotate-image` |
| 28 | Spiral Matrix (Medium) | `m7-w28-d1-dsa-spiral-matrix` |
| 28 | Set Matrix Zeroes (Medium) | `m7-w28-d2-dsa-set-matrix-zeroes` |
| 28 | Happy Number (Easy) | `m7-w28-d3-dsa-happy-number` |
| 28 | Plus One (Easy) | `m7-w28-d4-dsa-plus-one` |
| 28 | Pow(x, n) (Medium) | `m7-w28-d5-dsa-powx-n-optional` (optional, gate Day 5 outside the 120-min block) |

Two-weeks-earlier re-solves (Day 6 review, or gate task in W28): W25 ← Interleaving String
(W23 D5); W26 ← Burst Balloons (W24 D4, substitution ¶P11); W27 ← Hand of Straights (W25 D5);
W28 gate ← Merge Intervals (W26 D5) inside `m7-w28-d5-gate-month7-review`.

### IELTS ladder — 20 tasks (slot order; official minutes, review fills the slot)

| Week | Skill task (sheet) | Resource (sheet) | Maps to task |
|---|---|---|---|
| 25 | Writing T1 table | official samples | `m7-w25-d1-ielts-writing-t1` |
| 25 | Listening Full test | four-skill mocks | `m7-w25-d2-ielts-listening` (¶P7) |
| 25 | Reading P2+P3 timed | reading practice | `m7-w25-d3-ielts-reading` (¶P7) |
| 25 | Writing T2 two-part question | band descriptors | `m7-w25-d4-ielts-writing-t2` |
| 25 | Speaking Full mock | speaking mock | `m7-w25-d5-ielts-speaking` (¶P7) |
| 26 | Writing T1 process diagram | Write & Improve | `m7-w26-d1-ielts-writing-t1` |
| 26 | Listening Full test | four-skill mocks | `m7-w26-d2-ielts-listening` (¶P7) |
| 26 | Reading P1+P2 timed | reading practice | `m7-w26-d3-ielts-reading` (¶P7) |
| 26 | Writing T2 opinion essay | assessment criteria | `m7-w26-d4-ielts-writing-t2` |
| 26 | Speaking Full mock | speaking mock | `m7-w26-d5-ielts-speaking` (¶P7) |
| 27 | Writing T1 map | official samples | `m7-w27-d1-ielts-writing-t1` |
| 27 | Listening Full test | four-skill mocks | `m7-w27-d2-ielts-listening` (¶P7) |
| 27 | Reading P2+P3 timed | reading practice | `m7-w27-d3-ielts-reading` (¶P7) |
| 27 | Writing T2 discussion essay | band descriptors | `m7-w27-d4-ielts-writing-t2` |
| 27 | Speaking Full mock | speaking mock | `m7-w27-d5-ielts-speaking` (¶P7) |
| 28 | Writing T1 mixed charts | Write & Improve | `m7-w28-d1-ielts-writing-t1` |
| 28 | Listening Full test | four-skill mocks | `m7-w28-d2-ielts-listening` (¶P7) |
| 28 | Reading 3 passages timed | reading practice | `m7-w28-d3-ielts-reading` (¶P7) |
| 28 | Writing T2 advantages and disadvantages | assessment criteria | `m7-w28-d4-ielts-writing-t2` |
| 28 | Speaking Full mock | speaking mock | `m7-w28-d5-ielts-speaking` (30 min in gate block, ¶P1/¶P7) |

Band sheet + writing checklist + speaking criteria (p. 70): applied in every IELTS task's
`subSteps`/`checkpoint` and updated in each Day 6 `m7-wNN-d6-review-writing-speaking`
(W28: compressed into the gate task, ¶P1).

### Month 7 gate (p. 81: "A deployed service with async queue, SLOs, eval-gated CI, canary/rollback and a runbook"; tracker row "Production service + SLOs")

| Gate evidence item | Maps to task(s) |
|---|---|
| Deployed service | W25 lab steps 1-5 (`m7-w25-d5-lab-step5-cost-saturation-writeup` artifact) → demoed in `m7-w28-d5-gate-month7-review` |
| Async queue | W26 (`m7-w26-d5-lab-step5-inject-proof-writeup`) → gate demo |
| SLOs | W27 (`m7-w27-d4-lab-step4-slo-budget`, `m7-w27-d3-software-alerts-slos`) → gate demo |
| Eval-gated CI | W27 (`m7-w27-d5-lab-step5-eval-gate-ci-writeup`) → gate demo |
| Canary/rollback | W28 (`m7-w28-d3-lab-step3-canary`, `m7-w28-d3-lab-step4-rollback`) → gate demo |
| Runbook | W27 (`m7-w27-d5-software-runbook`) + W28 (`m7-w28-d4-lab-step5-runbook-migration-writeup`) → gate demo |
| Monthly review (demo / record / decide, p. 81) | `m7-w28-d5-gate-month7-review` substeps (clean-checkout demo 30 · evidence+band 20 · pass-or-repair 15 · oral/coding 15 · re-solve+mixed sample 10) |

## Items NOT fully mapped / conflicts / partials

**P1 — Week 28 deload: review-day compression (PARTIAL).** The normal Day-6 writing-rewrite /
speaking-fix / band-sheet review has no Day 6 in a deload week; it is compressed into the gate
task's evidence substep (20 min incl. one rewritten paragraph + one speaking fix noted). Week 28
Speaking also runs at 30 min inside the gate block (timed 12 + review 18) instead of the 45-min
slot. Content (all five IELTS tasks, band scoring) is present; the dedicated review *day* is
deloaded away per p. iv. The Month 7 gate itself is fully tasked (90-min gate task, evidence
table above).

**P2 — Budget arithmetic tensions (mapped, flagged).** PDF reading rows vs the uniform 150-min
read line: W25 sums to **165** (Huyen 90 + Domain SLMs 45 + vLLM 30 — 15 *over*), W26 to 90
(DB Internals 45 + DDIA 45), W27 to 75 (Evals 45 + OTel 30), W28 to 75 (Huyen 45 + Terraform 30).
Two further tensions compound this: (a) the prescribed budget set (read 150 … buffer **150**) sums
to 1335 min (22.25 h), 15 min over the PDF 22 h line whose buffer is 135 — `weekBudgetMinutes`
follows the prescribed set and the discrepancy is flagged in every week's
`assumptions[]`/`budgetReconciliation[]` (set buffer to 135 for a strict 22 h sum; planned totals
computed from tasks: W25 1335 · W26 1260 · W27 1245 · W28 1200); (b) Week 28's card budgets 22 h
including a buffer line, while the deload cycle allows 4×5 h + 2 h = 22 h *before* buffer.
Planned tasks follow the PDF reading rows + deload structure; gaps/overages are flex/buffer.
Content coverage is complete despite the arithmetic tensions.

**P3 — "Friday/Sunday" cadence labels: PARTIAL (label only).** Cycle days are not weekdays (p. ii).
Re-solve + 20-min error log sit on Day 6 review (the template's DSA 45 slot). The two-weeks-earlier
rule is literal throughout M7 except the W26 substitution (¶P11) and the W28 gate compression (¶P6).

**P4 — Theory/math scheduled by lab dependency, not numeric order (mapped by content).** W25 teaches
1.1→1.4(+math)→1.2→1.3→1.5 (serving and GPU memory before the serve/load labs; batching before the
load test that measures it; concurrency before the bounds lab). W26 teaches 1.1→1.2(+math)→1.3→1.4+1.5
in numeric order with DLQ/breaker sharing Day 4 before lab steps 4-5. W27 teaches 1.1→1.3→1.2→1.4+1.5
with the math task (SLO arithmetic) on Day 4 ahead of lab step 4 rather than the usual Day 2.
W28 teaches 1.1→1.3→1.2(+math)→1.4+1.5 with the math task (canary trigger arithmetic) on Day 3 ahead
of lab step 3. All 20 theory items and 4 math tasks are tasked (20 min each) and prerequisites
encode the dependencies; flagged in each week's `assumptions[]`.

**P5 — AI/ML sub-block overruns (mapped, flagged).** W25 Day 1 = 170 min (+20; the whole 90-min
Huyen Ch 9 reading + theory 1.1 + lab step 1) and W28 Day 3 = 160 min (+10; theory + math + two
labs on the deload two-lab day). Every other focus day's AI/ML sub-block is ≤150 (W25
170/145/110/80/80 · W26 125/145/80/100/60 · W27 125/110/80/120/60 · W28 125/110/160/100) and every
day total stays ≤ the 300-min ceiling (W25 290/265/230/200/230 · W26 245/265/200/220/210 · W27
245/230/200/240/210 · W28 245/230/280/280, Day-5 gate block 120 + optional DSA 45). Itemised in
each `budgetReconciliation[]`.

**P6 — Mixed-set-of-10 in the W28 gate: PARTIAL.** Practice-sheet cadence "every fourth week:
mixed set of 10 problems from prior patterns" (p. 69) cannot fit a 2 h gate alongside the Month-7
gate demo (five evidence items) and oral/coding assessment; the gate task samples a mixed
Months 1-7 pattern set plus the two-weeks-earlier re-solve (10 min inside the gate task) and the
full 10-problem set is an optional extension (same treatment as Months 1-6 deloads).

**P7 — Listening "Full test", multi-passage Reading, and Speaking "Full mock" slot adaptations
(all four weeks, mapped, flagged).** The sheet assigns "Full test" to Listening and multi-passage
sets to Reading in W25-W28, and "Full mock" to Speaking — none fits the 45-min slot whole. Tasked:
Listening timed sections inside the slot (30 min timed + 15 review); Reading two/three passages at
official pace inside the slot (40 min timed + 5 review); Speaking as its timed section (≈12 min) +
self-scoring review. Remainders are flexible follow-up (`details`/`assumptions[]` in each affected
task). Writing T1/T2 fit their official minutes as tasked.

**P8 — DSA pattern/invariant table is generic in the source.** Practice sheet p. 69 lists only
"state the invariant before coding / derive [complexity] from the optimal solution" per week pattern
(Greedy; Greedy & Intervals; Sorting & Intervals; Math & Geometry). Each DSA task therefore states
the correct per-problem invariant and complexity target (derived from the optimal solution, as
instructed) in `details`/`checkpoint`. Derived choices to note: Jump Game II is tasked as greedy
level expansion (the optimal O(n)/O(1) form); Meeting Rooms II states the heap/sweep peak-overlap
invariant; Minimum Interval opts for the offline-sort + heap sweep at O((I+Q) log I); Happy Number
states Floyd detection at O(1) space; Pow(x, n) states binary exponentiation with the negative-n /
x=0 edges. LeetCode slugs are derived from the PDF problem names (sheet links are the word "solve").

**P9 — Book-ref scope, page merge data, label mismatches, and resource-only titles.** Only the
assigned + defensible Week 26 support refs are attached, all with null page fields pending
- Pages: merged from books.json (printed + PDF verified against purchased copies); sole exception Fluent Python Ch.1 pending purchased-copy audit.
Ch 9 "Inference Optimization" (printed 405-448/PDF 429-472, offset 24 high) matches the W25 page
and p. ix map - **match**; evals-ai-engineers Ch 11 "Data Analysis for Traces" (printed 198-204,
offset 0) matches W27 - **match**; ddia range "1-2" (Ch 1 printed 1-32/PDF 25-56, Ch 2 printed
33-64/PDF 57-88, offset 24 high) matches the W26 numeric assignment - **match on numbers**, but the
PDF gloss "Reliable data systems" is a descriptive label, not a stored heading (stored: "Trade-Offs
in Data Systems Architecture" / "Defining Nonfunctional Requirements") - **label mismatch**,
flagged in the reading task; ai-engineering Ch 10 matches numerically (map p. ix: Ch 10 → W26-30,
printed 449-494/PDF 473-518, offset 24), but the W28 page labels it "Guardrails and gateways" while
books.json stores "AI Engineering Architecture and User Feedback" - **label mismatch**, flagged in
the reading task; the stored heading is used in the `bookRef` and nothing is invented to reconcile
the gloss. **Release It! (Part A audit, `docs/books/month-07-index.md`): match** on edition (2e
2018, ISBN 978-1-68050-239-8, P2/M7); offset is **non-constant** (14→4 across parts; global
`pdfPageOffset` null/`low`, per-chapter mapping high) with an explicit merge-note caveat for the
main agent. Attachments are Week 26 only and heading-defensible (Ch 5: Decoupling Middleware →
queues, Timeouts → backoff budget, Circuit Breaker → theory 1.5, Create Back Pressure → Day 4 core,
Bulkheads → Day 5 software); theory 1.3/1.4 carry no ref (no matching heading), and Ch 7 Containers
(W25), Ch 11 Security (W28) and Ch 13 Deployment (W28) headings were examined and deliberately
**not** attached per the brief's W26-only rule. **Resource-only titles (no PDF in Buy folder, no
slug, no audit):** Domain-Specific Small Language Models Ch 6 (W25; Manning URL verified — Ch 4 is
Month-8-governing and untasked here), Database Internals Ch 8-9 (W26; O'Reilly URL verified).
**Designing Machine Learning Systems (#12, P1/M7)** has no PDF in the Buy folder and is named by no
Week 25-28 page; it is recorded in the index's not-audited table and deliberately not tasked.

**P10 — Canary percentage: Concept 10% vs Lab 5% (source conflict, flagged).** The W28 Concept line
(p. 67) says "10% canary"; lab step 3 and the worked example say 5%. The lab step governs the
exercise (5% in `m7-w28-d3-lab-step3-canary`); theory 1.2 records both numbers. No number is
harmonised silently.

**P11 — W26 two-weeks-earlier re-solve origin (mapped, flagged).** The literal two-weeks-earlier
Day-5 problem is Week 24's Regular Expression Matching, but that task was an *optional* gate-day
problem; the W26 Day 6 re-solve therefore uses the last required Week 24 problem, Burst Balloons
(W24 D4), with the substitution stated in the task details (same treatment as W22 in Month 6).

**P12 — Three SLOs (software thread) vs one SLO (lab step 4) reconciliation (W27, mapped).** The
PDF software thread asks to "define three SLOs" while lab step 4 defines one. Tasked without
double-counting: `m7-w27-d3-software-alerts-slos` defines all three (latency/errors/quality) with
burn-rate alerts; `m7-w27-d4-lab-step4-slo-budget` computes the budget for the p95-latency SLO of
that set. Stated in the W27 `assumptions[]`.

## Edition mismatches (Part A audit summary)

Full tables in `docs/books/month-07-index.md`. Verdicts vs buy table (p. v) / chapter map (p. ix):

- **Release It! (Nygard)** — **Match** on edition: Second Edition, January 2018 (copyright ©2018),
  ISBN 978-1-68050-239-8, P2 / Buy M7 (#13: "Timeouts, circuit breakers, bulkheads and stability").
  No edition mismatch. Page offset is **non-constant** (Ch 1: 14 → Ch 15-17: 4; global null/low,
  per-chapter high; Ch 5 uniformly 12 where all five W26 support refs sit). Ch 5 is `support-m7`;
  Ch 3-4 `support-m7` (background, unattached); all other chapters `reference`.
- **AI Engineering Ch 10 (pre-existing slug)** — **Label mismatch** (not an edition mismatch):
  W28 page gloss "Guardrails and gateways" vs stored heading "AI Engineering Architecture and User
  Feedback" (books.json + map p. ix agree with each other). Ch 9 matches on all sources.
- **DDIA Ch 1-2 (pre-existing slug)** — **Gloss mismatch** (not an edition mismatch): W26 page
  gloss "Reliable data systems" vs stored headings "Trade-Offs in Data Systems Architecture" /
  "Defining Nonfunctional Requirements". Numeric range matches; merge script resolves "1-2".
- **Not in Buy folder (no audit possible):** Designing Machine Learning Systems (#12, P1/M7 —
  untasked, named by no M7 page), Database Internals (#20 — W26 resource-only reading via verified
  O'Reilly URL), Domain-Specific Small Language Models (#21 — W25 Ch 6 resource-only via verified
  Manning URL; Ch 4 Month-8-governing). No slug or page data invented for any of the three.

No other Weeks 25-28 or Month-7 practice-sheet item was found unmapped.
