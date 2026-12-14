# Month 8 coverage checklist - Weeks 29-32

Proves every Theory item, Reading, Lab step, Setup, Baseline/Metric/Failure, Run table, Done-When item,
Checkpoint question, Software/Core thread, DSA problem/task, IELTS task, Interview-focus item, artifact,
the Month 8 gate and the Month 8 practice sheets (DSA p. 79, IELTS p. 80) map to ≥1 task in
`week-29.json` … `week-32.json`. Front matter used: Day 1-7 template (p. ii), deload rule (p. iv),
buy table (p. v), book chapter map (p. ix), Month 8 gate (p. 81). Book edition/offset audit:
`docs/books/month-08-index.md` + `content/books-additions-month-08.json`.

## Allocation rules applied (assumptions)

- **Normal weeks (29-31):** Day 1 deep/free, Day 2 class, Day 3 class, Day 4 deep/free, Day 5 deep/free,
  Day 6 review 2 h (DSA re-solve/error-log 45 + writing/speaking review 45 + mock/checkpoint 30),
  Day 7 rest (0 min). Focus-day blocks per p. ii: AI/ML 150, Software 30, Core 30, DSA 45,
  Writing/English 45. Unfilled block time = flex/buffer, **not tasked**. Software/Core tasked 3×/week
  (90 min each line) as in Months 1-7. Worked day totals: W29 245/250/200/200/230 · W30 265/265/200/200/210 ·
  W31 290/245/245/200/250 (Day 6 = 120 each, Day 7 = 0). Every focus day ≤ the 300-min ceiling.
  Flagged sub-block overrun: W31 Day 1 AI/ML = 170 (+20, the whole 90-min ML SDI Ch 1-3 reading
  sits on Day 1, ¶P5). W32 AI/ML sub-blocks 145/145/140/125 — all ≤150.
- **Week 31 MOCK WEEK (explicit deviation):** Days 1-5 map to mock rounds/prep per the week card
  (D1 coding mock · D2 ML fundamentals mock · D3 system-design mock · D4 behavioural mock ·
  D5 recordings review + largest-weakness fix). Software/Core tasks are labelled prep/drills and are
  distinct from the scored lab mocks — prep hours are not double-counted as rounds (¶P3).
- **Week 32 DELOAD + FINAL (explicit assumption, p. iv + brief):** Days 1-4 focus, **Day 5 = 2 h
  Month-8 gate/review** (gate task 90 + IELTS Speaking 30 = 120; gate = Month-8 evidence audit +
  skills matrix finalisation + postmortem finalisation), Days 6-7 rest. No Day 6 review day.
  Two labs share Day 3 (deload pattern from Weeks 4/8/12/16/20/24/28).
- **DSA — new problems = 10 exactly:** Weeks 29-30 carry the ONLY new problems, the 10 on practice
  sheet p. 79 in sheet order, 1/focus-day (W29: Multiply Strings, Detect Squares, Single Number,
  Number of 1 Bits, Counting Bits · W30: Reverse Bits, Missing Number, Sum of Two Integers,
  Reverse Integer, Reverse Nodes in K Group). Every new-problem task embeds the sheet daily method in its
  `subSteps` (5 restate invariant/edge cases · 30 solve · 5 complexity aloud · 5 compare + log).
  Per-problem invariant/complexity are derived (¶P8; sheet p. 79 states only the generic instruction;
  week patterns: W29 Math & Bit Manipulation · W30 Bit Manipulation).
- **DSA — mock tasks counted separately (Weeks 31-32, NO new problems):** 9 type-`dsa` mock tasks,
  every title/details labelled MOCK/no-new-problem (p. ii: "Month 8 uses 10 problems plus two mock
  weeks"; p. 79 lists no Week 31-32 problems): W31 ×5 (Single Number+Number of 1 Bits ·
  Counting Bits+Missing Number · Reverse Bits+Reverse Nodes in K Group · Sum of Two Integers · Detect Squares) ·
  W32 ×4 (Reverse Integer+Reverse Nodes in K Group · Missing Number+Counting Bits · Sum of Two Integers ·
  Detect Squares+Multiply Strings). Plus review re-solves that are also mocks, not new problems:
  W31 Day 6 re-solve (Counting Bits, origin W29 D5) and the W32 gate sample (Reverse Nodes in K Group,
  origin W30 D5). Type stays `dsa` for mock tasks so counts stay honest as *mock* tasks (¶P2).
- **IELTS:** 1/focus day in slot order (Writing T1 D1 · Listening D2 · Reading D3 · Writing T2 D4 ·
  Speaking D5; W32 Speaking = 30 inside the gate block), per ladder p. 80 slot-mapped with official
  minutes + review to fill the 45-min slot. Full tests/mocks exceed slots whole — partials flagged
  in-task and in ¶P7.
- Pages: merged from books.json (printed + PDF verified against purchased/local copies, incl. Fluent Python from Books/Ref).
  (per brief; verified merge data in `content/books.json` for pre-existing slugs, and in
  `docs/books/month-08-index.md` / `content/books-additions-month-08.json` for the four Month 8 books).
  Assigned refs: ml-system-design-interview Ch 1-3 (W31), Ch 8 + Ch 10 (W32); system-design-interview
  Ch 1-3 (W31); illustrated-guide-agents Ch 8 (W31); building-reasoning-model Ch 1 (W32 — Ch 2 was a
  Week 12 resource-only reading, not retasked); evals-ai-engineers Ch 12 (W30). Support refs
  (fundamentals-software-architecture, optional per brief): Ch 4 "Architectural Characteristics and
  System Design" → W31 theory 1.2; Ch 2 "Analyzing Trade-Offs" → W32 theory 1.1. No other
  fundamentals ref attached (¶P9).
- **External URLs (verified by fetch 2026-12-14, official domains only):** Manning Domain-Specific
  Small Language Models book page (`manning.com/books/domain-specific-small-language-models`, Ch 4
  resource-only, no slug — buy #21 P2/After M8, no PDF in Buy folder); Evidently data-drift explainer
  (`docs.evidentlyai.com/metrics/explainer_drift`); Software Engineering at Google Ch 11 Testing
  Overview + Ch 9 Code Review (`abseil.io/resources/swe-book/html/ch11.html`,
  `…/ch09.html`). All other resources reuse Months 1-7 verified URLs (LeetCode slugs derived from
  PDF problem names; IELTS official samples / band descriptors / assessment criteria / Write & Improve /
  British Council mocks by the ladder's Resource column); local-book resources carry `url: null`.
- **Week-budget reconciliation:** `weekBudgetMinutes` follows the PDF week cards exactly
  (read 150 · lab 300 · DSA 225 · IELTS 210 · software 90 · core 90 · review 120 · **buffer 135** =
  1320 min = 22 h). Months 1-7 used a prescribed set with buffer 150 (1335 min, 15 over) — flagged in
  every week's `assumptions[]`; set buffer to 150 only if the main merge requires that convention.
  Planned tasks match the PDF lab/software/core lines exactly. Reading tasks sum to the PDF reading
  rows (W29 **75**, W30 90, W31 **180**, W32 135) vs the uniform 150 line — gaps/overages are
  flex/buffer, not invented or trimmed reading (¶P6). DSA: W29-31 = 225 (W31 all mock tasks), W32 = 180
  (4 mocks; remainder absorbed by the deload gate block). IELTS slot-fill = 225 vs 210 line (+15) in
  W29-31; W32 IELTS = 210 exactly. Review: W29-31 Day 6 = 120; W32 realised as the 90-min gate task
  inside the 120-min Day-5 block. `theory`+`math` = 120/wk are AI/ML-block study not itemised in the
  budget lines. Buffer is never a task. Planned totals (from tasks): W29 1245 · W30 1260 · W31 1350 · W32 1215.

Day-6 review and rest tasks (referenced by pattern in the week tables): `m8-w29-d6-review-dsa-resolve`,
`m8-w29-d6-review-writing-speaking`, `m8-w29-d7-rest`; `m8-w30-d6-review-dsa-resolve`,
`m8-w30-d6-review-writing-speaking`, `m8-w30-d7-rest`; `m8-w31-d6-review-dsa-resolve` (mock re-solve),
`m8-w31-d6-review-writing-speaking`, `m8-w31-d7-rest`; `m8-w32-d6-rest`, `m8-w32-d7-rest`
(W32 Day 6 is rest under the deload rule — review content sits in the Day 5 gate task, ¶P1).

Task counts: W29 33 · W30 33 · W31 34 · W32 32 = **132 tasks**. Types overall: theory 20 · reading 10 ·
lab 20 · math 4 · software 12 · core-cs 12 · dsa 19 (10 new + 9 mock) · ielts 20 · review 9 · gate 1 · rest 5.
Lab tasks carry the prescribed paths (`labs/month-08/week-29/01-load-drift-cost.ipynb`,
`./week-30/02-production-case-study.ipynb`, `./week-31/03-mock-interviews.ipynb`,
`./week-32/04-final-review.ipynb`). Lab notebook files themselves are out of scope for this
content task (main agent owns `labs/`).

---

## Week 29 - Reliability, drift and cost (PDF pp. 71-72) · budget 22 h

| Source item | Maps to task(s) |
|---|---|
| Why/Concept/Key model (load-test, inject failures, KS/PSI drift, retraining trigger, registry promote/rollback, cost/1k with caching/routing/quantization) | Week-level `goal`/`keyModel`; theories 1.1-1.5, lab steps 1-5 |
| Theory 1.1 Load testing (ramp to knee; throughput/saturation/bottleneck recorded) | `m8-w29-d1-theory-1.1-load-testing` (+ lab step 1) |
| Theory 1.2 Failure injection (kill worker, force 429/500, add latency; verify retries/timeouts/degradation) | `m8-w29-d2-theory-1.2-failure-injection` (+ lab step 2) |
| Theory 1.3 Drift (KS/PSI; input drift = early warning vs concept drift = relationship change) | `m8-w29-d3-theory-1.3-drift` (+ lab step 3) |
| Theory 1.4 Model registry (version/stage/rollback; promoted model carries data hash, metrics, approval) | `m8-w29-d5-theory-1.4-model-registry` (+ lab step 5; Day 5 by dependency, ¶P4) |
| Theory 1.5 Cost control (caching, routing to smaller model, quantization; measure quality after each) | `m8-w29-d4-theory-1.5-cost-control` (+ lab step 4; Day 4 by dependency, ¶P4) |
| Reading: Domain SLMs Ch 4 Running inference (45) | `m8-w29-d1-read-domain-slms-ch4` (resource-only, no slug; verified official Manning URL; ¶P10) |
| Reading: Evidently Docs Drift detection (30) | `m8-w29-d2-read-evidently-drift` (resource-only docs; verified official docs.evidentlyai.com URL) |
| Read-with-purpose ×2 | Purpose-note substep in both reading tasks |
| Worked example (1→50 rps, p95 knees at 30; 40% cache hit → ~35% cheaper, quality within 1 point) | `m8-w29-d2-math-worked-example-load-cost` (recomputed on own runs); week-level `workedExample` |
| Checkpoint Q1 which failures to inject · Q2 input vs concept drift · Q3 retrain vs roll back | `m8-w29-d2-theory-1.2-failure-injection` / `m8-w29-d3-theory-1.3-drift` / `m8-w29-d5-theory-1.4-model-registry` (`checkpoint` fields) + `m8-w29-d6-review-mock-checkpoint` |
| Setup: deployed service; load tool; drift dataset; model registry; failure-injection scripts | Lab steps 1-5 (details); week-level `labSetup`; harness script `m8-w29-d1-software-failure-harness` |
| Lab 1: load test to the knee, record throughput + p95 | `m8-w29-d1-lab-step1-load-test-knee` |
| Lab 2: inject worker death, 429, 500; verify behaviour | `m8-w29-d2-lab-step2-failure-injection` |
| Lab 3: compute KS or PSI on shifted input | `m8-w29-d3-lab-step3-drift-ks-psi` |
| Lab 4: cost per 1,000 breakdown (cache/routing/tokens) | `m8-w29-d4-lab-step4-cost-breakdown` |
| Lab 5: promote/roll back registry version with evidence (+ write-up) | `m8-w29-d5-lab-step5-registry-decision` |
| Baseline: single-node happy path, no cache · Metric: p95, error rate, drift score, cost/1k · Failure: degrades into errors, no controlled fallback (+ Learn failure modes: happy-path only, too-tight drift threshold, registry with no rollback) | Lab steps 1/2/3/4/5 `doneWhen`/`checkpoint`; week-level `labBaseline`/`labMetric`/`labFailure` |
| Run table (1 baseline · 2 change one variable · 3 repeat fixed seed) | Lab 1 (row 1) + lab 4 (row 2: one cost lever) + lab 5 (row 3: fixed-profile repeat) |
| Done 1: artifact (report + rollback decision) · 2: baseline/changed metric · 3: one failure explained · 4: fresh-clone/repro passes | 1-3 in `m8-w29-d5-lab-step5-registry-decision` (`doneWhen`); 4 in same task + `m8-w29-d5-software-rollback-drill` |
| Lab write-up (one page) | `m8-w29-d5-lab-step5-registry-decision` (write-up substep) |
| Production note: game day quarterly, rollback one command away | Lab step 5 `checkpoint`; `m8-w29-d5-software-rollback-drill`; week-level `productionNote` |
| Software: run load test + failure injection; drift report; registry decision | `m8-w29-d1-software-failure-harness` · `m8-w29-d3-software-drift-report` · `m8-w29-d5-software-rollback-drill` |
| Core CS: bottleneck analysis, query plans, caching, capacity | `m8-w29-d2-core-cs-bottleneck-analysis` · `m8-w29-d4-core-cs-query-plans-caching` · `m8-w29-d5-core-cs-capacity-10x` |
| Interview: Explain input vs concept drift · Compare KS/PSI · Debug p95 spike · Measure cost/1k · Design rollback (pick 3, 2 stretch) | `interviewFocus[]` (5 items) + `m8-w29-d6-review-mock-checkpoint` |
| Artifact: load-test, drift and cost report with rollback decision | `m8-w29-d5-lab-step5-registry-decision`; week-level `artifact` |
| DSA (p.79, W29 ×5): Multiply Strings · Detect Squares · Single Number · Number of 1 Bits · Counting Bits | `m8-w29-d{1..5}-dsa-*` in sheet order, 1/focus-day (¶P8) |
| IELTS (p.80, W29): Writing T1 bar chart · Writing T2 problem-and-solution · Listening Full test · Reading 2 passages · Speaking Full mock | `m8-w29-d1-ielts-writing-t1` · `m8-w29-d4-ielts-writing-t2` · `m8-w29-d2-ielts-listening` · `m8-w29-d3-ielts-reading` · `m8-w29-d5-ielts-speaking` (¶P7 partials) |

## Week 30 - Production case study (PDF pp. 73-74) · budget 22 h

| Source item | Maps to task(s) |
|---|---|
| Why/Concept/Key model (architecture, tests, evaluation, security, observability, deployment, one incident, cost/latency, limitations) | Week-level `goal`/`keyModel`; theories 1.1-1.5, lab steps 1-5 |
| Theory 1.1 Case-study structure (problem/constraints/design/results/failures/trade-offs) | `m8-w30-d1-theory-1.1-case-study-structure` (+ lab step 1) |
| Theory 1.2 Test report (scope/cases/results/defects/residual risk; state what was not tested) | `m8-w30-d2-theory-1.2-test-report` (+ lab step 2) |
| Theory 1.3 Incident review (timeline/impact/root cause/contributing factors; blameless = fix systems) | `m8-w30-d3-theory-1.3-incident-review` (+ lab step 3) |
| Theory 1.4 Evidence (baseline/metric/sample size/cost; one labelled graph beats ten screenshots) | `m8-w30-d1-theory-1.4-evidence` (+ lab step 1; Day 1 second theory item, ¶P4) |
| Theory 1.5 Narrative (5-min and 15-min versions, both survive follow-ups) | `m8-w30-d4-theory-1.5-narrative` (+ lab step 4) |
| Reading: Evals Ch 12 Improving LLM agents (45) | `m8-w30-d1-read-evals-ch12` (`bookRef` evals-ai-engineers Ch 12; heading vs books.json "Improving LLM Agents" — match) |
| Reading: SWE at Google Testing and code review (45) | `m8-w30-d2-read-swe-testing-code-review` (resource-only; verified official abseil.io Ch 11 + Ch 9 URLs; ¶P10) |
| Read-with-purpose ×2 | Purpose-note substep in both reading tasks |
| Worked example (ten-slide outline; one graph + one incident timeline carry evidence) | Week-level `workedExample`; `m8-w30-d1-lab-step1-case-study` (outline substep); `m8-w30-d2-math-evidence-arithmetic` (derived numbers task, ¶P4) |
| Checkpoint Q1 credible case study · Q2 present a failure without losing trust · Q3 numbers on first slide | `m8-w30-d1-theory-1.4-evidence` / `m8-w30-d3-theory-1.3-incident-review` / `m8-w30-d2-math-evidence-arithmetic` (`checkpoint` fields) + `m8-w30-d6-review-mock-checkpoint` |
| Setup: capstone repo, metrics, incident notes, cost data, reviewer | Lab steps 1-5 (details); week-level `labSetup` |
| Lab 1: case study with baseline + one measured result | `m8-w30-d1-lab-step1-case-study` |
| Lab 2: test report incl. what was not tested | `m8-w30-d2-lab-step2-test-report` |
| Lab 3: blameless postmortem for one incident | `m8-w30-d3-lab-step3-postmortem` |
| Lab 4: rehearse 5-min and 15-min versions | `m8-w30-d4-lab-step4-rehearse-versions` |
| Lab 5: reviewer attacks weakest claim (+ write-up) | `m8-w30-d5-lab-step5-reviewer-attack` |
| Baseline: feature list with screenshots · Metric: evidence completeness, clarity, follow-up survival · Failure: unsupported claim / unanalysed failure (+ Learn: no baseline, hidden failure, vanity metrics, untraceable claim) | Lab steps 1/2/3/4/5 `doneWhen`/`checkpoint`; week-level `labBaseline`/`labMetric`/`labFailure` |
| Run table (1 · 2 · 3) | Lab 1 (row 1) + lab 5 (rows 2-3: rehearsal change + attacked-claim repeat) |
| Done 1: artifact (case study + test report + postmortem + cost/latency) · 2: baseline/changed · 3: one failure explained · 4: fresh-clone/repro | 1-3 in `m8-w30-d5-lab-step5-reviewer-attack`; 4 in `m8-w30-d5-software-demo-clean-smoke` (+ lab step 5 doneWhen) |
| Lab write-up (one page) | `m8-w30-d5-lab-step5-reviewer-attack` (write-up substep) |
| Production note: publish sanitized version, keep evidence links | Lab step 3/5 `checkpoint`; `m8-w30-d5-software-demo-clean-smoke`; week-level `productionNote` |
| Software: improve README, API docs, test report, runbook, demo | `m8-w30-d1-software-readme-api-docs` · `m8-w30-d3-software-runbook-test-docs` · `m8-w30-d5-software-demo-clean-smoke` |
| Core CS: architecture diagrams, trade-offs, security review | `m8-w30-d2-core-cs-architecture-diagram` · `m8-w30-d4-core-cs-tradeoffs-security` · `m8-w30-d5-core-cs-security-signoff` |
| Interview: Explain architecture in 5 min · Compare two alternatives · Debug incident timeline · Measure impact+cost · Design next 10x (pick 3, 2 stretch) | `interviewFocus[]` (5 items) + `m8-w30-d6-review-mock-checkpoint` |
| Artifact: production case study + test report + postmortem + cost/latency evidence | `m8-w30-d5-lab-step5-reviewer-attack`; week-level `artifact` |
| DSA (p.79, W30 ×5): Reverse Bits · Missing Number · Sum of Two Integers · Reverse Integer · Reverse Nodes in K Group | `m8-w30-d{1..5}-dsa-*` in sheet order (¶P8) |
| IELTS (p.80, W30): T1 line graph · T2 two-part · Listening Full test · Reading 2 passages · Speaking Full mock | `m8-w30-d1-ielts-writing-t1` · `m8-w30-d4-ielts-writing-t2` · `m8-w30-d2-ielts-listening` · `m8-w30-d3-ielts-reading` · `m8-w30-d5-ielts-speaking` (¶P7) |

## Week 31 - Interview practice / MOCK WEEK (PDF pp. 75-76) · budget 22 h, mock deviation ¶P2-3

| Source item | Maps to task(s) |
|---|---|
| Why/Concept/Key model (ML fundamentals, DL, transformers, RAG, agents, evaluation orals; one ML system-design case per session) | Week-level `goal`/`keyModel`; theories 1.1-1.5, lab steps 1-5 (mock rounds) |
| Theory 1.1 ML fundamentals (bias-variance, regularization, metrics, transformers, evaluation; concrete-example follow-ups) | `m8-w31-d2-theory-1.1-ml-fundamentals` (+ lab step 2; Day 2 by round dependency, ¶P4) |
| Theory 1.2 ML system design (frame/data/model/evaluation/serving/monitoring; assumptions+trade-offs aloud) | `m8-w31-d3-theory-1.2-ml-system-design` (+ lab step 3; fundamentals Ch 4 support ref, ¶P9) |
| Theory 1.3 Coding (restate/examples/complexity/code; communication scored) | `m8-w31-d1-theory-1.3-coding` (+ lab step 1) |
| Theory 1.4 Behavioural (STAR; conflict/failure/influence/ambiguity stories) | `m8-w31-d4-theory-1.4-behavioural-star` (+ lab step 4) |
| Theory 1.5 Mock loop (coding + fundamentals + design + behavioural; record and score every round) | `m8-w31-d5-theory-1.5-mock-loop` (+ lab step 5 close-out) |
| Reading: ML SDI Ch 1-3 ML system design (90) | `m8-w31-d1-read-ml-sdi-ch1-3` (`bookRef` ml-system-design-interview "1-3"; titles vs audit/map — match) |
| Reading: System Design Ch 1-3 (45) | `m8-w31-d2-read-sdi-ch1-3` (`bookRef` system-design-interview "1-3"; titles vs audit TOC — match) |
| Reading: Agents Guide Ch 8 Multi-agent systems (45) | `m8-w31-d3-read-agents-ch8` (`bookRef` illustrated-guide-agents Ch 8; heading vs books.json "Multi-Agent Systems" — match) |
| Read-with-purpose ×3 | Purpose-note substep in all three reading tasks |
| Worked example ('design a RAG assistant' in five layers) | `m8-w31-d3-lab-step3-system-design-mock` (case + layers in details); week-level `workedExample` |
| Checkpoint Q1 60-second pitch · Q2 design template · Q3 three STAR stories | `m8-w31-d5-theory-1.5-mock-loop` / `m8-w31-d3-theory-1.2-ml-system-design` / `m8-w31-d4-theory-1.4-behavioural-star` (`checkpoint` fields) + `m8-w31-d6-review-mock-checkpoint` |
| Setup: four mock sessions; question bank; timer; five-dimension rubric; recording device | Lab steps 1-5 (details/recordings); week-level `labSetup`; rubric arithmetic `m8-w31-d5-math-rubric-arithmetic` |
| Lab 1: coding mock (correctness/complexity/communication) | `m8-w31-d1-lab-step1-coding-mock` |
| Lab 2: ML fundamentals mock, fix one weak topic | `m8-w31-d2-lab-step2-ml-fundamentals-mock` |
| Lab 3: system-design mock, five-layer template | `m8-w31-d3-lab-step3-system-design-mock` |
| Lab 4: behavioural mock, three STAR stories | `m8-w31-d4-lab-step4-behavioural-mock` |
| Lab 5: review recordings, fix single largest weakness (+ write-up) | `m8-w31-d5-lab-step5-recordings-review` |
| Baseline: first unscored mock · Metric: rubric per round + improvement between rounds · Failure: correct answer without structure/trade-offs (+ Learn: jumping to a model, no metrics, rambling, blaming teammates) | Lab steps 1/2/3/4/5 `doneWhen`/`checkpoint`; week-level `labBaseline`/`labMetric`/`labFailure` |
| Run table (1 · 2 · 3) | Lab 1 (baseline round) + lab 5 (row 2: drilled fix as one variable; row 3: re-scored repeat) |
| Done 1: artifact (scorecard + gap list) · 2: baseline/changed · 3: one failure explained · 4: fresh-clone/repro | 1-3 in `m8-w31-d5-lab-step5-recordings-review`; 4 **adapted/partial** — recordings+scorecard filed and re-scorable, no code artifact (¶P11) |
| Lab write-up (one page, mock-adapted) | `m8-w31-d5-lab-step5-recordings-review` (write-up substep) |
| Production note: keep a story bank, refresh after every project | Lab step 4 (story bank); `m8-w31-d5-software-debugging-discussion-prep`; week-level `productionNote` |
| Software: coding review, API/database design, debugging discussion | `m8-w31-d1-software-coding-review-drill` · `m8-w31-d3-software-api-db-design-drills` · `m8-w31-d5-software-debugging-discussion-prep` (prep drills, ¶P3) |
| Core CS: OS, DBMS, networks, OOP, concurrency, system-design mock interviews | `m8-w31-d2-core-cs-os-dbms-networks-oral` · `m8-w31-d4-core-cs-networks-concurrency-oop` · `m8-w31-d5-core-cs-system-design-oral-bank` (oral-bank prep, ¶P3) |
| Interview: Explain bias/variance · Compare RAG vs fine-tuning · Debug design under latency · Measure success metrics · Design full answer (pick 3, 2 stretch) | `interviewFocus[]` (5 items) + `m8-w31-d6-review-mock-checkpoint` |
| Artifact: mock interview scorecard + prioritized gap list | `m8-w31-d5-lab-step5-recordings-review`; week-level `artifact` |
| DSA: **no new problems** (p.79 lists W29-30 only) — timed mixed-set/mock-coding tasks | `m8-w31-d1-dsa-mock-mixed-set-a` · `m8-w31-d2-dsa-mock-mixed-set-b` · `m8-w31-d3-dsa-mock-mixed-set-c` · `m8-w31-d4-dsa-mock-timed-sum` · `m8-w31-d5-dsa-mock-timed-detect-squares` (¶P2; Day 6 re-solve = Counting Bits mock) |
| IELTS (p.80, W31): T1 pie chart · T2 opinion essay · Listening Full test · Reading 3 passages · Speaking Full mock | `m8-w31-d1-ielts-writing-t1` · `m8-w31-d4-ielts-writing-t2` · `m8-w31-d2-ielts-listening` · `m8-w31-d3-ielts-reading` · `m8-w31-d5-ielts-speaking` (¶P7) |

## Week 32 - Final review and next-stage plan / DELOAD (PDF pp. 77-78) · budget 22 h, deload ¶P1

| Source item | Maps to task(s) |
|---|---|
| Why/Concept/Key model (evidence audit, honest skills scoring, 90-day plan; re-implement one core component from notes + explain full path; blameless postmortem of simulated incident) | Week-level `goal`/`keyModel`; theories 1.1-1.5, lab steps 1-5, gate. **Partial:** the Concept's "re-implement one core component without notes" has no lab step — realised as the timed DSA/design assessments + lab step 1 audit defence (¶P12) |
| Theory 1.1 Capstone review (problem/design/evidence/limits/next step; defence, not demo) | `m8-w32-d1-theory-1.1-capstone-review` (+ lab step 1; fundamentals Ch 2 support ref, ¶P9) |
| Theory 1.2 Blameless postmortem (timeline/impact/causes/actions; system change with owner+date) | `m8-w32-d1-theory-1.2-postmortem` (draft) + `m8-w32-d5-gate-month8-review` (finalised: owner+date substep) |
| Theory 1.3 Skills matrix (depth/evidence/recency; no artifact = claim, not skill) | `m8-w32-d2-theory-1.3-skills-matrix` (+ lab step 2; gate finalisation) |
| Theory 1.4 Next 90 days (3 goals, 1/month, weekly action + measurable finish line) | `m8-w32-d3-theory-1.4-next-90-days` (+ lab steps 3-4) |
| Theory 1.5 Job search (target roles, pipeline, referrals, weekly review — a system) | `m8-w32-d4-theory-1.5-job-search` (+ lab step 5) |
| Reading: ML SDI Ch 8 Ad click prediction (45) | `m8-w32-d1-read-ml-sdi-ch8` (`bookRef` ml-system-design-interview Ch 8; title vs audit/map — match) |
| Reading: ML SDI Ch 10 Personalized news feed (45) | `m8-w32-d2-read-ml-sdi-ch10` (`bookRef` ml-system-design-interview Ch 10; title vs audit/map — match) |
| Reading: Reasoning Model Ch 1 Understanding reasoning models (45) | `m8-w32-d4-read-reasoning-ch1` (`bookRef` building-reasoning-model Ch 1; title vs audit — match; Ch 2 W12 resource-only, not retasked) |
| Read-with-purpose ×3 | Purpose-note substep in all three reading tasks |
| Worked example (8 skills 1-5; two lowest × highest job impact; weekly action + artifact × 90 days) | `m8-w32-d2-math-skills-scoring` (recomputed rule); week-level `workedExample` |
| Checkpoint Q1 strongest evidence · Q2 largest gap · Q3 next three goals | `m8-w32-d1-theory-1.1-capstone-review` / `m8-w32-d2-theory-1.3-skills-matrix` / `m8-w32-d3-theory-1.4-next-90-days` (`checkpoint` fields) + gate |
| Setup: portfolio, skills matrix, 90-day calendar, target job descriptions, reviewer | Lab steps 1-5 (details); week-level `labSetup` |
| Lab 1: audit every artifact vs monthly gates | `m8-w32-d1-lab-step1-audit-artifacts` |
| Lab 2: score eight skills (depth/evidence/recency) | `m8-w32-d2-lab-step2-score-eight-skills` |
| Lab 3: choose three goals + measurable finish lines | `m8-w32-d3-lab-step3-choose-three-goals` |
| Lab 4: 90-day weekly plan with review points | `m8-w32-d3-lab-step4-build-90day-plan` |
| Lab 5: schedule first monthly review + send one application (+ write-up) | `m8-w32-d4-lab-step5-schedule-review-application` |
| Baseline: current CV/portfolio · Metric: skills score, artifacts completed, applications submitted · Failure: vague goals / no weekly action (+ Learn: too-broad plan, evidence-free goals, no scheduled review) | Lab steps 1/2/5 (+3) `doneWhen`/`checkpoint`; week-level `labBaseline`/`labMetric`/`labFailure` |
| Run table (1 · 2 · 3) | Lab 1 (row 1) + lab 4 (row 2: plan vs baseline) + lab 5 (row 3: first-week-actions repeat check) |
| Done 1: artifact (matrix + tracker + plan) · 2: baseline/changed · 3: one failure explained · 4: fresh-clone/repro | 1-3 in `m8-w32-d4-lab-step5-schedule-review-application`; 4 in `m8-w32-d4-software-deployment-check` (+ gate clean-checkout demo) |
| Lab write-up (one page) | `m8-w32-d4-lab-step5-schedule-review-application` (write-up substep) |
| Production note: review monthly, update evidence | Lab steps 4-5 (review points/scheduled review); gate; week-level `productionNote` |
| Software: final code review, CV/portfolio updates, deployment check | `m8-w32-d1-software-final-code-review` · `m8-w32-d3-software-cv-portfolio-update` · `m8-w32-d4-software-deployment-check` |
| Core CS: timed DSA and system-design assessment | `m8-w32-d1-core-cs-timed-system-design-assessment` (ad-click) · `m8-w32-d4-core-cs-timed-newsfeed-assessment` (news-feed + close-out) · `m8-w32-d2-core-cs-oral-refresh`; DSA half in the 4 type-dsa mock tasks (¶P2/¶P12) |
| Interview: Explain two-minute story · Compare two target roles · Debug weakest portfolio part · Measure progress vs plan · Design next 90 days (pick 3, 2 stretch) | `interviewFocus[]` (5 items) + `m8-w32-d5-gate-month8-review` (the deload checkpoint anchor) |
| Artifact: final skills matrix, application tracker, next-stage plan | `m8-w32-d4-lab-step5-schedule-review-application`; week-level `artifact` |
| DSA: **no new problems** — timed mixed-set/assessment tasks | `m8-w32-d1-dsa-mock-mixed-set-a` · `m8-w32-d2-dsa-mock-mixed-set-b` · `m8-w32-d3-dsa-mock-timed-sum` · `m8-w32-d4-dsa-mock-timed-assessment` (¶P2) |
| IELTS (p.80, W32): T1 table · T2 discussion · Listening Full mock · Reading Full mock · Speaking Full mock | `m8-w32-d1-ielts-writing-t1` · `m8-w32-d4-ielts-writing-t2` · `m8-w32-d2-ielts-listening` · `m8-w32-d3-ielts-reading` · `m8-w32-d5-ielts-speaking` (30 in gate block; ¶P7) |
| **Month 8 gate (p.81):** case study + test report + postmortem + cost/latency evidence, skills matrix, 90-day plan; tracker "Capstone + interviews"; monthly review demo/record/decide 60-90 min + runtime | `m8-w32-d5-gate-month8-review` (90: clean-checkout audit demo 25 + matrix final 20 + postmortem final 20 + pass/repair & evidence update 15 + DSA sample 10) — the 2h deload gate block (¶P1) |

## Month 8 practice sheets (pp. 79-80)

| Source item | Maps to task(s) |
|---|---|
| DSA method (invariant/complexity/2 edge cases before coding; reimplement hardest from memory after; Friday re-solve two weeks earlier; Sunday 20-min pattern-tagged error log; every 4th week mixed set of 10) | Daily method in every W29-30 DSA task `subSteps`; Day-6 `review-dsa-resolve` (re-solve + error log) W29 (origin W27 D5 Rotate Image) · W30 (origin W28 D5 Pow(x,n), optional deload problem — flagged) · W31 mock re-solve (Counting Bits, W29 D5); W32 gate sample (Reverse Nodes in K Group, W30 D5) — full mixed-10 **partial** (¶P2) |
| DSA table W31-32 | **No rows exist** — mock weeks (¶P2); 9 mock type-dsa tasks + 2 mock re-solves, counted separately above |
| DSA patterns/invariants table (W29 Math & Bit Manipulation; W30 Bit Manipulation; generic invariant/complexity instructions) | Week-level assumptions + per-task details (¶P8) |
| IELTS ladder W29-32 (all 20 rows p.80) | 20 ielts tasks (5/week incl. W32 gate-block speaking 30) — table rows above (¶P7) |
| IELTS instructions (20/150 T1 · 40/250 T2 · record+self-score speaking · same 1-9 band sheet · writing checklist · speaking 4 criteria + 2-min long turn + fix one error) | Every ielts task (timed substeps + checklist/criteria substeps); Day-6 `review-writing-speaking` (rewrite/fix/band sheet) W29-31; W32 compressed into gate evidence substep (**partial**, ¶P1) |
| Cambridge IELTS sitting plan (p. vi: W32 "Retake the weakest section") | No separate task — the W32 ladder tasks + gate band-sheet update are the weakest-section retake vehicle this month; flagged partial (¶P13) |

## Partial / unmapped / assumptions / edition mismatches

- **¶P1 Deload compression (W32):** Day 5 gate block (120 = gate 90 + speaking 30) absorbs the normal
  Day-6 review: writing rewrite + speaking fix + band-sheet update are compressed into the gate's
  evidence substep (15 min) — **partial**. Weeks 29-31 keep their full Day 6 review.
- **¶P2 DSA mock weeks (verified count):** new problems = **10** (W29 ×5 + W30 ×5, sheet order).
  Mock type-`dsa` tasks = **9** (W31 ×5 + W32 ×4), each titled/details-labelled as mock/no-new-problem.
  Mock re-solves outside type-dsa: W31 Day-6 review (Counting Bits) + W32 gate sample (Reverse Nodes in K Group).
  Practice-sheet cadence "every fourth week: mixed set of 10" is **partially mapped** (sampled in
  W32 gate/D3 mock; full 10 = optional extension), same treatment as Months 1-7 deloads. "Friday
  re-solve two weeks earlier / Sunday error log" cadence maps to Day-6 review tasks (cycle days,
  not calendar weekdays); p.79's "Reimplement the hardest problem from memory" maps to the Day-6
  re-solve + W31/W32 hardest mock choices (Detect Squares/Multiply Strings) — the *hardest* per the
  learner's log is learner-determined, so the specific origin problems are flagged assumptions.
- **¶P3 Mock-week prep vs rounds (W31):** software/core tasks are prep drills (coding review of the
  recording, API/DB drills, debugging discussion; OS/DBMS/networks/OOP/concurrency oral bank).
  The four scored mock rounds are lab steps 1-4 only. Day-5 core "system-design oral bank" is
  formative rapid-fire, distinct from scored lab step 3.
- **¶P4 Theory scheduling + derived math:** theory items scheduled by lab/round dependency, not
  numeric order (W29: 1.4→D5, 1.5→D4; W30: 1.4→D1 with 1.1, 1.5→D4; W31: 1.3→D1, 1.1→D2, 1.2→D3,
  1.4→D4, 1.5→D5; W32: 1.2→D1, 1.4→D3) — all 20 items covered, prerequisites encode dependencies.
  Math tasks: W29 recomputes the card worked example; W30 (card example has no numbers) and W31
  (rubric) are **derived** operationalisations, flagged in-task. W31 Day-1 AI/ML sub-block 170
  (+20 over the 150 sub-block; whole 90-min reading on Day 1) — **flagged**, day total 290 ≤ 300.
- **¶P5 (reserved — see ¶P4 for W31 Day-1 sub-block).**
- **¶P6 Budgets:** buffer 135 (PDF cards) vs 150 (Months 1-7 prescribed set) — flagged in every week;
  reading sums follow PDF rows exactly (75/90/**180**/135 vs uniform 150 line); W31 reading is 30 min
  **over** the line, not trimmed. `plannedTaskTotal` = sum of task minutes (1245/1260/1350/1215).
- **¶P7 IELTS partials:** Listening "Full test/mock" runs 30 min timed + 15 review in-slot (full test
  does not fit whole); Reading 2-passage and 3-passage sets run 40+5 in-slot; W32 Reading "Full mock"
  runs 40+5 in-slot; Speaking "Full mock" runs as its ~12-min timed section (12+33 normal weeks,
  12+18 in the W32 gate block). Remainders are flexible follow-up — **partial** by slot design, as
  in Months 1-7. W32 ladder wording differs ("Full mock" for Listening/Reading vs "Full test"
  W29-31) — tasked as assigned.
- **¶P8 DSA derivations:** sheet p.79 gives only week pattern + generic instructions; per-problem
  pattern/invariant/complexity in task details are derived from the standard optimal solutions
  (flagged in-task). Reverse Integer (W30) sits under the sheet's "Bit Manipulation" week pattern
  but is a math/overflow problem — flagged in its task. LeetCode slugs derived from PDF names.
- **¶P9 Book cross-checks (assigned):** evals Ch 12 heading **match**; agents Ch 8 **match**;
  ML SDI Ch 1-3/Ch 8/Ch 10, SDI Ch 1-3, Reasoning Ch 1 titles **match** the Month 8 audit + chapter
  map p. ix. Fundamentals support attached only twice (W31 theory 1.2 ← Ch 4 characteristics/system
  design; W32 theory 1.1 ← Ch 2 analyzing trade-offs) — all other fundamentals chapters examined and
  deliberately not attached (styles chapters have no defensible W31/W32 thread beyond these two).
  Edition verdicts/offsets for the four new books: `docs/books/month-08-index.md` (ML SDI offset 5 high;
  Reasoning 25 high; Fundamentals 24 high; SDI Xu **null/low — no printed folios**, PDF operative).
  ISBN/edition gaps: ML SDI + SDI Xu PDFs carry **no ISBN/edition statement in front matter**
  (null in additions JSON — flagged, not invented).
- **¶P10 Resource-only readings:** Domain SLMs Ch 4 (W29) + SWE at Google testing/code review (W30)
  carry verified official URLs (Manning / abseil.io, fetched 2026-12-14), no slug/bookRef, no audit.
  Domain SLMs Ch 6 (W25) not retasked; Reasoning Ch 2 (W12) not retasked.
- **¶P11 W31 Done-4 adaptation:** "Fresh-clone/repro" for a mock week = recordings + scorecard filed
  and re-scorable (lab step 5). **Partial/adapted** — no code artifact exists to clone in W31.
  (Run-table row 3 "repeat with a fixed seed" likewise realised as re-scored fixed-condition segment.)
- **¶P12 W32 Concept partial:** "Re-implement one core component from the capstone without notes and
  explain the full data→training→serving→evaluation→security→operations path" (Why/Concept, p.77)
  has no numbered lab step; it is realised across the capstone-review defence (theory 1.1 + lab step 1
  audit), the timed DSA/design assessments (core/DSA tasks) and the gate demo — **partially mapped**,
  flagged here rather than silently dropped. Core line "Timed DSA and system-design assessment" is
  likewise split across core-cs orals (design halves) and type-dsa mocks (DSA halves).
- **¶P13 Unmapped/partial front-matter items:** (a) p. vi W32 "Retake the weakest section" — no
  separate task; W32 ladder + gate band update serve as the vehicle (**partial**). (b) p. vii free-shelf
  #15 "Acing the System Design Interview — Tan, 2024 (M8, digital/Manning)" is **not assigned by any
  Week 29-32 card** and is not tasked — recorded here, not an oversight. (c) p. v buy #12 "Designing
  Machine Learning Systems — Huyen, 2022 (P1/M7)" likewise unassigned in Month 8 cards; not tasked.
  (d) Roadmap `roadmap.json`-only tracks (if any conflict with the PDF weeks) — the PDF week cards +
  Month 8 practice sheets govern these files, as in Months 1-7.
- **¶P14 Source inconsistency (W31):** lab title/Done-When say "Three mock interviews" while Setup,
  theory 1.5 and lab steps 1-4 specify **four** rounds. Tasked as four (steps govern); flagged in
  week-31 `assumptions[]`.
