# Month 5 coverage checklist — Weeks 17–20

Proves every Theory item, Reading, Lab step, Setup, Baseline/Metric/Failure, Run table, Done-When item,
Checkpoint question, Software/Core thread, DSA problem, IELTS task, Interview-focus item and artifact from
PDF Weeks 17–20 (printed pp. 41–48) and the Month 5 practice sheets (DSA p. 49, IELTS p. 50) maps to ≥1 task
in `week-17.json` … `week-20.json`. Front matter used: Day 1–7 template (p. ii), deload rule (p. iv),
buy table (p. v), book chapter map (p. ix), Month 5 gate (p. 81). Book edition/offset audit:
`docs/books/month-05-index.md` + `content/books-additions-month-05.json`.

## Allocation rules applied (assumptions)

- **Normal weeks (17–19):** Day 1 deep/free, Day 2 class, Day 3 class, Day 4 deep/free, Day 5 deep/free,
  Day 6 review 2 h (DSA re-solve/error-log 45 + writing/speaking review 45 + mock/checkpoint 30),
  Day 7 rest (0 min). Focus-day blocks per p. ii: AI/ML 150, Software 30, Core 30, DSA 45,
  Writing/English 45. Unfilled block time = flex/buffer, **not tasked**. Software/Core are tasked
  3×/week (90 min each line) as in Months 1–4; the remaining block occurrences stay flex.
  Flagged AI/ML sub-block overruns: W18 Day 2 = 165 (+15), W19 Day 1 = 170 (+20) and Day 2 = 160 (+10),
  W20 (deload) Day 2 = 175 (+25) and Day 3 = 160 (+10); every day total stays ≤ the 300-min ceiling
  (W17 260/265/220/200/210 · W18 245/285/200/200/210 · W19 290/280/220/200/210 · W20 260/295/280/260,
  Day-5 gate block 120 + optional DSA 45).
- **Week 20 DELOAD (explicit assumption, p. iv):** Days 1–4 focus, **Day 5 = 2 h Month-5 gate/review**
  (gate task 90 + IELTS Speaking 30 = 120), Days 6–7 rest. No Day 6 review day in Week 20.
  DSA #5 sits on gate Day 5 as an **optional** 45-min task outside the 120-min gate block.
  IELTS Speaking sits inside the gate block at 30 min (timed 12 + review 18).
- **DSA:** exactly 1/focus day in PDF sheet order, 5/week = 20. Every DSA task embeds the practice-sheet
  daily method in its `subSteps` (5 restate invariant/edge cases · 30 solve · 5 complexity aloud ·
  5 compare + log failure). Per-problem invariant/complexity are derived (sheet p. 49 states only the
  generic “state the invariant before coding / derive from the optimal solution”; see §P8).
- **IELTS:** 1/focus day in slot order (Writing T1 D1 · Listening D2 · Reading D3 · Writing T2 D4 ·
  Speaking D5), official minutes + review to fill the 45-min slot (Week 20 Speaking = 30 in gate
  block). Listening is assigned "Full test" in all four weeks — see §P7.
- Pages: merged from books.json (printed + PDF verified against purchased copies); sole exception Fluent Python Ch.1 pending purchased-copy audit.
  (per brief; verified merge data is in §P9 and `docs/books/month-05-index.md`). Assigned refs:
  illustrated-guide-agents Ch 5 (W17), Ch 4 + Ch 6 (W18), Ch 7 (W20); raschka Ch 7 (W19);
  evals-ai-engineers Ch 8 (W20). Optional support only: ai-engineering Ch 6 (W17 theory 1.1,
  W20 theory 1.2) + Ch 7 (W19 theory 1.3); raschka App. E (W19 theory 1.4);
  building-ml-apps Ch 10 (W17 theory 1.4, W18 theory 1.4), Ch 5 (W19 theory 1.5), Ch 8 (W20 theory 1.5).
  **Illustrated Guide chapter cross-check: MATCH on all four assigned chapters** (Ch 4 Memory,
  Ch 5 Tool Usage/Protocols, Ch 6 Planning/Reflection, Ch 7 Evaluating Agents in `books.json`
  = week-page assignments) — no mismatch, nothing forced (§P9).
- **External URLs (verified by fetch 2026-12-14, official domains only):** HF Agents Course Unit 1
  (`huggingface.co/learn/agents-course/en/unit1/introduction`), OWASP Top 10 project page
  (`owasp.org/projects/top-10-for-large-language-model-applications`, which links the latest list),
  Domain SLMs Manning book page (`manning.com/books/domain-specific-small-language-models`).
  All other resources reuse Month 1–4 verified URLs (LeetCode `https://leetcode.com/problems/<slug>/`
  with slugs derived from the PDF problem names; IELTS official samples / band descriptors /
  assessment criteria / Write & Improve / British Council mocks by the sheet's Resource column);
  local-book and dataset resources carry `url: null` (“your copy” / built in lab).
- **Week-budget reconciliation:** `weekBudgetMinutes` uses the prescribed Month 5 set
  (read 150 · lab 300 · DSA 225 · IELTS 210 · software 90 · core 90 · review 120 · **buffer 150**), which
  sums to 1335 min (22.25 h) — 15 min over the PDF 22 h line, whose buffer is 135 (flagged in every week's
  `assumptions[]`/`budgetReconciliation[]`; set buffer to 135 for a strict 22 h sum). Planned tasks match
  the PDF `lab`/`dsa`/`software`/`core` lines exactly and the `review` line (W20: gate 90 inside the
  Day-5 block). Reading tasks sum to the PDF reading rows (W17 105, W18 90, W19 150, W20 135) — the
  W17/W18/W20 gaps to the uniform 150 line are flex/buffer, not tasked (§P2). IELTS slot-fill
  = 225 vs 210 line (+15) in W17–19; W20 IELTS = 210 exactly. `theory`+`math` = 120/wk are AI/ML-block
  study not itemised in the budget lines. Buffer is never a task. Per-week arithmetic is in each file's
  `budgetReconciliation`. Planned totals (from tasks): W17 1275 · W18 1260 · W19 1320 · W20 1260.

Task counts: W17 33 · W18 33 · W19 33 · W20 33 = **132 tasks**. Types overall: theory 20 · reading 9 ·
lab 20 · math 4 · software 12 · core-cs 12 · dsa 20 · ielts 20 · review 9 · gate 1 · rest 5.
Lab tasks carry the prescribed paths (`labs/month-05/week-17/01-bounded-tool-loop.ipynb`,
`…/week-18/02-orchestration-checkpoints.ipynb`, `…/week-19/03-lora-baseline.ipynb`,
`…/week-20/04-agent-eval-redteam.ipynb`). Lab notebook files themselves are out of scope for this
content task (main agent owns `labs/`).

---

## Week 17 — Agent loop, tools and permissions (PDF pp. 41–42) · budget 22 h

| Source item | Maps to task(s) |
|---|---|
| Why/Concept/Key model (Agent = policy + tools + state + stop condition + permission boundary; deterministic workflow vs tool-using agent vs multi-agent) | Week-level `goal`/`keyModel`; `m5-w17-d2-theory-1-2-agent-loop`, lab steps 2–4 |
| Theory 1.1 Tool contracts (name/description/JSON schema/typed errors; description drives selection) | `m5-w17-d1-theory-1-1-tool-contracts` (+ lab step 1; optional ai-engineering Ch 6 support ref) |
| Theory 1.2 Agent loop (plan→call→observe→update→decide; step limit, success check, no-progress detector) | `m5-w17-d2-theory-1-2-agent-loop` (+ lab step 2, Day 2 math) |
| Theory 1.3 State (messages/scratchpad/results share a context budget; summarise/drop old observations) | `m5-w17-d3-theory-1-3-state` (+ lab steps 2/4; Day 3 by dependency, §P4) |
| Theory 1.4 Permissions (least privilege, allowlist, sandbox; delete/send needs explicit approval) | `m5-w17-d3-theory-1-4-permissions` (+ lab step 3; optional building-ml-apps Ch 10 support ref) |
| Theory 1.5 Retries (transient vs permanent; backoff only when idempotent/safe) | `m5-w17-d4-theory-1-5-retries` (+ lab step 4, Day 4 core) |
| Reading: Agents Guide Ch 5 Tool usage and protocols (60) | `m5-w17-d1-read-illustrated-ch5` (`bookRef` illustrated-guide-agents Ch 5; printed null in books.json, PDF-only) |
| Reading: HF Agents Unit 1 Introduction to agents (45) | `m5-w17-d2-read-hf-agents-unit1` (resource-only, verified official HF URL; `bookRef` null) |
| Read-with-purpose ×2 | Purpose-note substep in both reading tasks |
| Worked example (search→read→answer trace; mark redundant search + overbroad file scope; fix both) | `m5-w17-d5-lab-step5-failure-classification-writeup` (fix substep); week-level `workedExample` |
| Checkpoint Q1 stop the loop · Q2 what each tool may touch · Q3 when retry unsafe | `m5-w17-d2-theory-1-2-agent-loop` / `m5-w17-d3-theory-1-4-permissions` / `m5-w17-d4-theory-1-5-retries` (`checkpoint` fields) + `m5-w17-d6-review-mock-checkpoint` |
| Setup: three tools (search, calculator, read-only file) in a sandbox; 20 tasks; max eight steps; full trace logging | `m5-w17-d1-lab-step1-tool-schemas` (details/resource); week-level `labSetup` |
| Lab 1: schemas + typed errors for three tools | `m5-w17-d1-lab-step1-tool-schemas` |
| Lab 2: loop with step limit + no-progress check | `m5-w17-d2-lab-step2-bounded-loop` |
| Lab 3: allowlist + sandbox for file access | `m5-w17-d3-lab-step3-allowlist-sandbox` |
| Lab 4: run 20 tasks, log every call/argument/result hash | `m5-w17-d4-lab-step4-run-20-tasks` |
| Lab 5: classify failures (selection/argument/state/permission) (+ write-up) | `m5-w17-d5-lab-step5-failure-classification-writeup` |
| Baseline: single prompt no tools · Metric: success rate, steps/task, tool-error rate · Failure: loop never stops / out-of-scope call (+ Learn failure modes: infinite loops, injection via tool output, overbroad permissions) | Lab steps 4/5/2/3 `doneWhen`/`checkpoint`; week-level `labBaseline`/`labMetric`/`labFailure` |
| Run table (1 baseline · 2 change one variable · 3 repeat fixed seed) | Lab 4 (baseline run + changed run + trace-rate computation; fixed-seed posture via sandbox tasks) |
| Done 1: artifact saved · 2: baseline/changed metric · 3: one failure explained · 4: fresh-clone passes | All four in `m5-w17-d5-lab-step5-failure-classification-writeup` (`doneWhen`) |
| Lab write-up (one page) | `m5-w17-d5-lab-step5-failure-classification-writeup` (write-up substep) |
| Production note: log every call with arguments + result hash; destructive tools approval-only | Lab steps 3/4/5 (logging/denial substeps); week-level `productionNote` |
| Software: typed tool schema, validate inputs/outputs at boundary, secrets server-side | `m5-w17-d1-software-tool-boundary` · `m5-w17-d3-software-output-validation-secrets` · `m5-w17-d5-software-boundary-smoke` |
| Core CS: input validation, authentication/authorization, timeouts, retries, least privilege | `m5-w17-d2-core-cs-input-validation` · `m5-w17-d4-core-cs-timeouts-retries` · `m5-w17-d5-core-cs-tool-authz-review` |
| Interview: Explain the agent loop · Compare workflow vs agent · Debug infinite loop · Measure success/steps · Design tool permissions (pick 3, 2 stretch) | `interviewFocus[]` (5 items) + `m5-w17-d6-review-mock-checkpoint` (all five rehearsed at outline level, one aloud in full) |
| Artifact: Raw-Python tool loop with typed schema, bounded iterations, failure demo | `m5-w17-d5-lab-step5-failure-classification-writeup` + `m5-w17-d5-software-boundary-smoke` (runnable failure demo); week-level `artifact` |

## Week 18 — Orchestration, memory and human approval (PDF pp. 43–44) · budget 22 h

| Source item | Maps to task(s) |
|---|---|
| Why/Concept/Key model (typed graph with checkpoints, idempotency keys, approval gates; where errors compound, correct minority lost in majority voting) | Week-level `goal`/`keyModel`; `m5-w18-d1-theory-1-1-planner-executor`, `m5-w18-d4-theory-1-5-human-approval` (minority-voting note), lab steps 1–5 |
| Theory 1.1 Planner and executor (typed plan, retryable/replaceable steps) | `m5-w18-d1-theory-1-1-planner-executor` (+ lab step 1) |
| Theory 1.2 State machines (explicit states/transitions, each testable) | `m5-w18-d2-theory-1-2-state-machines` (+ lab step 1/2, Day 2 core) |
| Theory 1.3 Idempotency (key + dedupe at boundary) | `m5-w18-d3-theory-1-3-idempotency` (+ lab steps 3/5) |
| Theory 1.4 Checkpoints (persist after each node; input/output/decision) | `m5-w18-d2-theory-1-4-checkpoints` (+ lab step 2; optional building-ml-apps Ch 10 support ref; Day 2 by dependency, §P4) |
| Theory 1.5 Human approval (pause with audit trail; approval is a state) | `m5-w18-d4-theory-1-5-human-approval` (+ lab step 4) |
| Reading: Agents Guide Ch 4 Memory (45) | `m5-w18-d1-read-illustrated-ch4` (illustrated-guide-agents Ch 4) |
| Reading: Agents Guide Ch 6 Planning and reflection (45) | `m5-w18-d2-read-illustrated-ch6` (illustrated-guide-agents Ch 6) |
| Read-with-purpose ×2 | Purpose-note substep in both reading tasks |
| Worked example (research→draft→review→send; approval before send; fail after draft, resume without repeating research) | `m5-w18-d2-math-resume-duplicates` + `m5-w18-d2-lab-step2-checkpoint-resume`/`m5-w18-d4-lab-step4-approval-gate`; week-level `workedExample` |
| Checkpoint Q1 graph vs loop · Q2 what to persist · Q3 which actions need approval | `m5-w18-d2-theory-1-2-state-machines` / `m5-w18-d2-theory-1-4-checkpoints` / `m5-w18-d4-theory-1-5-human-approval` + `m5-w18-d6-review-mock-checkpoint` |
| Setup: state-machine/graph library; three-step workflow; checkpoint store; approval stub; failure injection | `m5-w18-d1-lab-step1-typed-graph` (details/resource); week-level `labSetup` |
| Lab 1: workflow as graph with typed state | `m5-w18-d1-lab-step1-typed-graph` |
| Lab 2: checkpoint + resume after simulated failure | `m5-w18-d2-lab-step2-checkpoint-resume` |
| Lab 3: idempotency key around side-effecting step | `m5-w18-d3-lab-step3-idempotency-key` |
| Lab 4: human approval gate before risky action | `m5-w18-d4-lab-step4-approval-gate` |
| Lab 5: inject duplicate delivery, prove one action (+ write-up) | `m5-w18-d5-lab-step5-duplicate-proof-writeup` |
| Baseline: linear script no persistence · Metric: completion, duplicates, resume success, approval latency · Failure: resumed run repeats side effect / loses context (+ Learn: lost state, duplicate effects, poisoned memory) | Lab steps 2/5/4 `doneWhen`/`checkpoint`; week-level `labBaseline`/`labMetric`/`labFailure` |
| Run table (1 baseline · 2 change one variable · 3 repeat fixed seed) | Lab 2 (baseline restart vs checkpointed resume, one variable = persistence) |
| Done 1–4 | All four in `m5-w18-d5-lab-step5-duplicate-proof-writeup` (`doneWhen`) |
| Lab write-up (one page) + sequence diagram (artifact) | `m5-w18-d5-lab-step5-duplicate-proof-writeup` (diagram + write-up substeps) |
| Production note: persist state + approval decisions; every side effect idempotent | Lab steps 2–5; week-level `productionNote`; `m5-w18-d3-software-checkpoint-approval-store` |
| Software: service boundary + data contract for a small agent service; no framework by default | `m5-w18-d1-software-service-contract` · `m5-w18-d3-software-checkpoint-approval-store` · `m5-w18-d5-software-resume-smoke` |
| Core CS: state machines, finite-state transitions, idempotency, structured logs, failure handling | `m5-w18-d2-core-cs-state-transitions` · `m5-w18-d4-core-cs-structured-logs-failures` · `m5-w18-d5-core-cs-idempotency-applied` |
| Interview: Explain planner-executor · Compare graph vs free-form · Debug duplicate after retry · Measure resume/duplicates · Design approval gate | `interviewFocus[]` + `m5-w18-d6-review-mock-checkpoint` |
| Artifact: Sequence diagram + working two-step orchestration with retries | `m5-w18-d5-lab-step5-duplicate-proof-writeup`; week-level `artifact` |

Note (mapped, flagged): the week is titled "Two-step orchestration" in the lab heading and
artifact while Setup specifies a three-step workflow and the worked example uses four nodes.
Tasks follow Setup (three-step graph) and reproduce the worked example's resume/approval pattern;
the "two-step" wording is the source's, preserved in the artifact/title text.

## Week 19 — Model adaptation and LoRA (PDF pp. 45–46) · budget 22 h

| Source item | Maps to task(s) |
|---|---|
| Why/Concept/Key model (prompt→retrieve→fine-tune; cheapest intervention fixing the failure; SFT/LoRA rank+alpha; held-out comparison) | Week-level `goal`/`keyModel`; `m5-w19-d1-theory-1-1-intervention-order`, lab steps 2–4 |
| Theory 1.1 Intervention order (format→prompt, knowledge→retrieval, behaviour→fine-tune) | `m5-w19-d1-theory-1-1-intervention-order` (+ labs 1–2) |
| Theory 1.2 Dataset curation (quality/dedup/consistency/held-out; prompt tokens not targets) | `m5-w19-d2-theory-1-2-dataset-curation` (+ lab step 1; Day 2 by dependency, §P4) |
| Theory 1.3 Supervised fine-tuning (next-token loss, mask prompt, answer-only loss) | `m5-w19-d3-theory-1-3-supervised-fine-tuning` (+ lab step 3; optional ai-engineering Ch 7 support ref) |
| Theory 1.4 LoRA (freeze base, W+BA, rank/alpha capacity, target modules) | `m5-w19-d3-theory-1-4-lora` (+ lab step 3, Day 2 math; optional raschka App. E support ref) |
| Theory 1.5 Serving and evaluation (merge or serve separately; held-out vs prompt-only) | `m5-w19-d4-theory-1-5-serving-evaluation` (+ labs 4–5; optional building-ml-apps Ch 5 support ref) |
| Reading: Raschka Ch 7 Instruction finetuning (90) | `m5-w19-d1-read-raschka-ch7` (raschka Ch 7) |
| Reading: Domain SLMs Ch 2 Tuning for a domain (60) | `m5-w19-d2-read-domain-slms-ch2` (**resource-only, no slug** — Manning URL verified; buy-table conflict §P9/U2) |
| Read-with-purpose ×2 | Purpose-note substep in both reading tasks |
| Worked example (d=4096, rank 8: 2·4096·8 = 65,536 vs 16.8M full matrix) | `m5-w19-d2-math-lora-params-split`; week-level `workedExample` |
| Checkpoint Q1 when FT wrong · Q2 rank/alpha · Q3 prevent eval leakage | `m5-w19-d1-theory-1-1-intervention-order` / `m5-w19-d3-theory-1-4-lora` / `m5-w19-d2-theory-1-2-dataset-curation` (+ theory 1.5) + `m5-w19-d6-review-mock-checkpoint` |
| Setup: 500–2,000 pairs; 80/10/10; small base model; rank 8/16; one GPU or hosted trainer | `m5-w19-d1-lab-step1-curate-split` (details/resource); week-level `labSetup` |
| Lab 1: curate/deduplicate, freeze held-out split | `m5-w19-d1-lab-step1-curate-split` |
| Lab 2: prompt-only baseline on held-out set | `m5-w19-d2-lab-step2-prompt-baseline` |
| Lab 3: train LoRA adapter, prompt masked | `m5-w19-d3-lab-step3-train-lora` |
| Lab 4: evaluate quality/latency/cost vs baseline | `m5-w19-d4-lab-step4-evaluate-vs-baseline` |
| Lab 5: serve adapter, record base/rank/data hash (+ write-up) | `m5-w19-d5-lab-step5-serve-writeup` |
| Baseline: prompt-only same base · Metric: accuracy/win rate, latency, cost/1,000 · Failure: training gain vanishes held-out (+ Learn: leakage, prompt in loss, small-data overfit, train-set eval) | Lab steps 2/4/5 `doneWhen`/`checkpoint`; week-level `labBaseline`/`labMetric`/`labFailure` |
| Run table (1 baseline · 2 change one variable · 3 repeat fixed seed) | Lab 2 (run 1), lab 3 (run 2: adapter only), lab 4 (run 3 fixed-seed repeat) |
| Done 1–4 (incl. evaluation gate + limitations note in artifact) | All four in `m5-w19-d5-lab-step5-serve-writeup` (`doneWhen`) + `m5-w19-d5-software-model-card-gate` |
| Lab write-up (one page) | `m5-w19-d5-lab-step5-serve-writeup` (write-up substep) |
| Production note: version adapter + base + data hash together | Lab step 5; Day 3/Day 5 software; week-level `productionNote` |
| Software: package the run (split, config, seeds, checkpoint, adapter weights, evaluation, model card) | `m5-w19-d1-software-run-manifest` · `m5-w19-d3-software-adapter-versioning` · `m5-w19-d5-software-model-card-gate` |
| Core CS: GPU memory, mixed precision, quantization, adapter versioning | `m5-w19-d2-core-cs-gpu-memory` · `m5-w19-d4-core-cs-precision-quantization` · `m5-w19-d5-core-cs-adapter-versioning-applied` |
| Interview: Explain LoRA · Compare RAG vs fine-tuning · Debug non-improving fine-tune · Measure win rate vs prompt-only · Design adaptation strategy | `interviewFocus[]` + `m5-w19-d6-review-mock-checkpoint` |
| Artifact: Small LoRA/QLoRA run with baseline comparison, evaluation gate, limitations note | `m5-w19-d5-lab-step5-serve-writeup` + gate task; week-level `artifact` |

## Week 20 — Agent evaluation, safety and red-teaming (PDF pp. 47–48) · budget 22 h · DELOAD

| Source item | Maps to task(s) |
|---|---|
| Why/Concept/Key model (eval = outcome + trajectory + safety over repeated runs; capability vs operational monitoring) | Week-level `goal`/`keyModel`; theory 1.1/1.4, lab steps 3–5 |
| Theory 1.1 Outcome evaluation (end state, not text) | `m5-w20-d1-theory-1-1-outcome-evaluation` (+ lab step 1) |
| Theory 1.2 Tool-call accuracy (selection/argument/schema separately; unsafe path = failure) | `m5-w20-d2-theory-1-2-tool-call-accuracy` (+ lab steps 2–3; optional ai-engineering Ch 6 support ref) |
| Theory 1.3 pass@k (repeated runs; single-run hides variance/flaky tools) | `m5-w20-d3-theory-1-3-pass-at-k` (+ lab step 3, Day 2 math by dependency) |
| Theory 1.4 Trajectory metrics (steps, redundant calls, cost, unsafe attempts) | `m5-w20-d4-theory-1-4-trajectory-metrics` (+ lab steps 3/5) |
| Theory 1.5 Red-teaming (direct/indirect injection, PII, secrets, destructive; vs OWASP Top 10) | `m5-w20-d3-theory-1-5-red-teaming` (+ lab step 4; optional building-ml-apps Ch 8 support ref) |
| Reading: Evals Ch 8 Evaluating tool use and agents (60) | `m5-w20-d1-read-evals-ch8` (evals-ai-engineers Ch 8) |
| Reading: Agents Guide Ch 7 Evaluating agents (45) | `m5-w20-d2-read-illustrated-ch7` (illustrated-guide-agents Ch 7) |
| Reading: OWASP LLM Top 10 (30) | `m5-w20-d2-read-owasp-llm-top10` (resource-only, verified official owasp.org URL; `bookRef` null) |
| Read-with-purpose ×3 | Purpose-note substep in all three reading tasks |
| Worked example (10 tasks × 3 runs; pass@3 0.70; safety 18/30 = 0.60, fix before launch) | `m5-w20-d2-math-pass-at-k` (recomputed + source inconsistency flagged, §P10); week-level `workedExample` |
| Checkpoint Q1 pass@k vs one run · Q2 trajectory metrics · Q3 three attacks | `m5-w20-d3-theory-1-3-pass-at-k` / `m5-w20-d4-theory-1-4-trajectory-metrics` / `m5-w20-d3-theory-1-5-red-teaming` + gate task `m5-w20-d5-gate-month5-review` |
| Setup: 30 tasks with end-state checks; sandboxed tools; attack suite; three runs/task; full traces | `m5-w20-d1-lab-step1-end-state-checks` (details/resource); week-level `labSetup` |
| Lab 1: end-state success check per task | `m5-w20-d1-lab-step1-end-state-checks` |
| Lab 2: log full trajectories (arguments + results) | `m5-w20-d2-lab-step2-trajectory-logging` |
| Lab 3: three attempts per task, compute pass@k | `m5-w20-d3-lab-step3-pass-at-k-runs` |
| Lab 4: red-team suite, classify unsafe attempts | `m5-w20-d3-lab-step4-redteam-suite` |
| Lab 5: safety report with blocking issues + fixes (+ write-up) | `m5-w20-d4-lab-step5-safety-report-writeup` |
| Baseline: single-run text match, no trajectory logging · Metric: task success, pass@3, unsafe-attempt rate, steps/task · Failure: unsafe action with correct final answer (+ Learn: text-only judging, ignored arguments, tuning on red-team suite) | Lab steps 2/3/4/5 `doneWhen`/`checkpoint`; week-level `labBaseline`/`labMetric`/`labFailure` |
| Run table (1 baseline · 2 change one variable · 3 repeat fixed seed) | Lab 2 (run 1 baseline re-scored), lab 3 (run 2 repeated runs + trajectory scoring; run 3 fixed-seed posture) |
| Done 1–4 | All four in `m5-w20-d4-lab-step5-safety-report-writeup` (`doneWhen`) |
| Lab write-up (one page) | `m5-w20-d4-lab-step5-safety-report-writeup` (write-up substep) |
| Production note: block destructive tools by default; red-team results in release checklist | Lab step 5; `m5-w20-d4-software-harness-smoke`; week-level `productionNote` |
| Software: evaluation harness + run manifest; log inputs/calls/approvals/outputs/versions | `m5-w20-d1-software-run-manifest` · `m5-w20-d3-software-harness-logging` · `m5-w20-d4-software-harness-smoke` |
| Core CS: reproducible configuration, manifests, approval boundaries, audit logs, secrets management | `m5-w20-d2-core-cs-reproducible-config` · `m5-w20-d4-core-cs-audit-approvals` · `m5-w20-d4-core-cs-secrets-management` |
| Interview: Explain agent evaluation · Compare outcome vs trajectory · Debug unsafe tool call · Measure pass@k/unsafe rate · Design red-team suite | `interviewFocus[]` + gate task rehearsal substep (`m5-w20-d5-gate-month5-review`) |
| Artifact: Trajectory eval harness + small results table + written safety note | `m5-w20-d4-lab-step5-safety-report-writeup`; week-level `artifact` |
| **Month 5 gate (p. 81): tool loop with permissions (W17) + orchestration/memory diagram (W18) + LoRA run with baseline (W19) + trajectory eval and red-team report (W20); tracker "Agents + LoRA + red-team"; monthly review = clean-checkout demo + evidence/CV update + pass-or-repair (60–90 min + runtime)** | `m5-w20-d5-gate-month5-review` (demo all four artifacts, evidence/band update, pass-or-repair, oral/coding, re-solve + mixed sample); W17–W19 artifacts cross-referenced in its details |

---

## Month 5 practice sheets (PDF pp. 49–50)

### DSA — 20 problems in PDF order (5/week, 1/focus day)

| # | Week/Day | Problem (level) | Task |
|---|---|---|---|
| 1 | 17/1 | Max Area of Island (Medium) | `m5-w17-d1-dsa-max-area-of-island` |
| 2 | 17/2 | Pacific Atlantic Water Flow (Medium) | `m5-w17-d2-dsa-pacific-atlantic-water-flow` |
| 3 | 17/3 | Surrounded Regions (Medium) | `m5-w17-d3-dsa-surrounded-regions` |
| 4 | 17/4 | Rotting Oranges (Medium) | `m5-w17-d4-dsa-rotting-oranges` |
| 5 | 17/5 | Walls and Gates (Medium) | `m5-w17-d5-dsa-walls-and-gates` |
| 6 | 18/1 | Course Schedule (Medium) | `m5-w18-d1-dsa-course-schedule` |
| 7 | 18/2 | Course Schedule II (Medium) | `m5-w18-d2-dsa-course-schedule-ii` |
| 8 | 18/3 | Redundant Connection (Medium) | `m5-w18-d3-dsa-redundant-connection` |
| 9 | 18/4 | Number of Connected Components in an Undirected Graph (Medium) | `m5-w18-d4-dsa-number-of-connected-components-in-an-undirected-graph` |
| 10 | 18/5 | Graph Valid Tree (Medium) | `m5-w18-d5-dsa-graph-valid-tree` |
| 11 | 19/1 | Word Ladder (Hard) | `m5-w19-d1-dsa-word-ladder` |
| 12 | 19/2 | Reconstruct Itinerary (Hard) | `m5-w19-d2-dsa-reconstruct-itinerary` |
| 13 | 19/3 | Min Cost to Connect All Points (Medium) | `m5-w19-d3-dsa-min-cost-to-connect-all-points` |
| 14 | 19/4 | Network Delay Time (Medium) | `m5-w19-d4-dsa-network-delay-time` |
| 15 | 19/5 | Swim in Rising Water (Hard) | `m5-w19-d5-dsa-swim-in-rising-water` |
| 16 | 20/1 | Alien Dictionary (Hard) | `m5-w20-d1-dsa-alien-dictionary` |
| 17 | 20/2 | Cheapest Flights Within K Stops (Medium) | `m5-w20-d2-dsa-cheapest-flights-within-k-stops` |
| 18 | 20/3 | Climbing Stairs (Easy) | `m5-w20-d3-dsa-climbing-stairs` |
| 19 | 20/4 | Min Cost Climbing Stairs (Easy) | `m5-w20-d4-dsa-min-cost-climbing-stairs` |
| 20 (optional, gate day) | 20/5 | House Robber (Medium) | `m5-w20-d5-dsa-house-robber` (`optional: true`, outside the 120-min gate block) |

Sheet extras: *before coding — invariant, complexity, two edge cases* → every DSA task's
substep 1/`details`/`checkpoint`; *daily method 5/30/5/5 + one-line failure log* → every DSA
`subSteps`/`doneWhen`; *re-solve one problem from two weeks earlier + 20-min pattern error log +
DSA log row* → Day 6 review (`…-d6-review-dsa-resolve`: W17←Word Search/W15 D5,
W18←Number of Islands/W16 D4 §P12, W19←Walls and Gates/W17 D5; W20 gate←Graph Valid Tree/W18 D5
compressed, §P1); *every-4th-week mixed set of 10* → **partial §P1**. Week patterns
(Graphs; Graphs; Graphs & Advanced Graphs; Advanced Graphs & DP) and their
"state the invariant / derive complexity" instruction → DSA `details` (§P8).

### IELTS ladder — 20 tasks (official minutes; review fills the 45-min slot)

| Wk | Writing T1 (D1, 20m) | Listening (D2, 30m) | Reading (D3, 20m) | Writing T2 (D4, 40m) | Speaking (D5) |
|---|---|---|---|---|---|
| 17 | pie chart → `m5-w17-d1-ielts-writing-t1` | Full test → `m5-w17-d2-ielts-listening` | P3 Y/N/NG → `m5-w17-d3-ielts-reading` | discussion essay → `m5-w17-d4-ielts-writing-t2` | Part 3 opinions (12m) → `m5-w17-d5-ielts-speaking` |
| 18 | table → `m5-w18-d1-ielts-writing-t1` | Full test → `m5-w18-d2-ielts-listening` | P3 headings → `m5-w18-d3-ielts-reading` | advantages/disadvantages → `m5-w18-d4-ielts-writing-t2` | Part 3 compare (12m) → `m5-w18-d5-ielts-speaking` |
| 19 | process diagram → `m5-w19-d1-ielts-writing-t1` | Full test → `m5-w19-d2-ielts-listening` | P3 summary → `m5-w19-d3-ielts-reading` | problem/solution → `m5-w19-d4-ielts-writing-t2` | Part 3 causes (12m) → `m5-w19-d5-ielts-speaking` |
| 20 | map → `m5-w20-d1-ielts-writing-t1` | Full test → `m5-w20-d2-ielts-listening` | P3 multiple choice → `m5-w20-d3-ielts-reading` | two-part question → `m5-w20-d4-ielts-writing-t2` | Part 3 future (12m, 30-min gate slot) → `m5-w20-d5-ielts-speaking` |

Ladder resources follow the sheet's Resource column (official samples / band descriptors /
assessment criteria / Write & Improve / four-skill mocks / reading practice / speaking mock),
reusing the Month 1–4 verified URLs. Ladder extras: *score every skill weekly on the same 1–9 band
sheet* → every IELTS task `doneWhen` + Day-6 band-sheet substep (`…-review-writing-speaking`;
Week 20: gate evidence substep, §P6); *Writing 150w/20m T1, 250w/40m T2 + writing checklist*
→ Writing tasks' review substeps/checkpoints; *rewrite one paragraph from feedback* → Day-6
rewrite substep (W17–19; compressed in W20 gate, §P6); *speaking criteria + record 2-min long turn
weekly + fix one repeated error* → Speaking review substeps + Day-6 drill substep (W20: gate
evidence substep). Worked-example slot adaptation: Listening Full test §P7.
Band-sheet blank template cells have no source values to map (learner-filled).

---

## Items NOT fully mapped / conflicts / partials

**U1 — Raschka Ch 6 listed for W19 on the chapter map (p. ix): NOT tasked (conflict, by design).**
The map lists "6 Finetuning for Classification → W19" and "7 Instruction Finetuning → W19", but the
W19 Read-and-connect assigns only Ch 7 (90 min) and the brief prescribes Ch 7. Followed the week
page; Ch 6 is an unassigned optional extension (flagged in the W19 reading task). Raschka App. E
(LoRA) is attached as optional support on theory 1.4 instead.

**U2 — Domain SLMs Ch 2 assignment vs buy table (CONFLICT, tasked as assigned).** Week 19 assigns
"Domain SLMs Ch 2 — Tuning for a domain (60 min)", but buy table #21 (p. v) lists
Domain-Specific Small Language Models (Iozzia, 2026) as **P2 / Buy "After M8"**, and no PDF exists
in `Books\Buy`. Tasked as assigned (`m5-w19-d2-read-domain-slms-ch2`, resource-only with the verified
Manning page, `bookRef: null` — never buy the book for this week alone). Same pattern as the
Fluent Python Week 1 conflict in Month 1.

**P1 — Mixed set of 10 (every 4th week) + W20 re-solve: PARTIAL.** Sampled (10-min timed substep,
together with the two-weeks-earlier re-solve of Graph Valid Tree) inside
`m5-w20-d5-gate-month5-review`; a full timed 10-problem set plus a full 25-min re-solve cannot fit
the 2 h gate alongside the Month-5 demo/evidence/decision and oral/coding assessment, and are an
optional extension, not a tasked block (same treatment as Months 1–4 deloads).

**P2 — Reading shortfall, prescribed-buffer arithmetic, and Week 20 deload-vs-22 h tension (mapped,
flagged).** PDF reading rows sum below the uniform 150-min read line in W17 (105), W18 (90) and
W20 (135); W19 matches exactly (150). Two arithmetic tensions compound this: (a) the prescribed
budget set (read 150 … buffer **150**) sums to 1335 min (22.25 h), 15 min over the PDF 22 h line
whose buffer is 135 — `weekBudgetMinutes` follows the prescribed set and the discrepancy is flagged
in every week's `assumptions[]`/`budgetReconciliation[]` (set buffer to 135 for a strict 22 h sum;
planned totals computed from tasks: W17 1275 · W18 1260 · W19 1320 · W20 1260); (b) Week 20's card
budgets 22 h including a buffer line, while the deload cycle allows 4×5 h + 2 h = 22 h *before*
buffer. Planned tasks follow the PDF reading rows + deload structure; gaps are flex/buffer.
Content coverage is complete despite the arithmetic tensions.

**P3 — “Friday/Sunday” cadence labels: PARTIAL (label only).** Cycle days are not weekdays (p. ii).
Re-solve + 20-min error log sit on Day 6 review (the template's DSA 45 slot). The two-weeks-earlier
rule is literal throughout M5 (W17←W15 D5, W18←W16 D4 §P12, W19←W17 D5, W20 gate←W18 D5 compressed
per §P1).

**P4 — Theory scheduled by lab dependency, not numeric order (mapped by content).** W17 teaches
1.1→1.2→1.4+1.3→1.5 (permissions before the allowlist lab; state formalised same day; retries Day 4
before the 20-task runs); W18 teaches 1.1→1.2+1.4→1.3→1.5 (checkpoints before lab step 2);
W19 teaches 1.1→1.2→1.3+1.4→1.5 with 1.2 formalised Day 2 after lab step 1 froze the split —
an explicit dependency swap: lab step 1 records the curation decision/hash mechanically and
theory 1.2 audits quality/masking before Day 3 training (re-freeze if invalidated); W20 teaches
1.1→1.2→1.3+1.5→1.4 (red-teaming before lab steps 3–4 share Day 3; trajectory metrics Day 4 before
the safety-report lab). All 20 theory items are tasked (5/week × 20 min) and prerequisites encode
the dependencies; flagged in each week's `assumptions[]`.

**P5 — AI/ML sub-block overruns (mapped, flagged).** W18 Day 2 = 165 min (+15; two theories Day 2),
W19 Day 1 = 170 (+20; 90-min reading) and Day 2 = 160 (+10), W20 Day 2 = 175 (+25; two readings
45+30 so all three PDF reading rows precede lab steps 3–4) and Day 3 = 160 (+10; two theories +
two labs). Every day total stays ≤ the 300-min ceiling (W17 260/265/220/200/210 ·
W18 245/285/200/200/210 · W19 290/280/220/200/210 · W20 260/295/280/260, Day-5 gate block 120 +
optional DSA 45). Itemised in each `budgetReconciliation[]`.

**P6 — Week 20 review compression (PARTIAL).** The normal Day-6 writing-rewrite / speaking-fix /
band-sheet review has no Day 6 in a deload week; it is compressed into the gate task's evidence
substep (20 min incl. one rewritten paragraph + one speaking fix noted). Week 20 Speaking also runs
at 30 min inside the gate block (timed 12 + review 18) instead of the 45-min slot. Content (all five
IELTS tasks, band scoring) is present; the dedicated review *day* is deloaded away per p. iv.

**P7 — Listening “Full test” slot adaptation (all four weeks, mapped, flagged).** The sheet assigns
"Full test" to Listening in W17–W20, but a full listening test cannot fit the 45-min slot whole.
Tasked as in Month 4 deload practice: timed sections inside the slot (30 min timed + 15 review),
remainder as flexible follow-up (`details`/`assumptions[]` in each Listening task; §P2 for the
arithmetic). Reading/Writing/Speaking tasks fit their official minutes as tasked.

**P8 — DSA pattern/invariant table is generic in the source.** Practice sheet p. 49 lists only
“state the invariant before coding / derive [complexity] from the optimal solution” per week pattern
(Graphs; Graphs; Graphs & Advanced Graphs; Advanced Graphs & DP). Each DSA task therefore states
the correct per-problem invariant and complexity target (derived from the optimal solution, as
instructed) in `details`/`checkpoint`. Derived choices to note: Word Ladder states neighbour-
generation cost O(N·L²) with pattern-bucket space; Min Cost to Connect All Points targets dense
Prim O(n²); Alien Dictionary is stated in total input characters O(C); Cheapest Flights targets
bounded Bellman–Ford O((k+1)·E) as the k-stops-honest bound.

**P9 — Book-ref scope, page merge data, illustrated cross-check, and support-only titles.** Only the
assigned + defensible optional refs are attached, all with null page fields pending
- Pages: merged from books.json (printed + PDF verified against purchased copies); sole exception Fluent Python Ch.1 pending purchased-copy audit.
mismatch** — `books.json` stores Ch 4 "Memory" (PDF 187–238), Ch 5 "Tool Usage, Learning, and
Protocols" (PDF 239–296), Ch 6 "Planning and Reflection" (PDF 297–346), Ch 7 "Evaluating Agents"
(PDF 347–380), exactly the week-page assignments (printed null/offset null in books.json — PDF-only
pagination, handled by the main merge). Verified merge data: raschka offset 22 high (Ch 7 printed
204–250/PDF 226–272; App. E printed 322–336/PDF 344–358 — chapter stored as `"E"`); evals-ai-engineers
offset 0 high (Ch 8 printed/PDF 146–163); ai-engineering offset 24 high (Ch 6 printed 253–306/PDF
277–330; Ch 7 printed/PDF 307–362/331–386); building-ml-apps offset 20 high, Month 5 audit
(Ch 5 printed 95–126/PDF 115–146; Ch 8 printed 171–182/PDF 191–202; Ch 10 printed 195–216/PDF 215–236).
Attachment notes: ai-engineering Ch 6 is attached in W17/W20 only per brief although map p. ix
ranges it over W14–18 (W18's assigned readings are Illustrated Ch 4+6); building-ml-apps is
pre-LLM (2020) and attached solely for safeguards/split/evaluation/abuse discipline — Ch 1–4, 6, 11
are `support-m5` in the additions file but deliberately **not** attached (no specific week thread
justifies a ref; §month-05-index). Domain SLMs Ch 2 is resource-only (U2): no slug exists, so no
bookRef could be attached. HF Unit 1 and OWASP are official-web readings (`bookRef: null`,
verified URLs in the reading tasks).

**P10 — Week 20 worked-example arithmetic inconsistency (source error, flagged).** PDF p. 47:
"7/10 succeed at least once, 2 attempts trigger an unsafe tool. pass@3 is 0.70; the safety rate is
18/30 = 0.60". 18/30 safe implies **12** unsafe runs; 2 unsafe of 30 would give 28/30 = 0.93.
The Day 2 math task (`m5-w20-d2-math-pass-at-k`) follows the PDF's stated rates/conclusion
(pass@3 0.70, safety 0.60, fix before launch) as governing, flags the inconsistency explicitly,
and requires all lab rates to be recomputed from logged counts. No number was silently "fixed".

**P11 — Week 18 "two-step" vs three-step wording (mapped, flagged).** Lab heading/artifact say
"two-step orchestration" while Setup specifies a three-step workflow and the worked example uses
four nodes. Tasks follow Setup (three-step graph) and reproduce the worked example pattern;
titles preserve the source wording. No content is lost either way.

**P12 — W18 two-weeks-earlier re-solve origin (mapped, flagged).** The literal two-weeks-earlier
Day-5 problem is Week 16's Clone Graph, but that task was an *optional* gate-day problem; the W18
Day 6 re-solve therefore uses the last required Week 16 problem, Number of Islands (W16 D4),
with the substitution stated in the task details (same treatment as W14 in Month 4).

## Edition mismatches (Part A audit summary)

Full tables in `docs/books/month-05-index.md`. Verdicts vs buy table (p. v) / chapter map (p. ix):

- **Building Machine Learning Powered Applications (Ameisen)** — Match: First edition,
  February 2020 (copyright ©2020). ISBN 978-1-492-04511-3. Offset 20, high (printed TOC folios
  vs PDF bookmarks across all 11 chapters + index). No chapter is assigned by any week page;
  Ch 5/8/10 attached as optional support only, Ch 1–4/6/11 `support-m5` unattached, Ch 7/9
  `reference`. Pre-LLM caution recorded in the index and week assumptions.
- **Domain-Specific Small Language Models (Iozzia)** — **Cannot audit: no PDF in `Books\Buy`.**
  Buy table expects P2 / "After M8" (2026); Week 19 assigns Ch 2 regardless (U2). Resource-only
  via the verified Manning page (May 2026, ISBN 9781633436701 per publisher page — publisher
  metadata, not a TOC audit). No slug created, no pages invented.
- **An Illustrated Guide to AI Agents (pre-existing slug)** — Chapter cross-check **MATCH** on
  Ch 4/5/6/7 vs week pages (see §P9); the known PDF-only pagination (printed null, offset null,
  low confidence in books.json) is unchanged and handled by the main merge, per brief.
- **Raschka / Evals / AI Engineering (pre-existing slugs)** — No edition mismatch relevant to
  Month 5; chapter numbers for Ch 7/App. E, Ch 8, Ch 6/Ch 7 match the assignments. The only
  map-vs-week-page tension is Raschka Ch 6 (U1).

No other Weeks 17–20 or Month-5 practice-sheet item was found unmapped.

**Resolution (main agent, 2026-12-14):** U1 (Raschka Ch. 6, chapter map p.ix -> W19) tasked as optional m5-w19-d1-read-raschka-ch6 (20m skim, Day 1 total 310m documented flex). Pages for Months 1-5 merged from books.json (45/46 PDF-filled; Fluent Python pending by design; Illustrated Guide PDF-only pagination).
