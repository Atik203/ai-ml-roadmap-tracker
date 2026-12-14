# Month 4 coverage checklist — Weeks 13–16

Proves every Theory item, Reading, Lab step, Setup, Baseline/Metric/Failure, Run table, Done-When item,
Checkpoint question, Software/Core thread, DSA problem, IELTS task, Interview-focus item and artifact from
PDF Weeks 13–16 (printed pp. 31–38) and the Month 4 practice sheets (DSA p. 39, IELTS p. 40) maps to ≥1 task
in `week-13.json` … `week-16.json`. Front matter used: Day 1–7 template (p. ii), deload rule (p. iv),
book chapter map (p. ix), buy table (p. v), Month 4 gate (p. 81). Book edition/offset audit:
`docs/books/month-04-index.md` + `content/books-additions-month-04.json`.

## Allocation rules applied (assumptions)

- **Normal weeks (13–15):** Day 1 deep/free, Day 2 class, Day 3 class, Day 4 deep/free, Day 5 class,
  Day 6 review 2 h (DSA re-solve/error-log 45 + writing/speaking review 45 + mock/checkpoint 30),
  Day 7 rest (0 min). Focus-day blocks per p. ii: AI/ML 150, Software 30, Core 30, DSA 45,
  Writing/English 45. Unfilled block time = flex/buffer, **not tasked**. Software/Core are tasked
  3×/week (90 min each line) as in Months 1–3; the remaining block occurrences stay flex.
  Flagged AI/ML sub-block overruns: W13 Day 1 = 155 (+5), W14 Day 1 = 155 (+5), W16 Day 3 = 160 (+10);
  every day total stays ≤ the 300-min ceiling (max 280; W16 Days 260/265/280/260).
- **Week 16 DELOAD (explicit assumption, p. iv):** Days 1–4 focus, **Day 5 = 2 h Month-4 gate/review**
  (gate task 90 + IELTS Speaking 30 = 120), Days 6–7 rest. No Day 6 review day in Week 16.
  DSA #5 sits on gate Day 5 as an **optional** 45-min task outside the 120-min gate block.
  IELTS Speaking sits inside the gate block at 30 min (timed 12 + review 18).
- **DSA:** exactly 1/focus day in PDF sheet order, 5/week = 20. Every DSA task embeds the practice-sheet
  daily method in its `subSteps` (5 restate invariant/edge cases · 30 solve · 5 complexity aloud ·
  5 compare + log failure). Per-problem invariant/complexity are derived (sheet p. 39 states only the
  generic “state the invariant before coding / derive from the optimal solution”; see §P8).
- **IELTS:** 1/focus day in slot order (Writing T1 D1 · Listening D2 · Reading D3 · Writing T2 D4 ·
  Speaking D5), official minutes + review to fill the 45-min slot (Week 16 Speaking = 30 in gate block).
- Pages: merged from books.json (printed + PDF verified against purchased copies); sole exception Fluent Python Ch.1 pending purchased-copy audit.
  (per brief; verified pages were computed in the Part A audit and are listed in §P9 for the main
  agent's merge from `books-additions-month-04.json`). Assigned refs: ai-engineering Ch 1–2 + Ch 5 (W13),
  Ch 6 (W14), Ch 3–4 (W15), Ch 3–4 second pass (W16); evals-ai-engineers Ch 7 (W15), Ch 5 (W16).
  Optional support only: hands-on-llms Ch 6 on W13 prompting theory, Ch 8 on W14 cosine math.
  illustrated-guide-agents is **not** tasked in Month 4 (Month 5 text per buy table; §P9).
- **External URLs:** pgvector GitHub README (`github.com/pgvector/pgvector`) verified by web fetch
  2026-12-14 and used for the W14 docs reading + lab step 2 resource. All other non-invented resources
  reuse Month 1–3 verified URLs (LeetCode `https://leetcode.com/problems/<slug>/`; IELTS official
  samples / band descriptors / assessment criteria / Write & Improve / British Council mocks by label);
  local-book and dataset resources carry `url: null` (“your copy” / built in lab).
- **Week-budget reconciliation:** `weekBudgetMinutes` uses the prescribed Month 4 set
  (read 150 · lab 300 · DSA 225 · IELTS 210 · software 90 · core 90 · review 120 · **buffer 150**), which
  sums to 1335 min (22.25 h) — 15 min over the PDF 22 h line, whose buffer is 135 (flagged in every week's
  `assumptions[]`/`budgetReconciliation[]`; set buffer to 135 for a strict 22 h sum). Planned tasks match
  the PDF `lab`/`dsa`/`software`/`core` lines exactly and the `review` line (W16: gate 90 inside the
  Day-5 block). Reading tasks sum to the PDF reading rows (W13 120, W14 105, W15 105, W16 105) and fall
  short of the uniform 150 line — the gap is flex/buffer, not tasked (§P2). IELTS slot-fill
  = 225 vs 210 line (+15) in W13–15; W16 IELTS = 210 exactly. `theory`+`math` = 120/wk are AI/ML-block
  study not itemised in the budget lines. Buffer is never a task. Per-week arithmetic is in each file's
  `budgetReconciliation`. Planned totals (from tasks): W13 1290 · W14 1275 · W15 1275 · W16 1230.

Task counts: W13 33 · W14 33 · W15 33 · W16 32 = **131 tasks**. Types overall: theory 20 · reading 8 ·
lab 20 · math 4 · software 12 · core-cs 12 · dsa 20 · ielts 20 · review 9 · gate 1 · rest 5.
Lab tasks carry the prescribed paths (`labs/month-04/week-13/01-prompt-model-comparison.ipynb`,
`…/week-14/02-semantic-search.ipynb`, `…/week-15/03-rag-citations.ipynb`,
`…/week-16/04-rag-eval-contract.ipynb`). Lab notebook files themselves are out of scope for this
content task (main agent owns `labs/`).

---

## Week 13 — LLM application fundamentals (PDF pp. 31–32) · budget 22 h

| Source item | Maps to task(s) |
|---|---|
| Why/Concept/Key model (application = prompt template + model + validator + fallback; evaluate the chain) | Week-level `goal`/`keyModel`; `m4-w13-d1-theory-1-1-model-selection`, lab steps 2–3 |
| Theory 1.1 Model selection (accuracy/latency/cost/context/licence/data policy; leaderboard ≠ eval set) | `m4-w13-d1-theory-1-1-model-selection` (+ lab steps 1–2) |
| Theory 1.2 Prompting (instructions/delimiters/few-shot; user text is data, never instructions) | `m4-w13-d2-theory-1-2-prompting` (+ lab step 2; optional hands-on-llms Ch 6 support ref) |
| Theory 1.3 Structured output (schema constrains shape; validate anyway; shape ≠ truth) | `m4-w13-d3-theory-1-3-structured-output` (+ lab step 3) |
| Theory 1.4 Context and cost (in+out ≤ window; $/1M, cache hits, retries = unit economics) | `m4-w13-d4-theory-1-4-context-cost` (+ Day 2 math, lab step 4; Day 4 by dependency, §P4) |
| Theory 1.5 Failure modes (hallucination, invalid JSON, injection, overflow, silent upgrade, latency spikes) | `m4-w13-d3-theory-1-5-failure-modes` (+ lab steps 3/5; Day 3 by dependency, §P4) |
| Reading: Huyen Ch 1-2 Foundations and the AI stack (75) | `m4-w13-d1-read-ai-engineering-ch1-2` (`bookRef` chapter `"1-2"`, §P9) |
| Reading: Huyen Ch 5 Prompt engineering (45) | `m4-w13-d2-read-ai-engineering-ch5` |
| Read-with-purpose ×2 | Purpose-note substep in both reading tasks |
| Worked example (1,000 req × 800/200 tokens = 0.8M/0.2M; $3/$15 per 1M = $5.40; 50% input cache → $4.20) | `m4-w13-d2-math-context-cost`; week-level `workedExample` |
| Checkpoint Q1: choose between two models · Q2: why validate JSON · Q3: what to log per call | `m4-w13-d1-theory-1-1-model-selection` / `m4-w13-d3-theory-1-3-structured-output` / `m4-w13-d4-theory-1-4-context-cost` (`checkpoint` fields) + `m4-w13-d6-review-mock-checkpoint` |
| Setup: 30–50 examples + expected outputs; two models; one JSON schema; temperature 0; keys in env vars | `m4-w13-d1-lab-step1-eval-set` (details/resource); week-level `labSetup` |
| Lab 1: 30–50 example eval set with clear pass condition | `m4-w13-d1-lab-step1-eval-set` |
| Lab 2: compare two models × two prompt templates, same set | `m4-w13-d2-lab-step2-compare-models-prompts` |
| Lab 3: JSON schema + validator with retry path | `m4-w13-d3-lab-step3-json-schema-validator` |
| Lab 4: measure p50/p95 latency + cost per 1,000 requests | `m4-w13-d4-lab-step4-latency-cost` |
| Lab 5: log and classify every failure into a short taxonomy (+ write-up) | `m4-w13-d5-lab-step5-failure-taxonomy-writeup` |
| Baseline: one default prompt + default model · Metric: accuracy, valid-output rate, p50/p95, cost/1,000 · Failure: invalid JSON, unsupported claims, cost ignoring output tokens/retries (+ Learn failure modes: injection, unvalidated JSON, overflow, provider-side change) | Lab steps 2/3/4/5 `doneWhen`/`checkpoint`; week-level `labBaseline`/`labMetric`/`labFailure` |
| Run table (1 baseline · 2 change one variable · 3 repeat fixed seed) | Lab 2 (baseline cell + one-variable cells; temperature 0 fixes the seed posture), lab 5 (baseline-vs-changed table + fresh-clone) |
| Done 1: artifact saved · 2: baseline/changed metric · 3: one failure explained · 4: fresh-clone passes | All four in `m4-w13-d5-lab-step5-failure-taxonomy-writeup` (`doneWhen`) |
| Lab write-up (one page: question/setup; baseline vs changed; one failure+fix; what at 10x) | `m4-w13-d5-lab-step5-failure-taxonomy-writeup` (write-up substep) |
| Production note: pin model version, log prompt version + token counts, keep fallback model | Lab steps 3/4/5 (logging substeps); week-level `productionNote`; `m4-w13-d1-software-endpoint-contract` |
| Software: small typed API endpoint wrapping a model call, handling errors | `m4-w13-d1-software-endpoint-contract` · `m4-w13-d3-software-endpoint-errors` · `m4-w13-d5-software-endpoint-smoke-test` |
| Core CS: API design, authentication/authorization review, latency budgets | `m4-w13-d2-core-cs-api-design` · `m4-w13-d4-core-cs-auth-review` · `m4-w13-d5-core-cs-latency-budgets` |
| Interview ×5: Explain model selection · Compare prompting vs fine-tuning (**partial §P10**) · Debug invalid structured output · Measure cost/p95 · Design LLM endpoint with validation | `m4-w13-d6-review-mock-checkpoint` (1 outline substep each; 3 full + 2 stretch) + tasks in week-level `interviewFocus[].taskIds` |
| Artifact / Minimum viable week | Week-level `artifact`/`minimumViableWeek` |

## Week 14 — Embeddings and retrieval (PDF pp. 33–34) · budget 22 h

| Source item | Maps to task(s) |
|---|---|
| Why/Concept/Key model (retrieval = embed → top-k → rerank → context; index/query embedding model must match) | Week-level `goal`/`keyModel`; `m4-w14-d2-theory-1-1-embeddings`, lab steps 2–4 |
| Theory 1.1 Embeddings (dense vectors; cosine = direction; normalize for cosine index) | `m4-w14-d2-theory-1-1-embeddings` (+ math, lab step 2; Day 2 by dependency, §P4) |
| Theory 1.2 Chunking (fixed/sentence/semantic + overlap; completeness vs precision/cost) | `m4-w14-d1-theory-1-2-chunking` (+ lab steps 1/5) |
| Theory 1.3 Indexes (flat exact/slow; HNSW/IVF trade recall for latency/memory; measure recall) | `m4-w14-d4-theory-1-3-indexes` (+ lab steps 4–5; Day 4 by dependency, §P4) |
| Theory 1.4 Lexical retrieval (BM25 exact terms/rare entities; strong baseline, hybrid partner) | `m4-w14-d3-theory-1-4-lexical-retrieval` (+ lab steps 3–4) |
| Theory 1.5 pgvector (vector column + distance operator + index; metadata filter first on hard constraints) | `m4-w14-d3-theory-1-5-pgvector` (+ lab steps 2–3; formalised Day 3 after Day 2 docs reading, §P4) |
| Concept: store vectors in PostgreSQL with pgvector in a small retrieval lab | `m4-w14-d2-read-pgvector-docs` + `m4-w14-d2-lab-step2-embed-pgvector` (this lab; FAISS alternative named in setup) |
| Reading: Huyen Ch 6 RAG architecture and retrieval (75) | `m4-w14-d1-read-ai-engineering-ch6` (RAG half; agents half is Month 5 skim noted in task) |
| Reading: pgvector Docs, search and indexing (30) | `m4-w14-d2-read-pgvector-docs` (verified URL) |
| Read-with-purpose ×2 | Purpose-note substep in both reading tasks |
| Worked example (cosine 0.82/0.71/0.40 → top-2 = first two; answer across chunks 2–3 recovered by overlap/larger chunks) | `m4-w14-d2-math-cosine-topk` (optional hands-on-llms Ch 8 support ref); week-level `workedExample` |
| Checkpoint Q1: when BM25 beats dense · Q2: chunk size/overlap vs recall · Q3: what HNSW trades away | `m4-w14-d3-theory-1-4-lexical-retrieval` / `m4-w14-d1-theory-1-2-chunking` (+ lab step 4) / `m4-w14-d4-theory-1-3-indexes` (`checkpoint` fields) + `m4-w14-d6-review-mock-checkpoint` |
| Setup: 200–500 documents; pgvector or FAISS; one pinned embedding model; 50 labelled queries | `m4-w14-d1-lab-step1-chunk-corpus` (details/resource); week-level `labSetup` |
| Lab 1: chunk corpus with two strategies; record chunk counts | `m4-w14-d1-lab-step1-chunk-corpus` |
| Lab 2: embed + load chunks into pgvector with metadata | `m4-w14-d2-lab-step2-embed-pgvector` |
| Lab 3: top-k retrieval + BM25 baseline | `m4-w14-d3-lab-step3-topk-bm25` |
| Lab 4: compare Recall@5 + MRR (lexical/dense/hybrid) | `m4-w14-d4-lab-step4-compare-recall-mrr` |
| Lab 5: inspect five failures, change one chunking decision (+ write-up) | `m4-w14-d5-lab-step5-failures-chunking-writeup` |
| Baseline: BM25 same chunks · Metric: Recall@5, MRR, retrieval latency · Failure: gold missing from top-k, query/index embedding mismatch (+ boundary split, stale index) | Lab steps 3/4/5 `doneWhen`/`checkpoint`; week-level `labBaseline`/`labMetric`/`labFailure` |
| Run table (baseline/change-one/repeat-seed) | Lab 1 (two-strategy posture), lab 3 (BM25 run 1), lab 5 (one-variable chunking change + fresh-clone) |
| Done 1: artifact saved · 2: baseline/changed · 3: one failure · 4: fresh-clone | All four in `m4-w14-d5-lab-step5-failures-chunking-writeup` (`doneWhen`) |
| Lab write-up (one page) | `m4-w14-d5-lab-step5-failures-chunking-writeup` (write-up substep) |
| Production note: reindex on document change; store embedding model version with index | Lab steps 2/5; week-level `productionNote`; `m4-w14-d4-core-cs-transactions-pooling` |
| Software: ingestion status + search states in a small UI | `m4-w14-d1-software-ingestion-status` · `m4-w14-d3-software-search-states` · `m4-w14-d5-software-ingestion-search-smoke` |
| Core CS: PostgreSQL indexes, EXPLAIN, transactions, connection-pool basics | `m4-w14-d2-core-cs-pg-indexes-explain` · `m4-w14-d4-core-cs-transactions-pooling` · `m4-w14-d5-core-cs-index-choice-applied` |
| Interview ×5: Explain embeddings · Compare BM25 vs dense · Debug wrong chunk · Measure Recall@k/MRR · Design document index | `m4-w14-d6-review-mock-checkpoint` + week-level `interviewFocus[].taskIds` |
| Artifact / Minimum viable week | Week-level `artifact`/`minimumViableWeek` |

## Week 15 — Evidence verification and RAG quality (PDF pp. 35–36) · budget 22 h

| Source item | Maps to task(s) |
|---|---|
| Why/Concept/Key model (RAG = retrieve → rerank → context → generate with citations → verify → answer/abstain; relevance ≠ entailment) | Week-level `goal`/`keyModel`; `m4-w15-d1-theory-1-1-hybrid-retrieval`, `m4-w15-d4-theory-1-5-grounding` |
| Theory 1.1 Hybrid retrieval (BM25+dense via RRF/tuned weights; entities + paraphrases) | `m4-w15-d1-theory-1-1-hybrid-retrieval` (+ math, lab step 1) |
| Theory 1.2 Reranking (cross-encoder query+passage; precision at latency cost; measure the trade) | `m4-w15-d2-theory-1-2-reranking` (+ lab step 2) |
| Theory 1.3 Context construction (tenant filters first; dedupe/order/budget/source IDs) | `m4-w15-d3-theory-1-3-context-construction` (+ lab step 3) |
| Theory 1.4 Citations (claim → source span; unsupported-sentence citation worse than none) | `m4-w15-d3-theory-1-4-citations` (+ lab step 3) |
| Theory 1.5 Grounding (context-only answers; NLI support/contradict/neutral; abstain without evidence) | `m4-w15-d4-theory-1-5-grounding` (+ lab steps 4–5) |
| Reading: Huyen Ch 3-4 Evaluation methodology (60) | `m4-w15-d1-read-ai-engineering-ch3-4` (`bookRef` chapter `"3-4"`, §P9) |
| Reading: Evals Ch 7 Evaluating RAG (45) | `m4-w15-d2-read-evals-ch7` |
| Read-with-purpose ×2 | Purpose-note substep in both reading tasks |
| Worked example (two passages, policy vs contradiction; entailment labels; cite support, mention conflict) | `m4-w15-d4-lab-step4-abstain-path` (checkpoint applies it); `m4-w15-d4-theory-1-5-grounding`; week-level `workedExample`. Fusion arithmetic itself in `m4-w15-d2-math-rrf-fusion` |
| Checkpoint Q1: why hybrid helps · Q2: when to abstain · Q3: verify citation supports claim | `m4-w15-d1-theory-1-1-hybrid-retrieval` / `m4-w15-d4-theory-1-5-grounding` / `m4-w15-d3-theory-1-4-citations` (`checkpoint` fields) + `m4-w15-d6-review-mock-checkpoint` |
| Setup: 100 questions + gold passages; two tenants + sentinel; dense+BM25; cross-encoder; NLI; fixed prompt | `m4-w15-d1-lab-step1-hybrid-retrieval` (details/resource); week-level `labSetup` |
| Lab 1: hybrid retrieval vs each retriever alone | `m4-w15-d1-lab-step1-hybrid-retrieval` |
| Lab 2: reranker; measure precision, latency, cost | `m4-w15-d2-lab-step2-reranker` |
| Lab 3: citation format with source + span IDs | `m4-w15-d3-lab-step3-citations` |
| Lab 4: abstain path below support threshold | `m4-w15-d4-lab-step4-abstain-path` |
| Lab 5: faithfulness on 50 answers, five failures, no-unauthorized-passage assertion (+ write-up) | `m4-w15-d5-lab-step5-faithfulness-writeup` |
| Baseline: dense-only, no citations · Metric: correctness, faithfulness, citation precision, p95 · Failure: fluent unsupported answer (+ wrong span, outdated-doc poisoning) | Lab steps 1/3/5 `doneWhen`/`checkpoint`; week-level `labBaseline`/`labMetric`/`labFailure` |
| Run table (baseline/change-one/repeat-seed) | Lab 1 (single-retriever baselines), lab 2 (one added stage), lab 5 (baseline comparison + fresh-clone) |
| Done 1: artifact saved · 2: baseline/changed · 3: one failure · 4: fresh-clone | All four in `m4-w15-d5-lab-step5-faithfulness-writeup` (`doneWhen`) |
| Lab write-up (one page) | `m4-w15-d5-lab-step5-faithfulness-writeup` (write-up substep) |
| Production note: log retrieved IDs + citation spans; tenant scope before retrieval and assembly | Lab steps 3/5; week-level `productionNote`; `m4-w15-d3-software-authorization-checks` |
| Software: evidence/source display + authorization checks for document access | `m4-w15-d1-software-evidence-display-contract` · `m4-w15-d3-software-authorization-checks` · `m4-w15-d5-software-evidence-authz-smoke` |
| Core CS: caching, queue semantics, retries, idempotency fundamentals | `m4-w15-d2-core-cs-caching` · `m4-w15-d4-core-cs-queues-retries` · `m4-w15-d5-core-cs-idempotency-applied` |
| Interview ×5: Explain hybrid · Compare rerank vs none · Debug wrong citation · Measure faithfulness/citation precision · Design grounded RAG | `m4-w15-d6-review-mock-checkpoint` + week-level `interviewFocus[].taskIds` |
| Artifact / Minimum viable week | Week-level `artifact`/`minimumViableWeek` |
| Concept-line item: “Read AI Engineering Chapter 6 selectively” (W15 concept paragraph) | **Conflict §U2** — Ch 6 was the W14 assigned reading (tasked there); W15 week page's Read-and-connect (Ch 3-4 + Evals Ch 7) governs here |

## Week 16 — Evaluation and first applications (PDF pp. 37–38) · budget 22 h (DELOAD)

| Source item | Maps to task(s) |
|---|---|
| Why/Concept/Key model (two-layer eval: retrieval first, then answers; generation cannot recover missing evidence) | Week-level `goal`/`keyModel`; `m4-w16-d1-theory-1-1-retrieval-metrics` |
| Theory 1.1 Retrieval metrics (Recall@k evidence; MRR/nDCG ranking; always report k) | `m4-w16-d1-theory-1-1-retrieval-metrics` (+ lab steps 1–2) |
| Theory 1.2 Answer metrics (EM/token-F1 cheap+brittle; LLM judge flexible but validated on human labels) | `m4-w16-d2-theory-1-2-answer-metrics` (+ lab step 2) |
| Theory 1.3 Faithfulness (claim-level vs context; hallucination rate first-class) | `m4-w16-d4-theory-1-3-faithfulness` (+ lab steps 2/5; Day 4 by dependency, §P4) |
| Theory 1.4 Latency and cost (p50/p95, tokens in/out, cost/1,000; averages hide the tail) | `m4-w16-d3-theory-1-4-latency-cost` (+ lab step 4) |
| Theory 1.5 Contract tests (schema/refusal/citation/max latency; run on every prompt/model change) | `m4-w16-d3-theory-1-5-contract-tests` (+ lab step 3, software D1) |
| Reading: Huyen Ch 3-4 Evaluation criteria (60) | `m4-w16-d1-read-ai-engineering-ch3-4` (second pass, pipeline purpose; §P9) |
| Reading: Evals Ch 5 Automated evaluators (45) | `m4-w16-d2-read-evals-ch5` |
| Read-with-purpose ×2 | Purpose-note substep in both reading tasks |
| Worked example (50 Q: Recall@5 0.80, accuracy 0.70; 15 failures = 10 retrieval + 5 generation → fix retrieval first) | `m4-w16-d2-math-failure-split`; week-level `workedExample` |
| Checkpoint Q1: why separate layers · Q2: when a judge is unsafe · Q3: what blocks a CI merge | `m4-w16-d1-theory-1-1-retrieval-metrics` / `m4-w16-d2-theory-1-2-answer-metrics` / `m4-w16-d3-theory-1-5-contract-tests` (`checkpoint` fields) + `m4-w16-d5-gate-month4-review` |
| Setup: 50–100 labelled questions; gold passages; judge rubric; CI job; frozen baseline report | `m4-w16-d1-lab-step1-eval-harness` (details/resource); week-level `labSetup` |
| Lab 1: eval harness (retrieval + answer metrics together) | `m4-w16-d1-lab-step1-eval-harness` |
| Lab 2: Recall@5, MRR, accuracy, faithfulness | `m4-w16-d2-lab-step2-metrics` |
| Lab 3: contract tests (schema/refusal/citations/latency) | `m4-w16-d3-lab-step3-contract-tests` |
| Lab 4: CI suite; fail on regression > 2% | `m4-w16-d3-lab-step4-ci-regression` |
| Lab 5: error report, top three failure categories (+ write-up) | `m4-w16-d4-lab-step5-error-report-writeup` |
| Baseline: manual review of ten answers · Metric: Recall@5, accuracy, faithfulness, p95, cost/1,000 · Failure: flaky judge, leaking eval set, gaming (+ too-small set) | Lab steps 2/4/5 `doneWhen`/`checkpoint`; week-level `labBaseline`/`labMetric`/`labFailure` |
| Run table (baseline/change-one/repeat-seed) | Lab 1 (frozen baseline run 1), lab 2 (manual-ten comparison), lab 4 (perturbed-run gate proof) |
| Done 1: artifact saved (incl. first practice applications) · 2: baseline/changed · 3: one failure · 4: fresh-clone | Items 2–4 in `m4-w16-d4-lab-step5-error-report-writeup` (`doneWhen`); first applications submitted/logged in `m4-w16-d5-gate-month4-review` (applications substep) |
| Lab write-up (one page) | `m4-w16-d4-lab-step5-error-report-writeup` (write-up substep) |
| Production note: version the eval set; block merges on measured regressions | Lab steps 1/4; week-level `productionNote`; `m4-w16-d3-software-ci-eval-job` |
| Software: provider contract tests + eval-regression CI job; deployment to Month 7 | `m4-w16-d1-software-contract-test-design` · `m4-w16-d3-software-ci-eval-job` · `m4-w16-d4-software-gate-run` |
| Core CS: system-design fundamentals (requirements, APIs, data model, bottlenecks, failure modes) | `m4-w16-d2-core-cs-requirements-data-model` · `m4-w16-d4-core-cs-bottlenecks` · `m4-w16-d4-core-cs-failure-modes` |
| Interview ×5: Explain RAG evaluation · Compare retrieval vs answer metrics · Debug metric regression · Measure faithfulness+cost · Design CI eval gate | `m4-w16-d5-gate-month4-review` (outline substep + checkpoints) + week-level `interviewFocus[].taskIds` |
| Artifact / Minimum viable week | Week-level `artifact`/`minimumViableWeek` |
| Month 4 gate evidence (p. 81): RAG lab with small eval set, retrieval metrics, cited answers, early deployment; tracker “RAG evaluation + deployment”; pass-or-repair | `m4-w16-d5-gate-month4-review` (demo/evidence/decide substeps; eval report + cited pipeline from W15–16 labs; **deployment partial §P11**) |
| Deload structure (p. iv): 4 focus days + 2 h gate + 2 rest days | Days 1–4 focus tasks; `m4-w16-d5-gate-month4-review` + `m4-w16-d5-ielts-speaking` (=120); `m4-w16-d6-rest`, `m4-w16-d7-rest` |

---

## Month 4 practice sheets (PDF pp. 39–40)

### DSA — 20 problems in PDF order (5/week, 1/focus day)

| Wk | # | Problem (level) | Day | Task ID |
|---|---|---|---|---|
| 13 Tries & Heaps | 1 | Design Add and Search Words Data Structure (Medium) | 1 | `m4-w13-d1-dsa-design-add-and-search-words-data-structure` |
| | 2 | Word Search II (Hard) | 2 | `m4-w13-d2-dsa-word-search-ii` |
| | 3 | Kth Largest Element in an Array (Medium) | 3 | `m4-w13-d3-dsa-kth-largest-element-in-an-array` |
| | 4 | Last Stone Weight (Easy) | 4 | `m4-w13-d4-dsa-last-stone-weight` |
| | 5 | K Closest Points to Origin (Medium) | 5 | `m4-w13-d5-dsa-k-closest-points-to-origin` |
| 14 Heaps & Backtracking | 6 | Kth Largest Element in a Stream (Easy) | 1 | `m4-w14-d1-dsa-kth-largest-element-in-a-stream` |
| | 7 | Task Scheduler (Medium) | 2 | `m4-w14-d2-dsa-task-scheduler` |
| | 8 | Design Twitter (Medium) | 3 | `m4-w14-d3-dsa-design-twitter` |
| | 9 | Find Median from Data Stream (Hard) | 4 | `m4-w14-d4-dsa-find-median-from-data-stream` |
| | 10 | Subsets (Medium) | 5 | `m4-w14-d5-dsa-subsets` |
| 15 Backtracking | 11 | Combination Sum (Medium) | 1 | `m4-w15-d1-dsa-combination-sum` |
| | 12 | Permutations (Medium) | 2 | `m4-w15-d2-dsa-permutations` |
| | 13 | Subsets II (Medium) | 3 | `m4-w15-d3-dsa-subsets-ii` |
| | 14 | Combination Sum II (Medium) | 4 | `m4-w15-d4-dsa-combination-sum-ii` |
| | 15 | Word Search (Medium) | 5 | `m4-w15-d5-dsa-word-search` |
| 16 Backtracking & Graphs | 16 | Palindrome Partitioning (Medium) | 1 | `m4-w16-d1-dsa-palindrome-partitioning` |
| | 17 | Letter Combinations of a Phone Number (Medium) | 2 | `m4-w16-d2-dsa-letter-combinations-of-a-phone-number` |
| | 18 | N-Queens (Hard) | 3 | `m4-w16-d3-dsa-n-queens` |
| | 19 | Number of Islands (Medium) | 4 | `m4-w16-d4-dsa-number-of-islands` |
| | 20 | Clone Graph (Medium) | 5 gate (optional) | `m4-w16-d5-dsa-clone-graph` |

Practice-sheet method items: *before coding invariant/complexity/2 edge cases* → substep 1 of every DSA
task; *daily method 5/30/5/5 + log failure* → the 4 substeps of every DSA task; *after coding
reimplement hardest from memory* → Day 6 `m4-w13-d6-review-dsa-resolve`, `m4-w14-d6-review-dsa-resolve`,
`m4-w15-d6-review-dsa-resolve` / gate sample (W16, §P1); Day-6 writing/speaking review →
`m4-w13-d6-review-writing-speaking`, `m4-w14-d6-review-writing-speaking`, `m4-w15-d6-review-writing-speaking`;
Day-7 rest → `m4-w13-d7-rest`, `m4-w14-d7-rest`, `m4-w15-d7-rest`;
*re-solve one problem from two weeks earlier, timed, aloud* → Day 6 review (literal in M4:
W13←Validate BST/W11 D5, W14←Serialize and Deserialize Binary Tree/W12 D4 (§P12), W15←K Closest Points/W13 D5;
W16 gate←Subsets/W14 D5, compressed, §P1/§P3); *20-minute pattern-tagged error log* →
Day 6 DSA-review substep 2 (20 min; W16 compressed into the gate, §P6); *DSA log row
(hardest/failure/re-solve)* → Day 6 `doneWhen` W13–W15, gate task W16. *Every-4th-week mixed set of 10* →
**partial §P1**.

### IELTS ladder — 20 tasks (official minutes; review fills the 45-min slot)

| Wk | Writing T1 (D1, 20m) | Listening (D2, 30m) | Reading (D3, 20m) | Writing T2 (D4, 40m) | Speaking (D5) |
|---|---|---|---|---|---|
| 13 | map → `m4-w13-d1-ielts-writing-t1` | S3 notes → `m4-w13-d2-ielts-listening` | P2 Y/N/NG → `m4-w13-d3-ielts-reading` | advantages/disadvantages → `m4-w13-d4-ielts-writing-t2` | Part 2 activity (12m) → `m4-w13-d5-ielts-speaking` |
| 14 | mixed charts → `m4-w14-d1-ielts-writing-t1` | S4 sentence → `m4-w14-d2-ielts-listening` | P2 headings → `m4-w14-d3-ielts-reading` | problem/solution → `m4-w14-d4-ielts-writing-t2` | Part 2 person (12m) → `m4-w14-d5-ielts-speaking` |
| 15 | bar chart → `m4-w15-d1-ielts-writing-t1` | S3-S4 mixed → `m4-w15-d2-ielts-listening` | P2 mixed → `m4-w15-d3-ielts-reading` | two-part question → `m4-w15-d4-ielts-writing-t2` | Parts 2-3 (12m) → `m4-w15-d5-ielts-speaking` |
| 16 | line graph → `m4-w16-d1-ielts-writing-t1` | Full mock → `m4-w16-d2-ielts-listening` | Full mock → `m4-w16-d3-ielts-reading` | opinion essay → `m4-w16-d4-ielts-writing-t2` | Full mock (12m, 30-min gate slot) → `m4-w16-d5-ielts-speaking` |

Ladder resources follow the sheet's Resource column (official samples / band descriptors /
assessment criteria / Write & Improve / four-skill mocks / reading practice / speaking mock),
reusing the Month 1–3 verified URLs. Ladder extras: *score every skill weekly on the same 1–9 band
sheet* → every IELTS task `doneWhen` + Day-6 band-sheet substep (`…-review-writing-speaking`;
Week 16: gate evidence substep, §P6); *Writing 150w/20m T1, 250w/40m T2 + writing checklist*
→ Writing tasks' review substeps/checkpoints; *rewrite one paragraph from feedback* → Day-6
rewrite substep (W13–W15; compressed in W16 gate, §P6); *speaking criteria + record 2-min long turn
weekly + fix one repeated error* → Speaking review substeps + Day-6 drill substep (W16: gate
evidence substep). Worked-example word counts: W16 Listening/Reading full-mock slot adaptations §P7.
Band-sheet blank template cells have no source values to map (learner-filled).

---

## Items NOT fully mapped / conflicts / partials

**U1 — W13 Concept line “Read AI Engineering Chapters 1–3 selectively”: NOT tasked as written (conflict).**
The W13 Concept paragraph says Chapters 1–3, but the week page's Read-and-connect assigns Ch 1–2 (75)
+ Ch 5 (45), and the brief prescribes Ch 1, 2, 5. Followed Read-and-connect; Ch 3 is tasked in W15/W16.
Flagged here and in W13 `assumptions[]` via the reading rows.

**U2 — W15 Concept line “Read AI Engineering Chapter 6 selectively”: NOT tasked in W15 (conflict).**
Chapter 6 (RAG) is the W14 assigned reading (tasked there, `m4-w14-d1-read-ai-engineering-ch6`);
W15's Read-and-connect assigns Ch 3–4 + Evals Ch 7, which govern. Mapped in the W15 table above.

**P1 — Mixed set of 10 (every 4th week) + W16 re-solve: PARTIAL.** Sampled (10-min timed substep,
together with the two-weeks-earlier re-solve of Subsets) inside `m4-w16-d5-gate-month4-review`; a full
timed 10-problem set plus a full 25-min re-solve cannot fit the 2 h gate alongside the Month-4
demo/evidence/decision and oral/coding assessment, and are an optional extension, not a tasked block
(same treatment as Months 1–3 deloads).

**P2 — Reading shortfall, prescribed-buffer arithmetic, and Week 16 deload-vs-22 h tension (mapped,
flagged).** PDF reading rows sum below the uniform 150-min read line in all four weeks (W13 120;
W14/W15/W16 105 each). Two arithmetic tensions compound this: (a) the prescribed budget set
(read 150 … buffer **150**) sums to 1335 min (22.25 h), 15 min over the PDF 22 h line whose buffer is
135 — `weekBudgetMinutes` follows the prescribed set and the discrepancy is flagged in every week's
`assumptions[]`/`budgetReconciliation[]` (set buffer to 135 for a strict 22 h sum; planned totals are
computed from tasks either way: W13 1290 · W14 1275 · W15 1275 · W16 1230); (b) Week 16's card budgets
22 h including a buffer line, while the deload cycle allows 4×5 h + 2 h = 22 h *before* buffer.
Planned tasks follow the PDF reading rows + deload structure; gaps are flex/buffer. Content coverage
is complete despite the arithmetic tensions.

**P3 — “Friday/Sunday” cadence labels: PARTIAL (label only).** Cycle days are not weekdays (p. ii).
Re-solve + 20-min error log sit on Day 6 review (the template's DSA 45 slot). The two-weeks-earlier
rule is literal throughout M4 (W13←W11 D5, W14←W12 D4 §P12, W15←W13 D5, W16 gate←W14 D5 compressed per §P1).

**P4 — Theory scheduled by lab dependency, not numeric order (mapped by content).** W13 teaches
1.1→1.2→1.3+1.5→1.4 (cost arithmetic pre-worked in the Day 2 math task, formalised before lab step 4);
W14 teaches 1.2→1.1→1.5+1.4→1.3 (pgvector docs reading carries storage mechanics for lab step 2 before
theory 1.5 formalises the query shape); W15 keeps numeric order; W16 teaches 1.1→1.2→1.4+1.5→1.3
(faithfulness formalised Day 4 before the error-report lab; already scored in lab step 2). All 20 theory
items are tasked (5/week × 20 min) and prerequisites encode the dependencies; flagged in each week's
`assumptions[]`.

**P5 — AI/ML sub-block overruns (mapped, flagged).** W13 Day 1 = 155 min (+5), W14 Day 1 = 155 min (+5;
75-min main reading + theory + lab), W16 Day 3 = 160 min (+10, two labs + two theory tasks). Every day
total stays ≤ the 300-min ceiling (W13 275/265/220/200/210 · W14 275/250/220/200/210 · W15
260/265/220/200/210 · W16 260/265/280/260, Day-5 gate block 120 + optional DSA 45). Itemised in each
`budgetReconciliation[]`.

**P6 — Week 16 review compression (PARTIAL).** The normal Day-6 writing-rewrite / speaking-fix /
band-sheet review has no Day 6 in a deload week; it is compressed into the gate task's evidence
substep (20 min incl. one rewritten paragraph + one speaking fix noted). Week 16 Speaking also runs
at 30 min inside the gate block (timed 12 + review 18) instead of the 45-min slot. Content (all five
IELTS tasks, band scoring) is present; the dedicated review *day* is deloaded away per p. iv.

**P7 — Week 16 full-mock IELTS slot adaptations (mapped, flagged).** The sheet assigns “Full mock” to
Listening/Reading/Speaking in W16, but a full Reading test (60 min) and a full Speaking mock cannot fit
the 45-min slot / 30-min gate slot whole. Tasked as: Listening full mock timed 30 (fits the slot);
Reading full mock first passage timed 20 + review 25; Speaking full mock timed 12 (Part 2 long turn)
+ review/self-score 18 inside the gate block. Same treatment flagged in W16 `assumptions[]`.

**P8 — DSA pattern/invariant table is generic in the source.** Practice sheet p. 39 lists only
“state the invariant before coding / derive [complexity] from the optimal solution” per week pattern
(Tries & Heaps; Heaps & Backtracking; Backtracking; Backtracking & Graphs). Each DSA task therefore
states the correct per-problem invariant and complexity target (derived from the optimal solution, as
instructed) in `details`/`checkpoint`. Derived choices to note: Kth Largest Element in an Array is
targeted at the size-k heap O(n log k) (quickselect O(n) average noted as equivalent); Combination
Sum / II state exponential search-tree time pruned by target/duplicates rather than a closed-form
bound; Word Search II states the trie-pruned worst case explicitly.

**P9 — Book-ref scope, page merge data, and support-only titles.** Only the assigned refs are attached
(ai-engineering Ch 1–2, Ch 5, Ch 6, Ch 3–4 ×2; evals-ai-engineers Ch 7, Ch 5), all with null page fields
- Pages: merged from books.json (printed + PDF verified against purchased copies); sole exception Fluent Python Ch.1 pending purchased-copy audit.
(`docs/books/month-04-index.md`, `content/books-additions-month-04.json`) for that merge:
ai-engineering offset 24 high (Ch 1 printed 1–48/PDF 25–72; Ch 2 49–112/73–136; Ch 3 113–158/137–182;
Ch 4 159–210/183–234; Ch 5 211–252/235–276; Ch 6 253–306/277–330 — the `"1-2"` and `"3-4"` range refs
need splitting into per-chapter refs on merge); evals-ai-engineers offset 0 high (Ch 5 printed/PDF
91–116; Ch 7 128–145); optional support refs: hands-on-llms offset 22 high (Ch 6 printed 167–198/PDF
189–220; Ch 8 225–258/247–280). **illustrated-guide-agents carries no Month 4 bookRef**: the buy table
(p. v) assigns it to Month 5 (agents), no Week 13–16 page assigns it, and this PDF has no printed
folios (offset null/low — see edition mismatches); its Ch 4 (Memory/RAG) and Ch 7 (Evaluating Agents)
are defensible Month 5 support, noted here only. hands-on-llms chapters other than the two optional
support refs are `reference`/`support-m4` (Ch 8) in the additions file and are not tasked readings.

**P10 — “Compare prompting versus fine-tuning” (W13 interview focus): PARTIAL.** Week 13 has no
fine-tuning lab or assigned fine-tuning reading (fine-tuning is W19 / AI Engineering Ch 7, in the
additions file as `required-later`). The outline is rehearsed at stretch level from the Ch 1–2 stack
reading (`m4-w13-d6-review-mock-checkpoint` + Ch 1–2 task in `interviewFocus`); a grounded
prompting-vs-fine-tuning comparison is only possible after W19. Flagged in W13 `assumptions[]`.

**P11 — Month 4 gate “early deployment” (p. 81) vs W16 software thread: PARTIAL.** The gate page asks
for a RAG lab with eval set, retrieval metrics, cited answers *and an early deployment* (tracker:
“RAG evaluation + deployment”), while the W16 week page says “leave deployment to Month 7”. The gate
task evidences the local endpoint/pipeline demo + eval report + contract tests and logs first
applications; full deployment is Month 7 material (flagged in W16 `assumptions[]` and gate `doneWhen`).

**P12 — W14 two-weeks-earlier re-solve origin (mapped, flagged).** The literal two-weeks-earlier Day-5
problem is Week 12's Implement Trie, but that task was an *optional* gate-day problem; the W14 Day 6
re-solve therefore uses the last required Week 12 problem, Serialize and Deserialize Binary Tree
(W12 D4), with the substitution stated in the task and W14 `assumptions[]`.

## Edition mismatches (Part A audit summary)

Full tables in `docs/books/month-04-index.md`. Verdicts vs buy table (p. v) / chapter map (p. ix):

- **AI Engineering (Huyen)** — Match: First edition, December 2024 (copyright ©2025; minor note only).
  ISBN 978-1-098-16630-4. Offset 24, high (printed TOC folios vs bookmarks, 4+ chapters agree).
  Chapter numbering 1–10 matches map p. ix.
- **Evals for AI Engineers (Shankar & Husain)** — Match on 2026: First edition, October 2026
  (copyright ©2027 printed; minor note). ISBN 979-8-341-66072-4. Offset 0, high (printed = PDF folios).
- **Hands-On Large Language Models (Alammar & Grootendorst)** — Match: First edition, September 2024.
  ISBN 978-1-098-15096-9. Offset 22, high.
- **An Illustrated Guide to AI Agents (Grootendorst & Alammar)** — Match on edition/author/year
  (First edition, September 2026, ISBN 979-8-341-66269-8) — **FLAG (the one real mismatch of
  verifiability): this PDF has no printed TOC and no extractable page folios**, so `printedPage*` are
  null, `pdfPageOffset` is null with `offsetConfidence: "low"`, and PDF bookmark ranges are operative.
  No pages were invented to fill this.

No other Weeks 13–16 or Month-4 practice-sheet item was found unmapped.
