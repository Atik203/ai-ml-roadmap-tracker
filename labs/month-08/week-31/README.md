# Week 31 - Interview practice: question bank, five-dimension rubric, recorded mock loop

**Goal:** run the full mock loop - coding, ML fundamentals, system design, behavioural - score every round on a five-dimension rubric, and fix the single weakness that costs the most (roadmap Week 31).

Notebook: `03-mock-interviews.ipynb` (+ `question_bank.py` helper)

| Step | Section in notebook |
|---|---|
| 1 | Coding mock (correctness / complexity / communication): 30-item original question bank verified (5 families, seed-42 reproducible sampling, follow-up probe per item); demo coding-round scorecard aggregated (depth carries the complexity statement) |
| 2 | ML fundamentals mock: bank fundamentals items, demo round scored; weak topic read off aggregated scores (prioritized gaps), one topic to fix |
| 3 | System-design mock: five-layer template renderer (problem framing, data & retrieval, model, evaluation & metrics, serving & failure modes) applied to a bank case |
| 4 | Behavioural mock: STAR renderer enforcing situation/task/action/result with a quantified result; conflict/failure/influence/ambiguity prompts |
| 5 | Review the recordings: injectable-clock timer (fake-clock demo), markdown session logs + scorecard table from dicts, aggregate trend and prioritized gap list - fix gap #1, re-run |
| 6 | Run table; TODOs: 4 recorded rounds scored, largest-weakness drill + re-run trend, 3 quantified STAR stories |

**Setup:** pure Python stdlib only (seed 42), question bank + scorecards + timer + log renderers in `question_bank.py`. **Guard notes:** NO recording device is simulated and NO external people/tools are contacted - sitting, recording and reviewing the mocks (and any peer/reviewer sessions) are TODOs on your own setup. Demo scores are labelled skeletons to replace with your recordings' scores.

**Done when:**
- [ ] Coding mock run and scored (correctness, complexity, communication within the five-dimension rubric); communication scored as heavily as the solution
- [ ] ML fundamentals mock run; one weak topic identified from scores and fixed (with a concrete-example follow-up survived)
- [ ] System-design mock run through the five-layer template (metrics and failure modes included, assumptions/trade-offs stated aloud)
- [ ] Behavioural mock run with four STAR stories (failure, conflict/influence, ambiguity, feedback) (conflict, failure, influence/ambiguity), results quantified, no teammate-blaming
- [ ] Recordings reviewed; single largest weakness (prioritized gap #1) drilled and a re-run shows the trend
- [ ] `reports/week-31.md` complete (rubric scores per round + improvement); fresh-clone/repro check passes (identical `SUMMARY_W31` bank/sample/demo aggregates on re-run)

**Deliverable:** `reports/week-31.md` (template in this folder). Metric: rubric score per round, improvement between rounds (baseline: first unscored mock).

**Colab:** run the bootstrap cell first — it clones this repo and cd's into this folder (helper imports assume this folder is the working directory).

## Estimated lab time

~5h of lab work this week per the task-card sub-step budget. Notebooks with TODO skeletons run longer if you implement every TODO yourself — budget accordingly.
